import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, MessageSquare, Phone, Loader2, CheckCircle, AlertTriangle, XCircle, Lightbulb, RotateCcw, ArrowRight, Timer } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useGameState, getAdaptiveDifficulty, getTimePressure } from "@/hooks/useGameState";
import { useA11y } from "@/components/a11y/A11yProvider";
import { toast } from "@/hooks/use-toast";
import { categoryInfo } from "@/data/scenarios";
import { useEffect, useRef } from "react";

interface AIChoice {
  text: string;
  outcome: "safe" | "partial" | "breach";
  feedback: string;
  points: number;
}

interface AIScenario {
  title: string;
  situation: string;
  choices: AIChoice[];
  tip: string;
}

function OutcomeIcon({ outcome }: { outcome: string }) {
  if (outcome === "safe") return <CheckCircle className="w-8 h-8 text-primary" />;
  if (outcome === "partial") return <AlertTriangle className="w-8 h-8 text-neon-cyan" />;
  return <XCircle className="w-8 h-8 text-destructive" />;
}

function CountdownTimer({ seconds, onExpire }: { seconds: number; onExpire: () => void }) {
  const [remaining, setRemaining] = useState(seconds);
  const expiredRef = useRef(false);

  useEffect(() => {
    setRemaining(seconds);
    expiredRef.current = false;
  }, [seconds]);

  useEffect(() => {
    if (remaining <= 0 && !expiredRef.current) {
      expiredRef.current = true;
      onExpire();
      return;
    }
    const timer = setInterval(() => setRemaining((r) => r - 1), 1000);
    return () => clearInterval(timer);
  }, [remaining, onExpire]);

  const pct = (remaining / seconds) * 100;
  const isUrgent = remaining <= 10;

  return (
    <div className="flex items-center gap-2">
      <Timer className={`w-4 h-4 ${isUrgent ? "text-destructive animate-pulse" : "text-neon-cyan"}`} />
      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${isUrgent ? "bg-destructive" : "bg-neon-cyan"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`font-mono text-xs ${isUrgent ? "text-destructive" : "text-neon-cyan"}`}>{remaining}s</span>
    </div>
  );
}

export default function AISimulatePage() {
  const { user } = useAuth();
  const { state, completeScenario } = useGameState();
  const { announce } = useA11y();
  const [category, setCategory] = useState<string>("phishing");
  const [format, setFormat] = useState<"text" | "voice">("text");
  const [loading, setLoading] = useState(false);
  const [scenario, setScenario] = useState<AIScenario | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<AIChoice | null>(null);
  const [phase, setPhase] = useState<"config" | "scenario" | "result">("config");

  const adaptiveDiff = getAdaptiveDifficulty(state);
  const timePressure = getTimePressure(state);

  const generateScenario = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-scam-scenario", {
        body: { category, difficulty: adaptiveDiff, format },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setScenario(data);
      setSelectedChoice(null);
      setPhase("scenario");
      const choicesText = (data?.choices || [])
        .map((c: AIChoice, i: number) => `Choice ${String.fromCharCode(65 + i)}: ${c.text}.`)
        .join(" ");
      announce(`Scenario: ${data?.title || "AI scenario"}. ${data?.situation || ""} ${choicesText}`);
    } catch (e: any) {
      toast({ title: "Failed to generate scenario", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const makeChoice = (choice: AIChoice) => {
    setSelectedChoice(choice);
    // Save as an AI simulation in DB
    if (user && scenario) {
      supabase.from("ai_simulations").insert({
        user_id: user.id,
        category,
        difficulty: adaptiveDiff,
        scenario_text: scenario.situation,
        user_choice: choice.text,
        outcome: choice.outcome,
        score: choice.points,
      });
    }

    if (scenario) {
      const msg = `${choice.outcome.toUpperCase()}. ${choice.feedback}. Security Tip: ${scenario.tip}`;
      announce(msg);
    }
    completeScenario(`ai-${Date.now()}`, choice.points, choice.outcome);
    setPhase("result");
  };

  const handleTimeExpire = () => {
    if (scenario && !selectedChoice) {
      const breachChoice = scenario.choices.find((c) => c.outcome === "breach") || scenario.choices[0];
      makeChoice({ ...breachChoice, feedback: "Time ran out! In real attacks, hesitation can be just as dangerous as making the wrong choice. " + breachChoice.feedback });
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <AnimatePresence mode="wait">
          {phase === "config" && (
            <motion.div key="config" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
                AI <span className="text-primary text-glow-green">Scam Lab</span>
              </h1>
              <p className="text-muted-foreground font-mono text-sm mb-2">
                AI generates unique, realistic scam scenarios tailored to your skill level
              </p>
              <div className="flex items-center gap-2 mb-8">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20">
                  Adaptive: {adaptiveDiff}
                </span>
                {timePressure > 0 && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-destructive/10 text-destructive border border-destructive/20">
                    ⏱ {timePressure}s timer
                  </span>
                )}
              </div>

              <div className="glass rounded-xl p-6 mb-6">
                <h3 className="font-display text-sm font-bold mb-4 uppercase tracking-widest text-muted-foreground">Threat Category</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {Object.entries(categoryInfo).map(([key, info]) => (
                    <button
                      key={key}
                      onClick={() => setCategory(key)}
                      className={`p-4 rounded-lg text-left transition-all ${
                        category === key
                          ? "bg-primary/10 border-2 border-primary glow-green"
                          : "bg-muted/50 border-2 border-transparent hover:border-border"
                      }`}
                    >
                      <div className="font-display text-sm font-bold">{info.label}</div>
                      <div className="text-[10px] text-muted-foreground mt-1">{info.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="glass rounded-xl p-6 mb-8">
                <h3 className="font-display text-sm font-bold mb-4 uppercase tracking-widest text-muted-foreground">Scam Format</h3>
                <div className="flex gap-3">
                  <button
                    onClick={() => setFormat("text")}
                    className={`flex-1 p-4 rounded-lg flex items-center gap-3 transition-all ${
                      format === "text"
                        ? "bg-primary/10 border-2 border-primary glow-green"
                        : "bg-muted/50 border-2 border-transparent hover:border-border"
                    }`}
                  >
                    <MessageSquare className="w-5 h-5 text-primary" />
                    <div>
                      <div className="font-display text-sm font-bold">Text/Email</div>
                      <div className="text-[10px] text-muted-foreground">SMS, email, chat scams</div>
                    </div>
                  </button>
                  <button
                    onClick={() => setFormat("voice")}
                    className={`flex-1 p-4 rounded-lg flex items-center gap-3 transition-all ${
                      format === "voice"
                        ? "bg-primary/10 border-2 border-primary glow-green"
                        : "bg-muted/50 border-2 border-transparent hover:border-border"
                    }`}
                  >
                    <Phone className="w-5 h-5 text-primary" />
                    <div>
                      <div className="font-display text-sm font-bold">Voice Call</div>
                      <div className="text-[10px] text-muted-foreground">Phone scam transcripts</div>
                    </div>
                  </button>
                </div>
              </div>

              <button
                onClick={generateScenario}
                disabled={loading}
                className="w-full py-4 rounded-lg bg-primary text-primary-foreground font-display font-bold text-sm uppercase tracking-wider glow-green hover:scale-[1.02] transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Bot className="w-5 h-5" />}
                {loading ? "Generating Scenario..." : "Generate AI Scenario"}
              </button>
            </motion.div>
          )}

          {phase === "scenario" && scenario && (
            <motion.div key="scenario" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <button onClick={() => setPhase("config")} className="font-mono text-sm text-muted-foreground hover:text-primary mb-6 inline-flex items-center gap-2">
                ← Back to config
              </button>

              {timePressure > 0 && !selectedChoice && (
                <div className="mb-4">
                  <CountdownTimer seconds={timePressure} onExpire={handleTimeExpire} />
                </div>
              )}

              <div className="glass rounded-xl p-6 md:p-8 mb-6 scanline">
                <div className="flex items-center gap-3 mb-4">
                  <Bot className="w-6 h-6 text-primary" />
                  <h2 className="font-display text-xl font-bold">{scenario.title}</h2>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-neon-cyan/10 text-neon-cyan ml-auto">
                    AI Generated • {adaptiveDiff}
                  </span>
                </div>
                <div className="font-mono text-sm text-foreground/90 whitespace-pre-line leading-relaxed bg-muted/50 rounded-lg p-5 border border-border">
                  {format === "voice" && <Phone className="w-4 h-4 text-muted-foreground inline mr-2" />}
                  {format === "text" && <MessageSquare className="w-4 h-4 text-muted-foreground inline mr-2" />}
                  {scenario.situation}
                </div>
              </div>

              <h3 className="font-display text-sm font-bold mb-4 text-muted-foreground uppercase tracking-widest">
                What do you do?
              </h3>

              <div className="space-y-3">
                {scenario.choices.map((choice, i) => (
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

          {phase === "result" && scenario && selectedChoice && (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <div className="glass rounded-xl p-8 text-center mb-6">
                <OutcomeIcon outcome={selectedChoice.outcome} />
                <h2 className={`font-display text-2xl font-bold mt-4 mb-2 ${
                  selectedChoice.outcome === "safe" ? "text-primary text-glow-green" : selectedChoice.outcome === "partial" ? "text-neon-cyan text-glow-cyan" : "text-destructive"
                }`}>
                  {selectedChoice.outcome === "safe" ? "THREAT NEUTRALIZED" : selectedChoice.outcome === "partial" ? "PARTIAL COMPROMISE" : "SECURITY BREACH"}
                </h2>
                <div className="font-display text-4xl font-black text-primary mt-2">+{selectedChoice.points} pts</div>
              </div>

              <div className="glass rounded-xl p-6 mb-4">
                <h3 className="font-display text-sm font-bold mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-neon-cyan" /> Analysis
                </h3>
                <p className="text-sm text-foreground/90 leading-relaxed">{selectedChoice.feedback}</p>
              </div>

              <div className="glass rounded-xl p-6 mb-8 border-primary/20">
                <h3 className="font-display text-sm font-bold mb-3 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-primary" /> Security Tip
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{scenario.tip}</p>
              </div>

              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => { setPhase("config"); setScenario(null); setSelectedChoice(null); }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-primary/30 text-primary font-display text-sm font-bold tracking-wider uppercase hover:bg-primary/10 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" /> New Scenario
                </button>
                <button
                  onClick={generateScenario}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-display text-sm font-bold tracking-wider uppercase glow-green hover:scale-105 transition-transform"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  Next AI Mission
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
