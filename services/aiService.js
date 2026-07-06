import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export const analyzeTicket = async (subject, description) => {
  try {
    const prompt = `
Analyze this support ticket.

Subject:
${subject}

Description:
${description}

Return ONLY valid JSON in this exact format:

{
  "category":"",
  "sentiment":"",
  "urgencyScore":0
}

Allowed Categories:
- Billing
- Login Issue
- Technical Bug
- Refund
- Account Management
- Feature Request
- Other

Allowed Sentiments:
- positive
- neutral
- angry

Rules:
- urgencyScore must be between 0 and 100
- Return ONLY JSON
- No markdown
- No explanation
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const text = response.text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(text);

    return {
      category: parsed.category || "Other",
      sentiment: parsed.sentiment || "neutral",
      urgencyScore: parsed.urgencyScore || 50,
    };
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);

    return {
      category: "Other",
      sentiment: "neutral",
      urgencyScore: 50,
    };
  }
};