import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, ChevronRight, CheckCircle, XCircle, ArrowRight, Lightbulb, Clock, AlertTriangle } from "lucide-react";
import { caseStudies, type CaseStudy, type CaseStudyStep } from "@/data/caseStudies";
import { useA11y } from "@/components/a11y/A11yProvider";

function CaseStudyList() {
  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
            Case <span className="text-primary text-glow-green">Studies</span>
          </h1>
          <p className="text-muted-foreground font-mono text-sm mb-8">
            Replay real-world breaches and test your decision-making
          </p>
        </motion.div>

        <div className="space-y-4">
          {caseStudies.map((cs, i) => (
            <motion.div
              key={cs.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link
                to={`/case-studies/${cs.id}`}
                className="glass rounded-xl p-6 flex items-start justify-between group hover:glow-green transition-all block"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                      {cs.category}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-muted text-muted-foreground">
                      {cs.year}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold mb-1">{cs.title}</h3>
                  <p className="text-muted-foreground text-sm">{cs.summary}</p>
                  <p className="text-destructive text-xs font-mono mt-2">Impact: {cs.impact}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors mt-2 ml-4 shrink-0" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StepCard({ step, index, onChoose, answered }: {
  step: CaseStudyStep;
  index: number;
  onChoose?: (correct: boolean) => void;
  answered?: { choiceIndex: number; correct: boolean } | null;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.15 }}
      className="relative"
    >
      {/* Timeline connector */}
      {index > 0 && <div className="absolute -top-4 left-5 w-0.5 h-4 bg-border" />}
      
      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-primary" />
          </div>
          <div>
            <div className="font-mono text-xs text-primary">{step.timestamp}</div>
            <h3 className="font-display text-sm font-bold">{step.title}</h3>
          </div>
        </div>
        <p className="text-sm text-foreground/90 leading-relaxed mb-4">{step.description}</p>

        {step.choices && (
          <div className="space-y-2 mt-4 border-t border-border pt-4">
            <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Decision Point
            </div>
            {step.choices.map((choice, ci) => {
              const isAnswered = answered !== null && answered !== undefined;
              const isSelected = answered?.choiceIndex === ci;
              return (
                <button
                  key={ci}
                  disabled={isAnswered}
                  onClick={() => onChoose?.(choice.correct)}
                  className={`w-full text-left p-3 rounded-lg text-sm transition-all ${
                    isAnswered
                      ? isSelected
                        ? choice.correct
                          ? "bg-primary/10 border border-primary/30"
                          : "bg-destructive/10 border border-destructive/30"
                        : "opacity-50 bg-muted/30 border border-transparent"
                      : "bg-muted/50 border border-border hover:border-primary/50 hover:bg-primary/5"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {isAnswered && isSelected && (
                      choice.correct
                        ? <CheckCircle className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                        : <XCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                    )}
                    <span>{choice.text}</span>
                  </div>
                  {isAnswered && isSelected && (
                    <p className="text-xs text-muted-foreground mt-2 ml-6">{choice.feedback}</p>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function CaseStudyDetail({ study }: { study: CaseStudy }) {
  const [mode, setMode] = useState<"walkthrough" | "interactive">("walkthrough");
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, { choiceIndex: number; correct: boolean }>>({});
  const [score, setScore] = useState(0);
  const { announce } = useA11y();

  const handleChoose = (stepIndex: number, correct: boolean) => {
    const step = study.steps[stepIndex];
    const choiceIndex = step.choices!.findIndex((c) => c.correct === correct);
    setAnswers((prev) => ({ ...prev, [stepIndex]: { choiceIndex, correct } }));
    if (correct) setScore((s) => s + 1);

    const chosen = step.choices?.find((c) => c.correct === correct);
    if (chosen?.feedback) {
      announce(`${correct ? "Correct" : "Incorrect"}. ${chosen.feedback}`);
    }
  };

  const interactiveSteps = study.steps.filter((s) => s.choices);
  const totalDecisions = interactiveSteps.length;
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === totalDecisions;

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <Link to="/case-studies" className="font-mono text-sm text-muted-foreground hover:text-primary mb-6 inline-flex items-center gap-2">
          ← Back to case studies
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">{study.category}</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-muted text-muted-foreground">{study.year}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold mb-3">{study.title}</h1>
          <p className="text-muted-foreground text-sm">{study.summary}</p>

          {/* Mode toggle */}
          <div className="flex gap-2 mt-6">
            <button
              onClick={() => setMode("walkthrough")}
              className={`px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all ${
                mode === "walkthrough" ? "bg-primary text-primary-foreground glow-green" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <BookOpen className="w-3 h-3 inline mr-1" /> Walkthrough
            </button>
            <button
              onClick={() => setMode("interactive")}
              className={`px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all ${
                mode === "interactive" ? "bg-primary text-primary-foreground glow-green" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <AlertTriangle className="w-3 h-3 inline mr-1" /> Interactive Replay
            </button>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {mode === "walkthrough" ? (
            <motion.div key="walkthrough" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              {study.steps.map((step, i) => (
                <StepCard key={i} step={step} index={i} answered={answers[i]} onChoose={(correct) => handleChoose(i, correct)} />
              ))}
            </motion.div>
          ) : (
            <motion.div key="interactive" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {!allAnswered ? (
                <div className="space-y-4">
                  <div className="glass rounded-xl p-4 mb-4">
                    <div className="font-mono text-xs text-muted-foreground">
                      Decision {Math.min(answeredCount + 1, totalDecisions)} of {totalDecisions}
                    </div>
                  </div>
                  {study.steps.map((step, i) => {
                    if (!step.choices) return null;
                    const prevDecisionSteps = study.steps.slice(0, i).filter((s) => s.choices);
                    const allPrevAnswered = prevDecisionSteps.every((_, pi) => {
                      const realIndex = study.steps.findIndex((s) => s === prevDecisionSteps[pi]);
                      return answers[realIndex] !== undefined;
                    });
                    if (!allPrevAnswered && !answers[i]) return null;

                    return (
                      <StepCard key={i} step={step} index={i} answered={answers[i] ?? null} onChoose={(correct) => handleChoose(i, correct)} />
                    );
                  })}
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass rounded-xl p-8 text-center">
                  <div className="text-4xl font-display font-black text-primary mb-2">{score}/{totalDecisions}</div>
                  <p className="text-muted-foreground font-mono text-sm mb-4">Correct decisions</p>
                  <div className={`text-lg font-display font-bold ${score === totalDecisions ? "text-primary text-glow-green" : "text-neon-cyan"}`}>
                    {score === totalDecisions ? "PERFECT ANALYSIS" : score >= totalDecisions / 2 ? "GOOD ANALYSIS" : "NEEDS IMPROVEMENT"}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Lessons */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="glass rounded-xl p-6 mt-8">
          <h3 className="font-display text-sm font-bold mb-4 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-primary" /> Key Lessons
          </h3>
          <ul className="space-y-2">
            {study.lessons.map((lesson, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-foreground/90">
                <ArrowRight className="w-3 h-3 text-primary mt-1 shrink-0" />
                {lesson}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </div>
  );
}

export default function CaseStudyPage() {
  const { id } = useParams();

  if (!id) return <CaseStudyList />;

  const study = caseStudies.find((cs) => cs.id === id);
  if (!study) return <CaseStudyList />;

  return <CaseStudyDetail study={study} />;
}
