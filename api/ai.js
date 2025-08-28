// pages/api/refined-ai.js (Next.js / Vercel)

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { text, level } = req.body;
  if (!text) {
    return res.status(400).json({ error: "No text provided" });
  }

  // Style levels
  const levels = {
    rich: "Rewrite into short, smooth modern English. Output ONLY the rewritten sentence. No explanations or introductions.",
    richer: "Rewrite into short, refined English with a touch of elegance. Output ONLY the rewritten sentence. No explanations or introductions.",
    royal: "Rewrite this into short, regal English suitable for casual speech. Keep it brief, no paragraphs. Output ONLY the rewritten sentence. No explanations or introductions."
  };

  const prompt = levels[level] || levels.rich;

  try {
    // Dynamically import Puter.js (works in Vercel serverless functions)
    const puter = await import("https://js.puter.com/v2/");

    // Call AI model
    const response = await puter.ai.chat({
      model: "gpt-4.1-mini", // free model
      messages: [
        { role: "system", content: prompt },
        { role: "user", content: text }
      ]
    });

    let royalText = response.choices?.[0]?.message?.content?.trim() || text;

    // 🧹 Cleanup
    royalText = royalText
      .replace(/^["“”']+|["“”']+$/g, "")
      .replace(/^(here[’']?s|refined version:?)/i, "")
      .trim();

    res.status(200).json({ royal_text: royalText });
  } catch (err) {
    console.error("Puter.js Error:", err);
    res.status(500).json({ error: "Failed to contact AI" });
  }
}
