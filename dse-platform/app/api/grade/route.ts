import { NextResponse } from 'next/server';

type GradeBody = {
  question?: string;
  model_answer?: string;
  explanation?: string;
  student_answer?: string;
};

type PartResult = { 
  part: string; 
  student: string; 
  model: string; 
  correct: boolean 
};

type GradeResult = {
  is_correct: boolean | null;
  score: string;
  feedback: string;
  part_results?: PartResult[];
};

function parseGradeJson(content: string): GradeResult {
  let text = content.trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  const tryParse = (s: string): GradeResult | null => {
    try {
      const obj = JSON.parse(s);
      const parts: PartResult[] | undefined = Array.isArray(obj.part_results)
        ? obj.part_results.map((p: any) => ({
            part: String(p.part ?? ''),
            student: String(p.student ?? ''),
            model: String(p.model ?? ''),
            correct: Boolean(p.correct),
          }))
        : undefined;

      // use part_results to calculate the score again, avoid contradictory of AI
      if (parts && parts.length > 0) {
        const total = parts.length;
        const correctCount = parts.filter((p) => p.correct).length;
        return {
          is_correct: correctCount === total,
          score: `${correctCount}/${total}`,
          feedback: obj.feedback != null ? String(obj.feedback) : '',
          part_results: parts,
        };
      }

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
  if (direct) 
    return direct;
  const m = text.match(/\{[\s\S]*\}/);
  if (m) {
    const extracted = tryParse(m[0]);
    if (extracted) 
      return extracted;
  }
  return { is_correct: null, score: 'N/A', feedback: text.slice(0, 500) };
}


// Grading by AI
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
    const prompt = `You are a strict HKDSE Mathematics marker. You must grade part by part.

    Question:
    ${question}

    Model Answer:
    ${model_answer}

    Marking Notes:
    ${explanation ?? '(none provided)'}

    Student Answer:
    ${student_answer}

    Steps:
    1. Split the model answer into its parts (e.g. (a), (b), (c)).
    2. For EACH part, decide if the student's corresponding part is correct.
      Compare numbers exactly after removing spaces/commas; treat equivalent forms as equal
      (e.g. "480" == "480", "483.2" != "483.21").
    3. Count total parts and correct parts. score = "<correct>/<total>".
    4. is_correct = true ONLY IF all parts are correct (correct == total).
    5. feedback must agree with part_results and score. Do not say "all match" unless score is total/total.

    Return ONLY valid JSON, no markdown code fence:
    {
      "part_results": [
        { "part": "a", "student": "...", "model": "...", "correct": true },
        { "part": "b", "student": "...", "model": "...", "correct": false }
      ],
      "score": "2/3",
      "is_correct": false,
      "feedback": "one sentence summary consistent with part_results"
    }`;

    const model = 'claude-sonnet-5-6';
    const aiResponse = await fetch('https://api.pateway.ai/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.PATEWAY_API_KEY!,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        max_tokens: 4096,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      return NextResponse.json({ error: `Pateway AI error: ${errorText}` }, { status: 500 });
    }

    const aiData = await aiResponse.json();
    const content = getMessageText(aiData);    if (!content) {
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

function getMessageText(aiData: any): string {
  const openaiContent = aiData?.choices?.[0]?.message?.content;
  if (typeof openaiContent === 'string') return openaiContent;
  if (Array.isArray(openaiContent)) {
    return openaiContent.map((c: any) => (typeof c === 'string' ? c : c?.text ?? '')).join('');
  }
  if (Array.isArray(aiData?.content)) {
    return aiData.content.map((c: any) => c?.text ?? '').join('');
  }
  return '';
}