import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_MODEL = "gemini-flash-latest";

function parseGeminiJson(rawText) {
  const cleanedText = rawText.replace(/```json|```/gi, "").trim();
  const firstBrace = cleanedText.indexOf("{");
  const lastBrace = cleanedText.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace < firstBrace) {
    throw new Error("Invalid Gemini JSON response.");
  }
  const jsonString = cleanedText.slice(firstBrace, lastBrace + 1);
  return JSON.parse(jsonString);
}

export async function analyzeWithGemini({ jobRole = "", resumeText }) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API key is missing.");
  }

  const geminiClient = new GoogleGenerativeAI(apiKey);
  const model = geminiClient.getGenerativeModel({ model: GEMINI_MODEL });

  const prompt = `
You are an expert resume reviewer.
Analyze the following resume for the target job role.

Target Job Role: ${jobRole || "General"}
Resume Text: ${resumeText}

Return ONLY valid JSON and nothing else.
Use exactly this schema:
{
  "score": number,
  "strengths": [],
  "weaknesses": [],
  "missingSkills": [],
  "suggestions": []
}
`;

  const response = await model.generateContent(prompt);
  const text = response.response.text();
  return parseGeminiJson(text);
}