import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Medal, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

function getRankIcon(index: number) {
  if (index === 0) return <Trophy className="w-5 h-5 text-yellow-400" />;
  if (index === 1) return <Medal className="w-5 h-5 text-gray-300" />;
  if (index === 2) return <Medal className="w-5 h-5 text-amber-600" />;
  return <span className="w-5 h-5 flex items-center justify-center font-mono text-xs text-muted-foreground">{index + 1}</span>;
}

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [leaders, setLeaders] = useState<
    Array<{
      user_id: string;
      display_name: string;
      total_points: number;
      level: number;
      earned_badges: string[];
      avatar_url?: string | null;
    }>
  >([]);
  const [myRank, setMyRank] = useState<number | null>(null);

  const badgeToIcon = (badgeIds: string[] | null | undefined) => {
    const badges = badgeIds ?? [];
    if (badges.includes("elite")) return "💎";
    if (badges.includes("guardian")) return "🏆";
    if (badges.includes("phish-hunter")) return "🎣";
    if (badges.includes("quick-learner")) return "⚡";
    if (badges.includes("first-mission")) return "🛡️";
    return "🎮";
  };

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [leadersRes, myPointsRes] = await Promise.all([
          supabase
            .from("profiles")
            .select("user_id, display_name, total_points, level, earned_badges, avatar_url")
            .order("total_points", { ascending: false })
            .limit(50),
          supabase.from("profiles").select("total_points").eq("user_id", user.id).single(),
        ]);

        if (cancelled) return;
        if (leadersRes.error) throw leadersRes.error;
        if (myPointsRes.error) throw myPointsRes.error;

        setLeaders(leadersRes.data ?? []);

        // Compute rank by counting profiles with more points.
        const myPoints = myPointsRes.data?.total_points ?? 0;
        const { count, error: countError } = await supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .gt("total_points", myPoints);
        if (countError) throw countError;
        setMyRank((count ?? 0) + 1);
      } catch (e: any) {
        if (cancelled) return;
        setError(e?.message ?? "Failed to load leaderboard");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const topLeaders = useMemo(() => leaders.slice(0, 10), [leaders]);

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
            Leader<span className="text-primary text-glow-green">board</span>
          </h1>
          <p className="text-muted-foreground font-mono text-sm mb-8">Top Cyber Agents ranked by score</p>
        </motion.div>

        {loading && (
          <div className="glass rounded-xl p-4 mb-6 border border-border font-mono text-xs text-muted-foreground uppercase tracking-widest">
            Loading leaderboard…
          </div>
        )}
        {error && (
          <div className="glass rounded-xl p-4 mb-6 border border-destructive/40 font-mono text-xs text-destructive uppercase tracking-widest">
            {error}
          </div>
        )}

        {/* Top 3 */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {topLeaders.slice(0, 3).map((player, i) => (
            <motion.div
              key={player.user_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              className={`glass rounded-xl p-5 text-center ${
                i === 0 ? "glow-green border-primary/30" : ""
              } ${player.user_id === user?.id ? "ring-1 ring-primary/50" : ""}`}
            >
              <div className="text-3xl mb-2">{badgeToIcon(player.earned_badges)}</div>
              <div className="font-display text-sm font-bold truncate">{player.display_name}</div>
              <div className="font-display text-2xl font-black text-primary mt-1">{player.total_points}</div>
              <div className="font-mono text-[10px] text-muted-foreground mt-1">Level {player.level}</div>
            </motion.div>
          ))}
        </div>

        {myRank !== null && (
          <div className="glass rounded-xl p-4 mb-6 border border-border font-mono text-xs text-muted-foreground uppercase tracking-widest flex items-center justify-between">
            <span>Your rank</span>
            <span className="text-primary font-bold">#{myRank}</span>
          </div>
        )}

        {/* Full list */}
        <div className="glass rounded-xl overflow-hidden">
          <div className="grid grid-cols-[auto_1fr_auto_auto] gap-4 px-5 py-3 border-b border-border font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            <span>Rank</span>
            <span>Agent</span>
            <span>Level</span>
            <span>Points</span>
          </div>
          {topLeaders.map((player, i) => (
            <motion.div
              key={player.user_id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className={`grid grid-cols-[auto_1fr_auto_auto] gap-4 px-5 py-4 items-center border-b border-border/50 last:border-0 ${
                player.user_id === user?.id ? "bg-primary/5" : ""
              }`}
            >
              <div className="w-8 flex justify-center">{getRankIcon(i)}</div>
              <div className="flex items-center gap-2">
                <span className="text-lg">{badgeToIcon(player.earned_badges)}</span>
                <span className={`font-display text-sm font-bold ${player.user_id === user?.id ? "text-primary" : ""}`}>
                  {player.display_name}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 text-muted-foreground" />
                <span className="font-mono text-xs">{player.level}</span>
              </div>
              <span className="font-display font-bold text-primary">{player.total_points}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
