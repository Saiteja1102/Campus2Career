import { NextRequest, NextResponse } from 'next/server';
import { getGeminiModel } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  let topic = 'General Knowledge';

  try {
    const body = await req.json();
    topic = body.topic || 'General Knowledge';

    if (!body.topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      // Demo fallback questions
      return NextResponse.json({
        questions: generateDemoQuestions(topic),
      });
    }

    const model = getGeminiModel('gemini-2.5-flash');

    const prompt = `You are an expert examiner. Generate exactly 10 multiple-choice questions (MCQs) to assess a student's knowledge of "${topic}".

Rules:
- Each question must have exactly 4 options labeled A, B, C, D
- Only one option is correct
- Questions should range from basic to advanced
- Questions should be practical and relevant to industry/career use

Respond in VALID JSON format ONLY (no markdown, no code blocks):
{
  "questions": [
    {
      "id": 1,
      "question": "Question text here?",
      "options": {
        "A": "Option A text",
        "B": "Option B text",
        "C": "Option C text",
        "D": "Option D text"
      },
      "correct": "A",
      "explanation": "Brief explanation of why this is correct"
    }
  ]
}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Parse JSON – strip markdown code fences if present
    const cleaned = responseText.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid JSON response from Gemini');
    }
    const data = JSON.parse(jsonMatch[0]);

    return NextResponse.json({ questions: data.questions });
  } catch (error) {
    console.error('Quiz generation error:', error);
    return NextResponse.json({ questions: generateDemoQuestions(topic) });
  }
}

function generateDemoQuestions(topic: string) {
  return Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    question: `Sample question ${i + 1} about ${topic}?`,
    options: {
      A: 'First possible answer',
      B: 'Second possible answer',
      C: 'Third possible answer',
      D: 'Fourth possible answer',
    },
    correct: 'A',
    explanation: `This is the correct answer for question ${i + 1}.`,
  }));
}
