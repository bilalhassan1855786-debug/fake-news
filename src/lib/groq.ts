// src/lib/groq.ts
import Groq from "groq-sdk";

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

export async function analyzeNews(text: string) {
  const res = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: "You are a fake news detector. Analyze the news and return verdict.",
      },
      {
        role: "user",
        content: text,
      },
    ],
  });

  return res.choices[0].message.content;
}