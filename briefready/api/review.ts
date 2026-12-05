import { SYSTEM_PROMPT, RESPONSE_SCHEMA } from "./_briefSpec";

const MAX_CHARS = 4000;

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });

  const text = String(req.body?.text ?? "").slice(0, MAX_CHARS);
  if (!text.trim()) return res.status(400).json({ error: "The request text is empty." });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "Server is missing GEMINI_API_KEY." });

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [{ role: "user", parts: [{ text: `Client request:\n"""${text}"""` }] }],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
    },
  };

  try {
    let r: Response | undefined;
    for (let attempt = 0; attempt < 2; attempt++) {
      r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(body),
      });
      if (r.status !== 429) break;
      await new Promise((s) => setTimeout(s, 2000)); // one retry on rate limit
    }
    if (!r || !r.ok) {
      const busy = r?.status === 429;
      return res.status(busy ? 429 : 502).json({
        error: busy ? "The AI service is busy. Please try again in a moment." : "The AI service returned an error.",
      });
    }
    const data: any = await r.json();
    const raw: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    return res.status(200).json(JSON.parse(raw));
  } catch {
    return res.status(502).json({ error: "The AI response could not be read. Please retry." });
  }
}
