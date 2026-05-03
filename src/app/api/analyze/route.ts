import { NextRequest, NextResponse } from 'next/server';
import { analyzeNews } from '@/lib/groq';

export async function POST(req: NextRequest) {
  const { text } = await req.json();

  const result = await analyzeNews(text);

  return NextResponse.json({ result });
}