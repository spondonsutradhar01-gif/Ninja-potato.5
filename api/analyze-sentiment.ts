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
    return res.status(405).json({ sentiment: "neutral" });
  }
  try {
    const { comment } = req.body || {};
    if (!comment) {
      return res.json({ sentiment: "neutral" });
    }

    const client = getAI();
    if (!client) {
      const lowercase = comment.toLowerCase();
      if (lowercase.includes("good") || lowercase.includes("love") || lowercase.includes("best") || lowercase.includes("delicious") || lowercase.includes("awesome") || lowercase.includes("great") || lowercase.includes("yum") || lowercase.includes("cheese")) {
        return res.json({ sentiment: "positive" });
      } else if (lowercase.includes("bad") || lowercase.includes("worst") || lowercase.includes("slow") || lowercase.includes("terrible") || lowercase.includes("cold") || lowercase.includes("dry")) {
        return res.json({ sentiment: "negative" });
      }
      return res.json({ sentiment: "neutral" });
    }

    const prompt = `Analyze the sentiment of the following customer review for 'Ninja Potato' comfort food restaurant. Respond with exactly one word in lowercase, either 'positive', 'neutral', or 'negative'. Do not include any other text or punctuation.

Review: "${comment}"`;

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const sentimentResult = response.text ? response.text.trim().toLowerCase() : "neutral";
    const validSentiments = ["positive", "neutral", "negative"];
    const sentiment = validSentiments.includes(sentimentResult) ? sentimentResult : "neutral";

    res.json({ sentiment });
  } catch (error) {
    console.error("Error in analyze-sentiment API:", error);
    res.json({ sentiment: "neutral" });
  }
}
