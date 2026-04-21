import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, AlertTriangle, CheckCircle, XCircle, Lightbulb, ArrowRight, RotateCcw } from "lucide-react";
import { scenarios, categoryInfo, type Scenario, type ScenarioChoice } from "@/data/scenarios";
import { useGameState } from "@/hooks/useGameState";
import { useA11y } from "@/components/a11y/A11yProvider";

function OutcomeIcon({ outcome }: { outcome: string }) {
  if (outcome === "safe") return <CheckCircle className="w-8 h-8 text-primary" />;
  if (outcome === "partial") return <AlertTriangle className="w-8 h-8 text-neon-cyan" />;
  return <XCircle className="w-8 h-8 text-destructive" />;
}

function outcomeLabel(outcome: string) {
  if (outcome === "safe") return "THREAT NEUTRALIZED";
  if (outcome === "partial") return "PARTIAL COMPROMISE";
  return "SECURITY BREACH";
}

export default function SimulatePage() {
  const [searchParams] = useSearchParams();
  const categoryFilter = searchParams.get("category");
  const { state, completeScenario } = useGameState();
  const { announce } = useA11y();

  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<ScenarioChoice | null>(null);
  const [phase, setPhase] = useState<"list" | "scenario" | "result">("list");

  const filtered = useMemo(() => {
    if (!categoryFilter) return scenarios;
    return scenarios.filter((s) => s.category === categoryFilter);
  }, [categoryFilter]);

  const startScenario = (scenario: Scenario) => {
    setActiveScenario(scenario);
    setSelectedChoice(null);
    setPhase("scenario");
    const choicesText = scenario.choices
      .map((c, i) => `Choice ${String.fromCharCode(65 + i)}: ${c.text}.`)
      .join(" ");
    announce(`Scenario: ${scenario.title}. ${scenario.situation} ${choicesText}`);
  };

  const makeChoice = (choice: ScenarioChoice) => {
    setSelectedChoice(choice);
    if (activeScenario) {
      const msg = `${outcomeLabel(choice.outcome)}. ${choice.feedback}. Security Tip: ${activeScenario.tip}`;
      announce(msg);
      completeScenario(activeScenario.id, choice.points, choice.outcome);
    }
    setPhase("result");
  };

  const goBack = () => {
    setPhase("list");
    setActiveScenario(null);
    setSelectedChoice(null);
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <AnimatePresence mode="wait">
          {phase === "list" && (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
                Threat <span className="text-primary text-glow-green">Simulations</span>
              </h1>
              <p className="text-muted-foreground font-mono text-sm mb-8">
                {categoryFilter
                  ? `Category: ${categoryInfo[categoryFilter as keyof typeof categoryInfo]?.label || categoryFilter}`
                  : "Select a scenario to begin your mission"}
              </p>

              <div className="space-y-4">
                {filtered.map((scenario, i) => {
                  const completed = state.completedScenarios.find((c) => c.id === scenario.id);
                  const catInfo = categoryInfo[scenario.category];

                  return (
                    <motion.button
                      key={scenario.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      onClick={() => startScenario(scenario)}
                      className="w-full glass rounded-xl p-6 text-left hover:glow-green transition-all group"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                              {catInfo.label}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-muted text-muted-foreground">
                              {scenario.difficulty}
                            </span>
                            {completed && (
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider ${
                                  completed.outcome === "safe"
                                    ? "bg-primary/10 text-primary"
                                    : completed.outcome === "partial"
                                    ? "bg-neon-cyan/10 text-neon-cyan"
                                    : "bg-destructive/10 text-destructive"
                                }`}
                              >
                                {completed.score} pts
                              </span>
                            )}
                          </div>
                          <h3 className="font-display text-lg font-bold mb-1">{scenario.title}</h3>
                          <p className="text-muted-foreground text-sm">{scenario.description}</p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors mt-2 ml-4" />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {phase === "scenario" && activeScenario && (
            <motion.div
              key="scenario"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
            >
              <button
                onClick={goBack}
                className="font-mono text-sm text-muted-foreground hover:text-primary mb-6 inline-flex items-center gap-2"
              >
                ← Back to scenarios
              </button>

              <div className="glass rounded-xl p-6 md:p-8 mb-6 scanline">
                <div className="flex items-center gap-3 mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                  <h2 className="font-display text-xl font-bold">{activeScenario.title}</h2>
                </div>
                <div className="font-mono text-sm text-foreground/90 whitespace-pre-line leading-relaxed bg-muted/50 rounded-lg p-5 border border-border">
                  {activeScenario.situation}
                </div>
              </div>

              <h3 className="font-display text-sm font-bold mb-4 text-muted-foreground uppercase tracking-widest">
                What do you do?
              </h3>

              <div className="space-y-3">
                {activeScenario.choices.map((choice, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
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
            </motion.div>
          )}

          {phase === "result" && activeScenario && selectedChoice && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="glass rounded-xl p-8 text-center mb-6">
                <OutcomeIcon outcome={selectedChoice.outcome} />
                <h2
                  className={`font-display text-2xl font-bold mt-4 mb-2 ${
                    selectedChoice.outcome === "safe"
                      ? "text-primary text-glow-green"
                      : selectedChoice.outcome === "partial"
                      ? "text-neon-cyan text-glow-cyan"
                      : "text-destructive"
                  }`}
                >
                  {outcomeLabel(selectedChoice.outcome)}
                </h2>
                <div className="font-display text-4xl font-black text-primary mt-2">
                  +{selectedChoice.points} pts
                </div>
              </div>

              <div className="glass rounded-xl p-6 mb-4">
                <h3 className="font-display text-sm font-bold mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-neon-cyan" />
                  Analysis
                </h3>
                <p className="text-sm text-foreground/90 leading-relaxed">{selectedChoice.feedback}</p>
              </div>

              <div className="glass rounded-xl p-6 mb-8 border-primary/20">
                <h3 className="font-display text-sm font-bold mb-3 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-primary" />
                  Security Tip
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{activeScenario.tip}</p>
              </div>

              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => startScenario(activeScenario)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-primary/30 text-primary font-display text-sm font-bold tracking-wider uppercase hover:bg-primary/10 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry
                </button>
                <button
                  onClick={goBack}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-display text-sm font-bold tracking-wider uppercase glow-green hover:scale-105 transition-transform"
                >
                  Next Mission
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
