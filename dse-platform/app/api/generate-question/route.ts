import { NextResponse } from 'next/server';
import { supabase } from "@/lib/supabase";

type ParsedQuestion = {
  question: string;
  answer: string;
  explanation?: string;
  diagram?: unknown;
};

function parseAiJson(content: string): ParsedQuestion {
  let text = content.trim();
  // strip markdown fences if model adds them
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  try {
    const obj = JSON.parse(text);
    if (obj.question && obj.answer) {
      return {
        question: String(obj.question),
        answer: String(obj.answer),
        explanation: obj.explanation ? String(obj.explanation) : '',
        diagram: obj.diagram ?? null,
      };
    }
  } catch {
    // fall through to extract first {...} block
  }
  const match = text.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      const obj = JSON.parse(match[0]);
      if (obj.question && obj.answer) {
        return {
          question: String(obj.question),
          answer: String(obj.answer),
          explanation: obj.explanation ? String(obj.explanation) : '',
          diagram: obj.diagram ?? null,
        };
      }
    } catch {
      // ignore
    }
  }
  throw new Error('Could not parse AI response as JSON with question/answer');
}


export async function POST(request: Request) {
  const body = await request.json();
  const { topic, skill } = body;
  const { data: skillData, error: skillError } = await supabase
    .from("topic_skills")
    .select("*")
    .eq("topic", topic)
    .eq("skill_name", skill)
    .maybeSingle();
  if (skillError) 
    return Response.json({ error: skillError.message }, { status: 500 });
  if (!skillData) 
    return Response.json({ error: `Skill not found: ${topic} / ${skill}` }, { status: 404 });

  const prompt = `You are a DSE Mathematics examiner.
  Skill: ${skillData.skill_name} (${skillData.topic})
  Template: ${skillData.template_name ?? ''}
  Marks: ${skillData.marks ?? ''}
  Cognitive: ${skillData.cognitive ?? ''}
  Recurrence: ${skillData.recurrence ?? ''}

  Question pattern:
  ${skillData.question_pattern ?? ''}

  Common traps:
  ${skillData.common_traps ?? ''}

  Generation rules:
  ${skillData.generation_rules ?? ''}

  Avoid:
  ${skillData.forbidden_examples ?? ''}

  Example output (format reference only, generate a NEW question):
  ${skillData.example_output ?? ''}

  ${skillData.example_prompt ?? ''}`;

  const model = "claude-sonnet-5-6";
  const aiResponse = await fetch("https://api.pateway.ai/v1/messages", {
    method: "POST",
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
    return Response.json({ error: `Pateway AI error: ${errorText}` }, { status: 500 });
  }
  const aiData = await aiResponse.json();
  const content = getMessageText(aiData);
  // Parse JSON output from AI
  let parsed: { question?: string; answer?: string; explanation?: string; diagram?: unknown; } = {};
  try {
    const cleaned = content.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();
    parsed = JSON.parse(cleaned);
  } catch {
    const m = content.match(/\{[\s\S]*\}/);
    if (m) {
      try { parsed = JSON.parse(m[0]); } catch { /* ignore */ }
    }
  }
  if (!parsed.question || !parsed.answer) {
    return Response.json(
      { error: "AI response was not valid JSON with question/answer", raw: content },
      { status: 502 }
    );
  }

  // Save in database (generated_questions)
  const { data: inserted, error: insertError } = await supabase
    .from("generated_questions")
    .insert({
      subject: skillData.subject,
      topic: skillData.topic,
      skill_id: skillData.id,
      question_text: parsed.question,
      answer_text: parsed.answer,
      explanation: parsed.explanation ?? "",
      model_used: model,
      raw_ai_response: aiData,
      diagram: parsed.diagram ?? null,
    })
    .select("id")
    .single();
  if (insertError) {
    return Response.json({ error: insertError.message }, { status: 500 });
  }

  return Response.json({
    id: inserted.id,
    skill_id: skillData.id,
    topic: skillData.topic,
    skill: skillData.skill_name,
    question: parsed.question,
    answer: parsed.answer,
    explanation: parsed.explanation ?? "",
    diagram: parsed.diagram ?? null,
    model,
  });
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