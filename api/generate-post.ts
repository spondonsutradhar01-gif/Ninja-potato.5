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
    const { topic, platform } = req.body || {};
    const client = getAI();
    if (!client) {
      return res.json({
        caption: `🔥 NINJA POTATO SIGHTING! Cheese level: CRITICAL! Grab our signature ${topic || "comfort food"} today! 🧀🔥 Double crunch, gooey pull, and stellar ninja fun in Banani! Drop by Block C, House 93, Road No 6! #NinjaPotato #CheesyDhaka`,
      });
    }

    const prompt = `You are the ultimate digital marketing specialist for 'Ninja Potato', a playful, cheese-loaded comfort food restaurant located in Banani, Dhaka, Bangladesh.
Generate a playful, highly-engaging caption for a social media post on ${platform || "Facebook/Instagram"} about "${topic || "loaded cheese fries or nachos"}".
Requirements:
1. Make it sound energetic, food-centric, and full of cheesy ninja fun!
2. Reference cheese pull, epic crunch, or stealthy ninja bites.
3. Mention Ninja Potato's location in Banani, Dhaka.
4. Keep the text concise (around 100-150 words), punchy, and structured with line breaks.
5. Include 3-5 fun emojis and hashtags like #NinjaPotato #BananiBites #CheesyGoodness.`;

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    res.json({ caption: response.text || "Cheesy potato goodness is waiting for you at Banani!" });
  } catch (error) {
    console.error("Error in generate-post API:", error);
    res.status(500).json({ error: "Failed to generate post caption" });
  }
}
