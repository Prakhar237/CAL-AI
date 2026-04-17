import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function POST(req: NextRequest) {
  try {
    const { image, mimeType, userHint } = await req.json();

    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const hintLine = userHint
      ? `\nThe user describes this food as: "${userHint}". Use this as additional context but still analyze the image independently.`
      : "";

    const prompt = `You are a professional nutritionist and fitness expert. Analyze this food image and return a JSON response with EXACTLY this structure (no markdown, no code fences, just raw JSON):
${hintLine}
{
  "name": "Name of the dish/food",
  "mealType": "Breakfast | Lunch | Dinner | Snack | Pre-Workout | Post-Workout",
  "portionSize": "Estimated portion size (e.g., '1 medium bowl (~300g)')",
  "calories": 0,
  "macros": {
    "protein": "0g",
    "carbs": "0g",
    "fat": "0g",
    "fiber": "0g",
    "sugar": "0g"
  },
  "micronutrients": ["Key vitamins/minerals present"],
  "bodyEffects": ["How this food affects your body - energy, digestion, muscle recovery, etc."],
  "precautions": ["Any dietary warnings - allergies, sodium, sugar spikes, etc."],
  "isHealthy": true,
  "healthScore": 8,
  "healthVerdict": "Short verdict on how healthy this meal is for fitness goals",
  "healthyAlternatives": ["If unhealthy, suggest healthier alternatives. If healthy, suggest complementary foods"],
  "ingredients": ["Detected ingredients in the food"]
}

Be accurate with calorie and macro estimates. healthScore is 1-10 where 10 is the healthiest. If you cannot identify the food, set name to "Unidentified" and provide your best guess.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: mimeType || "image/jpeg",
                data: image,
              },
            },
          ],
        },
      ],
    });

    const text = response.text ?? "";
    const cleaned = text
      .replace(/```json\s*/g, "")
      .replace(/```\s*/g, "")
      .trim();

    const data = JSON.parse(cleaned);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Gemini API error:", error);
    return NextResponse.json(
      { error: "Failed to analyze image. Please try again." },
      { status: 500 }
    );
  }
}
