import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useGameState } from "@/hooks/useGameState.tsx";
import { supabase } from "@/integrations/supabase/client";
import { Trophy, Camera, Shield, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useA11y } from "@/components/a11y/A11yProvider";

interface RankInfo {
  rank: number | null;
  totalAgents: number;
}

export default function ProfilePage() {
  const { user } = useAuth();
  const { state, setPlayerName } = useGameState();
  const { settings, loading: a11yLoading, updateSettings } = useA11y();
  const [displayName, setDisplayName] = useState(state.playerName);
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [rankInfo, setRankInfo] = useState<RankInfo>({ rank: null, totalAgents: 0 });
  const [loadingRank, setLoadingRank] = useState(true);

  useEffect(() => {
    setDisplayName(state.playerName);
  }, [state.playerName]);

  // Load avatar and compute rank from profiles table
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    async function load() {
      setLoadingRank(true);
      const { data, error } = await supabase
        .from("profiles")
        .select("user_id, display_name, total_points, avatar_url")
        .order("total_points", { ascending: false });

      if (cancelled) return;
      if (error || !data) {
        setLoadingRank(false);
        return;
      }

      const totalAgents = data.length;
      const idx = data.findIndex((p) => p.user_id === user.id);
      setRankInfo({
        rank: idx >= 0 ? idx + 1 : null,
        totalAgents,
      });
      const me = data.find((p) => p.user_id === user.id);
      if (me && me.avatar_url) {
        setAvatarUrl(me.avatar_url);
      }
      setLoadingRank(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      if (displayName.trim() && displayName.trim() !== state.playerName) {
        await setPlayerName(displayName.trim());
      }
      const updates: Record<string, unknown> = {};
      if (avatarUrl.trim()) {
        updates.avatar_url = avatarUrl.trim();
      } else {
        updates.avatar_url = null;
      }
      if (Object.keys(updates).length > 0) {
        await supabase.from("profiles").update(updates).eq("user_id", user.id);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user) return;
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `user-${user.id}/${Date.now()}-avatar.${ext}`;

      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, {
        cacheControl: "3600",
        upsert: true,
      });
      if (uploadError) {
        setUploadError(uploadError.message);
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(path);

      setAvatarUrl(publicUrl);
      // Immediately persist to profile
      const { error: profileUpdateError } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("user_id", user.id);

      if (profileUpdateError) {
        setUploadError(profileUpdateError.message);
      } else {
        // Re-read profile so the UI is consistent (and so rank updates if needed)
        const { data: refreshed, error: refreshError } = await supabase
          .from("profiles")
          .select("avatar_url, display_name, total_points")
          .eq("user_id", user.id)
          .single();
        if (!refreshError && refreshed?.avatar_url) setAvatarUrl(refreshed.avatar_url);
      }
    } finally {
      setUploading(false);
    }
  };

  const initials =
    state.playerName
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "AG";

  const completedCount = state.completedScenarios.length;

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
            Agent <span className="text-primary text-glow-green">Profile</span>
          </h1>
          <p className="text-muted-foreground font-mono text-sm">Manage your identity and mission stats</p>
        </motion.div>

        <div className="grid md:grid-cols-[2fr,1.5fr] gap-6">
          {/* Profile form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass rounded-2xl p-6 md:p-7 space-y-5"
          >
            {uploadError && (
              <div className="glass rounded-xl p-4 border border-destructive/40 bg-destructive/5">
                <div className="font-mono text-xs text-destructive tracking-widest uppercase">
                  Avatar upload error
                </div>
                <div className="text-sm text-muted-foreground mt-2">{uploadError}</div>
              </div>
            )}
            <div className="flex items-center gap-4 mb-2">
              <div className="relative">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Avatar"
                    className="w-16 h-16 rounded-full object-cover border border-primary/40"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center border border-primary/40">
                    <span className="font-display text-xl font-bold text-primary">{initials}</span>
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-background flex items-center justify-center border border-border">
                  {uploading ? (
                    <Loader2 className="w-3 h-3 text-muted-foreground animate-spin" />
                  ) : (
                    <Camera className="w-3 h-3 text-muted-foreground" />
                  )}
                </div>
              </div>
              <div>
                <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-1">
                  Callsign
                </div>
                <div className="font-display text-lg font-bold">{state.playerName}</div>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-1.5">
                  Agent Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={user?.email ?? ""}
                  readOnly
                  className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm font-mono text-muted-foreground"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-1.5">
                  Profile Photo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-xs text-muted-foreground file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-mono file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  Upload a JPG, PNG, or similar image from your device. It will be stored securely in Supabase Storage.
                </p>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-display text-xs uppercase tracking-widest glow-green hover:scale-[1.02] transition-transform disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save Profile"}
              </button>
            </form>

            <div className="glass rounded-2xl p-5 space-y-4">
              <div>
                <div className="font-display text-sm font-bold mb-1">Accessibility Settings</div>
                <div className="text-xs text-muted-foreground font-mono">
                  Toggle support features on/off for your account.
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                      Audio + Accessibility Announcements
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-1">
                      Reads question, choices, results, and explanations via screen-reader live region and voice.
                    </div>
                  </div>
                  <Switch
                    checked={settings.voice_guidance_enabled}
                    disabled={a11yLoading}
                    onCheckedChange={(v) =>
                      updateSettings({
                        voice_guidance_enabled: v,
                        screen_reader_enabled: v,
                      })
                    }
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground">High Contrast Mode</div>
                    <div className="text-[11px] text-muted-foreground mt-1">Improves readability for low vision.</div>
                  </div>
                  <Switch
                    checked={settings.high_contrast_enabled}
                    disabled={a11yLoading}
                    onCheckedChange={(v) => updateSettings({ high_contrast_enabled: v })}
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Color-Blind Friendly</div>
                    <div className="text-[11px] text-muted-foreground mt-1">Uses a safer accent palette.</div>
                  </div>
                  <Switch
                    checked={settings.color_blind_enabled}
                    disabled={a11yLoading}
                    onCheckedChange={(v) => updateSettings({ color_blind_enabled: v })}
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Stats & badges */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-4 h-4 text-primary" />
                <h2 className="font-display text-sm font-bold">Mission Stats</h2>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm font-mono">
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-widest">Level</div>
                  <div className="text-lg font-display font-bold text-neon-cyan">{state.level}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-widest">Total Points</div>
                  <div className="text-lg font-display font-bold text-primary">{state.totalPoints}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-widest">Simulations</div>
                  <div className="text-lg font-display font-bold text-neon-purple">{completedCount}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-widest">Rank</div>
                  <div className="text-lg font-display font-bold text-neon-green flex items-center gap-1">
                    <Trophy className="w-4 h-4" />
                    {loadingRank
                      ? "Calculating…"
                      : rankInfo.rank
                      ? `#${rankInfo.rank} of ${rankInfo.totalAgents}`
                      : "Unranked"}
                  </div>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="w-4 h-4 text-primary" />
                <h2 className="font-display text-sm font-bold">Badges</h2>
              </div>
              {state.earnedBadges.length === 0 ? (
                <p className="text-xs text-muted-foreground font-mono">
                  No badges earned yet. Complete simulations to unlock achievements.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {state.earnedBadges.map((badgeId) => (
                    <span
                      key={badgeId}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary font-mono text-[11px] tracking-widest uppercase"
                    >
                      {badgeId}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

