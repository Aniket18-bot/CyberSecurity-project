import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { category, difficulty, format } = await req.json();
    const OPENROUTER_API_KEY = Deno.env.get("open_api");
    if (!OPENROUTER_API_KEY) throw new Error("open_api is not configured");

    const systemPrompt = `You are a cybersecurity training scenario generator. Create realistic ${format === "voice" ? "voice call transcript" : "text message/email"} scam scenarios for training purposes.

Generate a JSON object with this exact structure:
{
  "title": "short title",
  "situation": "detailed scenario description (2-3 paragraphs, include the scam content inline)",
  "choices": [
    {"text": "choice description", "outcome": "safe|partial|breach", "feedback": "explanation", "points": 0-100},
    {"text": "choice description", "outcome": "safe|partial|breach", "feedback": "explanation", "points": 0-100},
    {"text": "choice description", "outcome": "safe|partial|breach", "feedback": "explanation", "points": 0-100}
  ],
  "tip": "security tip for this scenario"
}

Rules:
- Category: ${category}
- Difficulty: ${difficulty}
- Exactly ONE choice must have outcome "safe" with 100 points
- At least one "breach" choice with 0 points
- Make scenarios feel realistic and current (2024-2026 threats)
- For voice format: write as a phone call transcript
- For text format: write as an SMS, email, or chat message
- Higher difficulty = more subtle red flags, more convincing scams
- Return ONLY valid JSON, no markdown`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://qehuwacwfbqevbambarc.supabase.co",
        "X-Title": "CyberGuard Quest AI Lab",
      },
      body: JSON.stringify({
        model: "google/gemini-2.0-flash-001",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Generate a ${difficulty} ${category} ${format} scam scenario.` },
        ],
        temperature: 0.9,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content || "";

    // Strip markdown code blocks if present
    content = content.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();

    const scenario = JSON.parse(content);

    return new Response(JSON.stringify(scenario), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-scam-scenario error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
