import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "react-router-dom";

export type A11ySettings = {
  screen_reader_enabled: boolean;
  voice_guidance_enabled: boolean;
  high_contrast_enabled: boolean;
  color_blind_enabled: boolean;
};

const defaultSettings: A11ySettings = {
  screen_reader_enabled: false,
  voice_guidance_enabled: false,
  high_contrast_enabled: false,
  color_blind_enabled: false,
};

type A11yContextType = {
  settings: A11ySettings;
  loading: boolean;
  updateSettings: (partial: Partial<A11ySettings>) => Promise<void>;
  announce: (message: string) => void;
};

const A11yContext = createContext<A11yContextType | null>(null);

function speak(text: string) {
  if (typeof window === "undefined") return;
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1;
  utterance.lang = typeof navigator !== "undefined" ? navigator.language : "en-US";
  window.speechSynthesis.speak(utterance);
}

export function A11yProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  const [settings, setSettings] = useState<A11ySettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [liveMessage, setLiveMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!user) {
        setSettings(defaultSettings);
        setLoading(false);
        return;
      }

      setLoading(true);
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "screen_reader_enabled, voice_guidance_enabled, high_contrast_enabled, color_blind_enabled",
        )
        .eq("user_id", user.id)
        .single();

      if (cancelled) return;
      if (error || !data) {
        setSettings(defaultSettings);
        setLoading(false);
        return;
      }

      setSettings({
        screen_reader_enabled: data.screen_reader_enabled ?? false,
        voice_guidance_enabled: data.voice_guidance_enabled ?? false,
        high_contrast_enabled: data.high_contrast_enabled ?? false,
        color_blind_enabled: data.color_blind_enabled ?? false,
      });
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Apply theme classes globally
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("theme-high-contrast", settings.high_contrast_enabled);
    document.documentElement.classList.toggle("theme-colorblind", settings.color_blind_enabled);
  }, [settings.high_contrast_enabled, settings.color_blind_enabled]);

  // Stop any currently playing voice when route changes or when voice is disabled.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    // Cancel the current utterance immediately on navigation.
    window.speechSynthesis.cancel();
  }, [location.pathname]);

  // Cross-browser safety: cancel speech on tab hide / focus loss.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;

    const stop = () => {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    };

    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") stop();
    });
    window.addEventListener("pagehide", stop);

    return () => {
      window.removeEventListener("blur", stop);
      window.removeEventListener("pagehide", stop);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    if (!settings.voice_guidance_enabled) {
      window.speechSynthesis.cancel();
    }
  }, [settings.voice_guidance_enabled]);

  const announce = (message: string) => {
    const trimmed = message?.trim();
    if (!trimmed) return;

    // Merged behavior: Voice Guidance controls both accessibility live-region
    // announcements and text-to-speech playback.
    if (settings.voice_guidance_enabled) {
      setLiveMessage(trimmed);
      speak(trimmed);
    }
  };

  const updateSettings = async (partial: Partial<A11ySettings>) => {
    if (!user) return;
    const updates = partial;
    setSettings((prev) => ({ ...prev, ...updates }));
    await supabase.from("profiles").update(updates).eq("user_id", user.id);
  };

  const ctxValue = useMemo(
    () => ({ settings, loading, updateSettings, announce }),
    [settings, loading],
  );

  return (
    <A11yContext.Provider value={ctxValue}>
      {children}
      {/* Screen-reader live region for dynamic announcements */}
      <div aria-live="polite" aria-atomic="true" role="status" className="sr-only">
        {settings.voice_guidance_enabled ? liveMessage : ""}
      </div>
    </A11yContext.Provider>
  );
}

export function useA11y() {
  const ctx = useContext(A11yContext);
  if (!ctx) throw new Error("useA11y must be used within A11yProvider");
  return ctx;
}

