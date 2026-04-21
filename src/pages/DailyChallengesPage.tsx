import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useGameState } from "@/hooks/useGameState";
import { scenarios, categoryInfo, type Scenario, type ScenarioChoice } from "@/data/scenarios";
import { supabase } from "@/integrations/supabase/client";
import { AlertTriangle, CheckCircle, RotateCcw, ArrowRight, Shield, Trophy } from "lucide-react";
import { useA11y } from "@/components/a11y/A11yProvider";

type Outcome = "safe" | "partial" | "breach";

function outcomeLabel(outcome: Outcome) {
  if (outcome === "safe") return "THREAT NEUTRALIZED";
  if (outcome === "partial") return "PARTIAL COMPROMISE";
  return "SECURITY BREACH";
}

function OutcomeIcon({ outcome }: { outcome: Outcome }) {
  if (outcome === "safe") return <CheckCircle className="w-8 h-8 text-primary" />;
  if (outcome === "partial") return <AlertTriangle className="w-8 h-8 text-neon-cyan" />;
  return <span className="w-8 h-8 inline-flex items-center justify-center text-destructive font-bold">!</span>;
}

function getDayKey(d = new Date()) {
  // Local date key (keeps behavior consistent for the user)
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function hashString(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export default function DailyChallengesPage() {
  const { user } = useAuth();
  const { state, completeScenario } = useGameState();
  const { announce } = useA11y();

  const dayKey = useMemo(() => getDayKey(), []);
  const dailyCategories = useMemo(() => ["phishing", "malware", "ai-fraud"] as const, []);

  const dailyPack = useMemo(() => {
    return dailyCategories.map((cat) => {
      const catScenarios = scenarios.filter((s) => s.category === cat);
      const index = hashString(`${dayKey}-${cat}`) % catScenarios.length;
      const scenario = catScenarios[index];
      const dailyScenarioId = `daily-${dayKey}-${cat}-${scenario.id}`;
      return { cat, scenario, dailyScenarioId };
    });
  }, [dailyCategories, dayKey]);

  const dailyScenarioIds = useMemo(() => dailyPack.map((d) => d.dailyScenarioId), [dailyPack]);

  const [completedMap, setCompletedMap] = useState<Record<string, { score: number; outcome: Outcome }>>({});
  const [loadingCompleted, setLoadingCompleted] = useState(true);
  const [completedLoadError, setCompletedLoadError] = useState<string | null>(null);

  const [phase, setPhase] = useState<"pack" | "scenario" | "result">("pack");
  const [active, setActive] = useState<(typeof dailyPack)[number] | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<ScenarioChoice | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function load() {
      setLoadingCompleted(true);
      setCompletedLoadError(null);
      const { data, error } = await supabase
        .from("completed_scenarios")
        .select("scenario_id, score, outcome")
        .eq("user_id", user.id)
        .in("scenario_id", dailyScenarioIds);

      if (cancelled) return;
      if (error || !data) {
        setLoadingCompleted(false);
        setCompletedLoadError(error?.message ?? "Failed to load daily completion status");
        return;
      }

      const map: Record<string, { score: number; outcome: Outcome }> = {};
      for (const row of data) {
        map[row.scenario_id] = { score: row.score, outcome: row.outcome as Outcome };
      }
      setCompletedMap(map);
      setLoadingCompleted(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user, dailyScenarioIds]);

  const completedToday = Object.keys(completedMap).length;
  const totalChallenges = dailyPack.length;

  const startScenario = (packItem: (typeof dailyPack)[number]) => {
    setActive(packItem);
    setSelectedChoice(null);
    setPhase("scenario");
    const choicesText = packItem.scenario.choices
      .map((c, i) => `Choice ${String.fromCharCode(65 + i)}: ${c.text}.`)
      .join(" ");
    announce(`Daily challenge: ${packItem.scenario.title}. ${packItem.scenario.situation} ${choicesText}`);
  };

  const makeChoice = (choice: ScenarioChoice) => {
    if (!active) return;
    setSelectedChoice(choice);
    announce(`${outcomeLabel(choice.outcome as Outcome)}. ${choice.feedback}. Security Tip: ${active.scenario.tip}`);
    completeScenario(active.dailyScenarioId, choice.points, choice.outcome as Outcome);
    setPhase("result");
  };

  const goBack = () => {
    setPhase("pack");
    setActive(null);
    setSelectedChoice(null);
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
            Daily <span className="text-primary text-glow-green">Challenges</span>
          </h1>
          <p className="text-muted-foreground font-mono text-sm">
            {dayKey} • Complete 3 missions to boost your ranking.
          </p>
        </motion.div>

        {phase === "pack" && (
          <>
            <div className="glass rounded-2xl p-6 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-primary" />
                  <div className="font-mono text-xs text-muted-foreground uppercase tracking-widest">
                    Today progress
                  </div>
                </div>
                <div className="font-mono text-sm text-primary">
                  {loadingCompleted ? "…" : `${completedToday}/${totalChallenges} completed`}
                </div>
              </div>
            </div>

            {completedLoadError && (
              <div className="glass rounded-xl p-4 mb-6 border border-destructive/40 font-mono text-xs text-destructive uppercase tracking-widest">
                {completedLoadError}
              </div>
            )}

            <div className="grid md:grid-cols-3 gap-4">
              {dailyPack.map((item) => {
                const completed = completedMap[item.dailyScenarioId];
                const catInfo = categoryInfo[item.cat];
                return (
                  <div key={item.dailyScenarioId} className="glass rounded-xl p-5 space-y-3">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                          {catInfo.label}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-muted text-muted-foreground">
                          {item.scenario.difficulty}
                        </span>
                      </div>
                      <div className="font-display text-sm font-bold">{item.scenario.title}</div>
                    </div>

                    {completed ? (
                      <div className="space-y-1">
                        <div className="text-xs font-mono text-muted-foreground">Completed</div>
                        <div className="font-mono text-sm font-bold text-primary">{completed.score} pts</div>
                      </div>
                    ) : (
                      <button
                        onClick={() => startScenario(item)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-primary text-primary-foreground font-display text-xs uppercase tracking-wider glow-green hover:scale-[1.02] transition-transform"
                      >
                        Start Daily Mission <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {phase === "scenario" && active && (
          <div>
            <button
              onClick={goBack}
              className="font-mono text-sm text-muted-foreground hover:text-primary mb-6 inline-flex items-center gap-2"
            >
              ← Back to today’s pack
            </button>

            <div className="glass rounded-xl p-6 md:p-8 mb-6 scanline">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="w-6 h-6 text-primary" />
                <h2 className="font-display text-xl font-bold">{active.scenario.title}</h2>
              </div>
              <div className="font-mono text-sm text-foreground/90 whitespace-pre-line leading-relaxed bg-muted/50 rounded-lg p-5 border border-border">
                {active.scenario.situation}
              </div>
            </div>

            <h3 className="font-display text-sm font-bold mb-4 text-muted-foreground uppercase tracking-widest">
              What do you do?
            </h3>

            <div className="space-y-3">
              {active.scenario.choices.map((choice, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.05 }}
                  onClick={() => makeChoice(choice)}
                  className="w-full glass rounded-xl p-5 text-left hover:border-primary/50 hover:glow-green transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center font-display text-sm font-bold text-primary shrink-0">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="text-sm">{choice.text}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {phase === "result" && active && selectedChoice && (
          <div>
            <div className="glass rounded-xl p-8 text-center mb-6">
              <OutcomeIcon outcome={selectedChoice.outcome as Outcome} />
              <h2 className="font-display text-2xl font-bold mt-4 mb-2 text-primary">
                {outcomeLabel(selectedChoice.outcome as Outcome)}
              </h2>
              <div className="font-display text-4xl font-black text-primary mt-2">
                +{selectedChoice.points} pts
              </div>
            </div>

            <div className="glass rounded-xl p-6 mb-4">
              <h3 className="font-display text-sm font-bold mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-neon-cyan" /> Analysis
              </h3>
              <p className="text-sm text-foreground/90 leading-relaxed">{selectedChoice.feedback}</p>
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={() => {
                  // Daily challenge is 1 attempt per day: go back to pack
                  goBack();
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-display text-sm font-bold tracking-wider uppercase glow-green hover:scale-105 transition-transform"
              >
                Back to Today <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/leaderboard"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-primary/30 text-primary font-display text-sm font-bold tracking-wider uppercase hover:bg-primary/10 transition-colors"
              >
                View Leaderboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

