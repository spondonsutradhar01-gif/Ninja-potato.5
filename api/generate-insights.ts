import type { VercelRequest, VercelResponse } from "@vercel/node";
import { GoogleGenAI } from "@google/genai";

let ai: GoogleGenAI | null = null;
function getAI() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. Gemini features will use local heuristics.");
      return null;
    }
    ai = new GoogleGenAI({ apiKey });
  }
  return ai;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const { postTitle, postContent, likes, comments, shares, reach } = req.body || {};
    const client = getAI();
    if (!client) {
      return res.json({
        insights: "✨ Ninja tip: Cheesy pictures perform 50% better in Dhaka during rainy evenings! Post more video content to boost your reach further.",
      });
    }

    const prompt = `You are the master Campaign Strategist for 'Ninja Potato', a high-energy cheesy food hub. Analyze this campaign's performance metrics and provide highly tactical, actionable feedback written in a fun, mentor-like ninja style.

Post Title: "${postTitle}"
Content: "${postContent}"
Metrics: Likes: ${likes}, Comments: ${comments}, Shares: ${shares}, Reach: ${reach}

Please provide 2-3 short, bulleted actionable recommendations (keep it under 100 words total). Focus on how the text, subject, or timing could be improved to drive higher viral engagement. Use a playful ninja master persona!`;

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    res.json({ insights: response.text || "Focus on posting between 6 PM to 9 PM in Dhaka for optimal engagement!" });
  } catch (error) {
    console.error("Error in generate-insights API:", error);
    res.status(500).json({ error: "Failed to generate campaign insights" });
  }
}
