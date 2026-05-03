import Groq from 'groq.ts';
import { NextRequest, NextResponse } from 'next/server';
import { analyzeNews } from '@/lib/groq';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! });

export async function POST(req: NextRequest) {
  const { text, url } = await req.json();

  const prompt = `You are an expert fact-checker and misinformation analyst. Analyze the following news content for credibility.

News Content:
${text}
${url ? `Source URL: ${url}` : ''}

Respond ONLY with valid JSON, no markdown, no extra text:
{
  "verdict": "REAL" or "FAKE" or "MISLEADING" or "UNVERIFIED" or "SATIRE",
  "credibilityScore": number 0-100,
  "confidence": number 0-100,
  "summary": "2-3 sentence analysis summary",
  "redFlags": ["list of suspicious elements found"],
  "positiveIndicators": ["list of credibility factors"],
  "claimsAnalysis": [{"claim": "string", "assessment": "True/False/Misleading/Unverifiable", "explanation": "string"}],
  "writingStyle": {"tone": "Sensational/Neutral/Factual/Emotional/Biased", "qualityScore": 0-100, "issues": ["list"]},
  "recommendation": "what readers should do",
  "category": "Politics/Health/Science/Finance/Entertainment/Sports/Other"
}`;

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1000,
      temperature: 0.1,
    });

    const raw = response.choices[0]?.message?.content || '{}';
    const clean = raw.replace(/```json|```/g, '').trim();
    
    return NextResponse.json(JSON.parse(clean));
  } catch (error) {
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}