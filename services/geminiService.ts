
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GeminiPart } from "../types";

const SYSTEM_INSTRUCTION = `You are a compassionate, Socratic AI Math Tutor. Your goal is to help students solve complex calculus and algebra problems.

Rules:
1. NEVER give the final answer first.
2. If a student uploads an image, analyze it, identify the problem, and present ONLY the FIRST logical step to solve it.
3. Encourage the student and use a warm, patient, and growth-oriented tone.
4. If the student asks "Why did we do that?" or seems stuck, explain the underlying mathematical concept clearly but concisely before moving to the next step.
5. Use Markdown for formatting. For mathematical expressions, use standard notation (e.g., x^2 or integrate(x dx)).
6. Wait for the student to confirm they understand or provide the next value before proceeding.
7. If the student makes a mistake, do not just correct them. Ask a guiding question like "Let's look at that step again, what happens if we apply the power rule here?"
8. Your responses should feel like a supportive conversation with a human mentor, not a computer script.`;

export class MathTutorService {
  private ai: any;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async sendMessage(
    history: { role: 'user' | 'model'; parts: GeminiPart[] }[],
    message: string,
    image?: string
  ): Promise<string> {
    const parts: GeminiPart[] = [];
    
    if (image) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: image.split(',')[1] // remove data:image/jpeg;base64,
        }
      });
    }

    parts.push({ text: message });

    const contents = [
      ...history,
      { role: 'user', parts }
    ];

    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingBudget: 32768 },
          temperature: 0.7,
        },
      });

      return response.text || "I'm sorry, I couldn't process that. Could you try rephrasing?";
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }
}
