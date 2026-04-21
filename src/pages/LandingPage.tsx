import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Target, Trophy, Zap, Users, Brain, ChevronRight } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import { useAuth } from "@/hooks/useAuth";

const features = [
  {
    icon: Target,
    title: "Real-World Simulations",
    description: "Face realistic phishing emails, scam calls, and malware threats in a safe environment.",
  },
  {
    icon: Brain,
    title: "Decision-Based Learning",
    description: "Every choice matters. See the consequences of your decisions in real-time.",
  },
  {
    icon: Trophy,
    title: "Gamified Progress",
    description: "Earn points, unlock badges, and climb the leaderboard as you level up your skills.",
  },
  {
    icon: Zap,
    title: "Instant Feedback",
    description: "Get immediate explanations of what went right or wrong after each scenario.",
  },
  {
    icon: Users,
    title: "For Everyone",
    description: "Designed for students, employees, seniors, and anyone who uses the internet.",
  },
  {
    icon: Shield,
    title: "AI Fraud Defense",
    description: "Learn to spot deepfakes, AI-generated scams, and next-gen cyber threats.",
  },
];

const stats = [
  { value: "5+", label: "Threat Scenarios" },
  { value: "5", label: "Categories" },
  { value: "3", label: "Difficulty Levels" },
  { value: "∞", label: "Replay Value" },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: `url(${heroBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background" />
        <div className="absolute inset-0 cyber-grid opacity-40" />

        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/5 mb-8">
              <Shield className="w-4 h-4 text-primary" />
              <span className="font-mono text-xs text-primary tracking-widest uppercase">
                Cybersecurity Training Platform
              </span>
            </div>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-black mb-6 leading-tight">
              <span className="text-foreground">CyberGuard</span>
              <br />
              <span className="text-primary text-glow-green">Quest</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 font-body leading-relaxed">
              Master cybersecurity through immersive simulations. Face real-world threats, make critical
              decisions, and become a digital security expert.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to={user ? "/dashboard" : "/auth"}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-primary text-primary-foreground font-display font-bold tracking-wider text-sm uppercase glow-green hover:scale-105 transition-transform"
              >
                Start Your Mission
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                to={user ? "/simulate" : "/auth"}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-lg border border-primary/30 text-primary font-display font-bold tracking-wider text-sm uppercase hover:bg-primary/10 transition-colors"
              >
                View Scenarios
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="w-6 h-10 rounded-full border-2 border-primary/30 flex items-start justify-center p-1.5">
            <div className="w-1.5 h-2.5 rounded-full bg-primary" />
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl md:text-5xl font-display font-black text-primary text-glow-green mb-2">
                  {stat.value}
                </div>
                <div className="font-mono text-xs text-muted-foreground tracking-widest uppercase">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              How It <span className="text-primary text-glow-green">Works</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Experience cybersecurity training that actually sticks.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-xl p-6 hover:glow-green transition-shadow group"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-display text-lg font-bold mb-2 text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-display font-bold mb-6">
              Ready to Defend the <span className="text-primary text-glow-green">Digital World</span>?
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto mb-8">
              Start your cybersecurity journey now. No prior experience needed.
            </p>
            <Link
              to={user ? "/dashboard" : "/auth"}
              className="inline-flex items-center gap-2 px-10 py-4 rounded-lg bg-primary text-primary-foreground font-display font-bold tracking-wider text-sm uppercase glow-green hover:scale-105 transition-transform"
            >
              Begin Training
              <ChevronRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <p className="font-mono text-xs text-muted-foreground">
            © 2026 CyberGuard Quest — Gamified Cybersecurity Awareness Platform
          </p>
        </div>
      </footer>
    </div>
  );
}
