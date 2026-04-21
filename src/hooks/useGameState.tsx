import { useState, useCallback, useEffect, createContext, useContext, type ReactNode } from "react";
import { scenarios } from "@/data/scenarios";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface CompletedScenario {
  id: string;
  score: number;
  outcome: "safe" | "partial" | "breach";
  completedAt: Date;
}

export interface GameState {
  playerName: string;
  totalPoints: number;
  level: number;
  completedScenarios: CompletedScenario[];
  earnedBadges: string[];
  streak: number;
}

/** Compute difficulty tier based on user performance */
export function getAdaptiveDifficulty(state: GameState): "beginner" | "intermediate" | "advanced" {
  const completed = state.completedScenarios.length;
  const avgScore = completed > 0 ? state.totalPoints / completed : 0;
  if (completed >= 8 && avgScore >= 70) return "advanced";
  if (completed >= 3 && avgScore >= 50) return "intermediate";
  return "beginner";
}

/** Compute time pressure in seconds (0 = no timer) */
export function getTimePressure(state: GameState): number {
  const diff = getAdaptiveDifficulty(state);
  if (diff === "advanced") return 30;
  if (diff === "intermediate") return 45;
  return 0; // beginners get no time pressure
}

function useGameStateInternal() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<GameState>({
    playerName: "Agent",
    totalPoints: 0,
    level: 1,
    completedScenarios: [],
    earnedBadges: [],
    streak: 0,
  });

  // Load from DB when user is authenticated
  useEffect(() => {
    if (!user) {
      // Fully server-backed: when logged out, show defaults.
      setError(null);
      setState({
        playerName: "Agent",
        totalPoints: 0,
        level: 1,
        completedScenarios: [],
        earnedBadges: [],
        streak: 0,
      });
      setLoading(false);
      return;
    }

    async function loadFromDb() {
      setLoading(true);
      setError(null);
      // Ensure a profile exists (trigger might not have run / migrations might be missing).
      const { error: profileUpsertError } = await supabase
        .from("profiles")
        .upsert({ user_id: user.id }, { onConflict: "user_id" });
      if (profileUpsertError) {
        console.warn("profiles upsert failed", profileUpsertError);
        setError(profileUpsertError.message ?? "Failed to initialize profile");
        setLoading(false);
        return;
      }

      const [profileRes, scenariosRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", user.id).single(),
        supabase.from("completed_scenarios").select("*").eq("user_id", user.id),
      ]);

      if (profileRes.error || scenariosRes.error) {
        console.warn("DB load failed", {
          profileResError: profileRes.error,
          scenariosResError: scenariosRes.error,
        });
        setError(profileRes.error?.message || scenariosRes.error?.message || "Failed to load progress from server");
        setLoading(false);
        return;
      }

      const profile = profileRes.data;
      const completedData = scenariosRes.data || [];

      setState({
        playerName: profile?.display_name || "Agent",
        totalPoints: profile?.total_points || 0,
        level: profile?.level || 1,
        streak: profile?.streak || 0,
        earnedBadges: profile?.earned_badges || [],
        completedScenarios: completedData.map((c) => ({
          id: c.scenario_id,
          score: c.score,
          outcome: c.outcome as "safe" | "partial" | "breach",
          completedAt: new Date(c.completed_at),
        })),
      });
      setLoading(false);
    }
    loadFromDb();
  }, [user]);

  const completeScenario = useCallback(
    async (scenarioId: string, score: number, outcome: "safe" | "partial" | "breach") => {
      let nextState: GameState | null = null;
      setState((prev) => {
        const newStreak = outcome === "safe" ? prev.streak + 1 : 0;
        const previouslyCompleted = prev.completedScenarios.find((s) => s.id === scenarioId);
        const previousScore = previouslyCompleted?.score ?? 0;
        const newCompleted = [
          ...prev.completedScenarios.filter((s) => s.id !== scenarioId),
          { id: scenarioId, score, outcome, completedAt: new Date() },
        ];
        // If user completes the same scenario again (e.g. retry), don't double-count points.
        const newPoints = prev.totalPoints + score - previousScore;
        const newLevel = Math.floor(newPoints / 200) + 1;

        const newBadges = [...prev.earnedBadges];
        if (newCompleted.length >= 1 && !newBadges.includes("first-mission")) newBadges.push("first-mission");
        if (newStreak >= 3 && !newBadges.includes("quick-learner")) newBadges.push("quick-learner");
        if (newCompleted.length >= 5 && !newBadges.includes("guardian")) newBadges.push("guardian");
        const phishingScenarios = scenarios.filter((s) => s.category === "phishing");
        if (
          phishingScenarios.every((s) => newCompleted.some((c) => c.id === s.id)) &&
          !newBadges.includes("phish-hunter")
        ) {
          newBadges.push("phish-hunter");
        }
        if (newCompleted.length >= scenarios.length && newCompleted.every((c) => c.score === 100) && !newBadges.includes("elite")) {
          newBadges.push("elite");
        }

        const newState: GameState = {
          ...prev,
          totalPoints: newPoints,
          level: newLevel,
          completedScenarios: newCompleted,
          earnedBadges: newBadges,
          streak: newStreak,
        };

        nextState = newState;
        return newState;
      });

      // Persist to DB if authenticated
      if (user && nextState) {
        const [{ error: upsertCompletedError }, { error: updateProfileError }] = await Promise.all([
          supabase.from("completed_scenarios").upsert(
            {
              user_id: user.id,
              scenario_id: scenarioId,
              score,
              outcome,
              completed_at: new Date().toISOString(),
            },
            { onConflict: "user_id,scenario_id" },
          ),
          supabase
            .from("profiles")
            .update({
              total_points: nextState.totalPoints,
              level: nextState.level,
              streak: nextState.streak,
              earned_badges: nextState.earnedBadges,
            })
            .eq("user_id", user.id),
        ]);

        if (upsertCompletedError || updateProfileError) {
          console.warn("DB save failed", { upsertCompletedError, updateProfileError });
          setError(upsertCompletedError?.message || updateProfileError?.message || "Failed to save progress to server");
        } else {
          setError(null);
        }
      }
    },
    [user],
  );

  const setPlayerName = useCallback(
    async (name: string) => {
      setState((prev) => {
        return { ...prev, playerName: name };
      });
      if (user) {
        await supabase.from("profiles").update({ display_name: name }).eq("user_id", user.id);
      }
    },
    [user],
  );

  const resetProgress = useCallback(async () => {
    const newState: GameState = {
      playerName: state.playerName,
      totalPoints: 0,
      level: 1,
      completedScenarios: [],
      earnedBadges: [],
      streak: 0,
    };
    setState(newState);
    if (user) {
      await Promise.all([
        supabase
          .from("profiles")
          .update({
            total_points: 0,
            level: 1,
            streak: 0,
            earned_badges: [],
          })
          .eq("user_id", user.id),
        supabase.from("completed_scenarios").delete().eq("user_id", user.id),
      ]);
    }
  }, [state.playerName, user]);

  return {
    loading,
    error,
    state,
    completeScenario,
    setPlayerName,
    resetProgress,
    getAdaptiveDifficulty: () => getAdaptiveDifficulty(state),
    getTimePressure: () => getTimePressure(state),
  };
}

interface GameStateContextType extends ReturnType<typeof useGameStateInternal> {}

const GameStateContext = createContext<GameStateContextType | null>(null);

export function GameStateProvider({ children }: { children: ReactNode }) {
  const value = useGameStateInternal();
  return <GameStateContext.Provider value={value}>{children}</GameStateContext.Provider>;
}

export function useGameState() {
  const ctx = useContext(GameStateContext);
  if (!ctx) throw new Error("useGameState must be used within GameStateProvider");
  return ctx;
}

