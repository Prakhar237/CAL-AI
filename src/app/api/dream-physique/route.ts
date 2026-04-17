import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function POST(req: NextRequest) {
  try {
    const { profile } = await req.json();

    const prompt = `You are an elite fitness coach and nutritionist. Based on this user profile, create a personalized physique transformation plan. Return ONLY raw JSON (no markdown, no code fences):

User Profile:
- Name: ${profile.name}
- Age: ${profile.age}
- Weight: ${profile.weight} kg
- Height: ${profile.height} cm
- Body Fat: ${profile.bodyFat || "Not provided"}%
- Goal: ${profile.goal}

Return this exact JSON structure:
{
  "summary": "A 2-3 sentence personalized summary addressing the user by name about their goal",
  "dailyCalories": 0,
  "dailyMacros": {
    "protein": "0g",
    "carbs": "0g",
    "fat": "0g",
    "fiber": "0g"
  },
  "proteinPerKg": "0g per kg bodyweight",
  "mealFrequency": "How many meals per day recommended",
  "keyAdvice": ["3-5 bullet points of personalized advice for their specific goal"],
  "foodsToFocus": ["5-8 foods they should eat regularly"],
  "foodsToAvoid": ["3-5 foods to avoid or limit"],
  "estimatedTimeline": "Realistic timeline to see noticeable results",
  "weeklyCheckpoint": "What to track weekly to stay on course"
}

Be specific, realistic, and science-backed. Tailor everything to their exact goal (${profile.goal}).`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const text = response.text ?? "";
    const cleaned = text
      .replace(/```json\s*/g, "")
      .replace(/```\s*/g, "")
      .trim();

    const data = JSON.parse(cleaned);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Dream Physique API error:", error);
    return NextResponse.json(
      { error: "Failed to generate plan. Please try again." },
      { status: 500 }
    );
  }
}
