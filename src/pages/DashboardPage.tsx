import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Target, Trophy, Star, Flame, ChevronRight } from "lucide-react";
import { useGameState } from "@/hooks/useGameState";
import { scenarios, badges, categoryInfo } from "@/data/scenarios";

export default function DashboardPage() {
  const { state, loading, error } = useGameState();
  const completedCoreSimulations = scenarios.filter((s) =>
    state.completedScenarios.some((c) => c.id === s.id),
  ).length;
  const completedOverall = state.completedScenarios.length;
  const totalScenarios = scenarios.length;
  const progressPercent = Math.round((completedCoreSimulations / totalScenarios) * 100);

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4">
        {loading && (
          <div className="glass rounded-xl p-4 mb-6 border border-border">
            <div className="font-mono text-xs text-muted-foreground tracking-widest uppercase">
              Loading progress from server…
            </div>
          </div>
        )}
        {error && (
          <div className="glass rounded-xl p-4 mb-6 border border-destructive/40">
            <div className="font-mono text-xs text-destructive tracking-widest uppercase">
              Server save/load error
            </div>
            <div className="text-sm text-muted-foreground mt-2">{error}</div>
          </div>
        )}

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
            Agent <span className="text-primary text-glow-green">{state.playerName}</span>
          </h1>
          <p className="text-muted-foreground font-mono text-sm">Mission Control Dashboard</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
          {[
            { icon: Star, label: "Total Points", value: state.totalPoints, color: "text-primary" },
            { icon: Shield, label: "Level", value: state.level, color: "text-neon-cyan" },
            {
              icon: Target,
              label: "Simulations",
              value: `${completedCoreSimulations}/${totalScenarios}`,
              color: "text-neon-purple",
            },
            {
              icon: Target,
              label: "All Scenarios",
              value: completedOverall,
              color: "text-neon-cyan",
            },
            { icon: Flame, label: "Streak", value: state.streak, color: "text-neon-red" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-xl p-5"
            >
              <stat.icon className={`w-5 h-5 ${stat.color} mb-3`} />
              <div className={`text-2xl font-display font-bold ${stat.color}`}>{stat.value}</div>
              <div className="font-mono text-xs text-muted-foreground mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Progress Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-xl p-6 mb-10"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="font-display text-sm font-bold">Mission Progress</span>
            <span className="font-mono text-sm text-primary">{progressPercent}%</span>
          </div>
          <div className="h-3 rounded-full bg-muted overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 1, delay: 0.5 }}
              className="h-full rounded-full bg-gradient-to-r from-primary to-neon-cyan"
            />
          </div>
        </motion.div>

        {/* Daily challenges (button moved from navbar to dashboard) */}
        <div className="mb-8">
          <Link
            to="/daily-challenge"
            className="inline-flex items-center justify-center gap-2 w-full rounded-xl px-6 py-4 bg-primary text-primary-foreground font-display font-bold text-sm uppercase tracking-wider glow-green hover:scale-[1.01] transition-transform"
          >
            <Trophy className="w-4 h-4" />
            Daily Challenges
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Scenarios by Category */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-display text-xl font-bold mb-4">Threat Categories</h2>
            {Object.entries(categoryInfo).map(([key, info], i) => {
              const catScenarios = scenarios.filter((s) => s.category === key);
              const catCompleted = catScenarios.filter((s) =>
                state.completedScenarios.some((c) => c.id === s.id)
              ).length;

              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                >
                  <Link
                    to={`/simulate?category=${key}`}
                    className="glass rounded-xl p-5 flex items-center justify-between group hover:glow-green transition-all block"
                  >
                    <div>
                      <h3 className="font-display text-sm font-bold mb-1">{info.label}</h3>
                      <p className="text-muted-foreground text-xs">{info.description}</p>
                      <span className="font-mono text-xs text-primary mt-2 inline-block">
                        {catCompleted}/{catScenarios.length} completed
                      </span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Badges */}
          <div>
            <h2 className="font-display text-xl font-bold mb-4">Badges</h2>
            <div className="space-y-3">
              {badges.map((badge, i) => {
                const earned = state.earnedBadges.includes(badge.id);
                return (
                  <motion.div
                    key={badge.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className={`glass rounded-xl p-4 flex items-center gap-4 ${
                      earned ? "glow-green border-primary/30" : "opacity-50"
                    }`}
                  >
                    <span className="text-2xl">{badge.icon}</span>
                    <div>
                      <div className="font-display text-sm font-bold">{badge.name}</div>
                      <div className="text-xs text-muted-foreground">{badge.description}</div>
                    </div>
                    {earned && <Trophy className="w-4 h-4 text-primary ml-auto" />}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
