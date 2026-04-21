import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Shield, Menu, X, LogIn, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";

const publicLinks = [{ to: "/", label: "Home" }];
const protectedLinks = [
  { to: "/", label: "Home" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/simulate", label: "Simulations" },
  { to: "/ai-simulate", label: "AI Lab" },
  { to: "/case-studies", label: "Case Studies" },
  { to: "/leaderboard", label: "Leaderboard" },
  { to: "/profile", label: "Profile" },
];

export default function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navLinks = user ? protectedLinks : publicLinks;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <Shield className="w-7 h-7 text-primary group-hover:drop-shadow-[0_0_8px_hsl(160,100%,45%,0.6)] transition-all" />
          <span className="font-display text-lg font-bold tracking-wider text-primary text-glow-green">
            CyberGuard
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-2 rounded-md font-mono text-xs tracking-wide transition-all ${
                location.pathname === link.to
                  ? "text-primary bg-primary/10 glow-green"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <button
              onClick={() => signOut()}
              className="ml-2 px-3 py-2 rounded-md font-mono text-xs tracking-wide text-muted-foreground hover:text-foreground hover:bg-muted flex items-center gap-1"
            >
              <LogOut className="w-3 h-3" /> Sign Out
            </button>
          ) : (
            <Link
              to="/auth"
              className="ml-2 px-4 py-2 rounded-md font-mono text-xs tracking-wide bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-1"
            >
              <LogIn className="w-3 h-3" /> Sign In
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-foreground"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-b border-border"
          >
            <div className="flex flex-col p-4 gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`px-4 py-3 rounded-md font-mono text-sm tracking-wide transition-all ${
                    location.pathname === link.to
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {user ? (
                <button
                  onClick={() => { signOut(); setMobileOpen(false); }}
                  className="px-4 py-3 rounded-md font-mono text-sm tracking-wide text-muted-foreground hover:text-foreground hover:bg-muted text-left flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 rounded-md font-mono text-sm tracking-wide bg-primary text-primary-foreground text-center flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4" /> Sign In
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
