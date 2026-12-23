import { NextResponse } from 'next/server';

type GradeBody = {
  question?: string;
  model_answer?: string;
  explanation?: string;
  student_answer?: string;
};

type GradeResult = {
  is_correct: boolean | null;
  score: string;       // "2/3" or "N/A"
  feedback: string;
};

function parseGradeJson(content: string): GradeResult {
  let text = content.trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  const tryParse = (s: string): GradeResult | null => {
    try {
      const obj = JSON.parse(s);
      if (typeof obj.is_correct === 'boolean' || obj.is_correct === null) {
        return {
          is_correct: obj.is_correct,
          score: obj.score != null ? String(obj.score) : 'N/A',
          feedback: obj.feedback != null ? String(obj.feedback) : '',
        };
      }
    } catch { /* ignore */ }
    return null;
  };

  const direct = tryParse(text);
  if (direct) return direct;
  const m = text.match(/\{[\s\S]*\}/);
  if (m) {
    const extracted = tryParse(m[0]);
    if (extracted) return extracted;
  }
  return { is_correct: null, score: 'N/A', feedback: text.slice(0, 500) };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GradeBody;
    const { question, model_answer, explanation, student_answer } = body;
    if (!question || !model_answer || !student_answer) {
      return NextResponse.json(
        { error: 'question, model_answer and student_answer are required' },
        { status: 400 }
      );
    }
    const prompt = `You are a strict HKDSE Mathematics marker.

Question:
${question}

Model Answer:
${model_answer}

Marking Notes / Explanation:
${explanation ?? '(none provided)'}

Student Answer:
${student_answer}

Decide whether the student's answer is correct, comparing working and final answer against the model answer and marking notes.
Return ONLY valid JSON, no markdown code fence, in this exact shape:
{
  "is_correct": true,
  "score": "2/3",
  "feedback": "short explanation of what was right/wrong"
}`;

    const model = 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free';
    const aiResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      return NextResponse.json({ error: `OpenRouter error: ${errorText}` }, { status: 500 });
    }

    const aiData = await aiResponse.json();
    const content: string | undefined = aiData?.choices?.[0]?.message?.content;
    if (!content) {
      return NextResponse.json({ error: 'Empty AI response' }, { status: 502 });
    }
    const result = parseGradeJson(content);
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: (err as Error).message || 'Unexpected server error' },
      { status: 500 }
    );
  }
}