import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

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

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { topic, skill, user_id, force } = body as {
      topic?: string;
      skill?: string;
      user_id?: string;
      force?: boolean;
    };

    if (!topic || !skill) {
      return NextResponse.json({ error: 'topic and skill are required' }, { status: 400 });
    }
    if (!user_id) {
      return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
    }

    const { data: skillData, error: skillError } = await supabase
      .from('topic_skills')
      .select('*')
      .eq('topic', topic)
      .eq('skill_name', skill)
      .maybeSingle();

    if (skillError) return NextResponse.json({ error: skillError.message }, { status: 500 });
    if (!skillData) return NextResponse.json({ error: 'Skill not found' }, { status: 404 });

    if (!force) {
      const { data: existing, error: existErr } = await supabase
        .from('study_materials')
        .select('id, html, created_at')
        .eq('user_id', user_id)
        .eq('skill_id', skillData.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (existErr) {
        return NextResponse.json({ error: existErr.message }, { status: 500 });
      }
      if (existing?.html) {
        return NextResponse.json({ html: existing.html, id: existing.id, cached: true });
      }
    }

    const prompt = `You are an expert HKDSE Mathematics tutor. Create a SHORT, VISUAL study material page (single HTML file) for this skill.

Skill: ${skillData.skill_name}
Topic: ${skillData.topic}
Description: ${skillData.description}

Common traps:
${skillData.common_traps ?? ''}

Question pattern:
${skillData.question_pattern ?? ''}

STRICT RULES (follow all):
- Output ONE complete HTML document, inline <style> and <script>, no external resources.
- Palette: bg #f4ecd8, card #faf6ee, primary #5a3e2b, accent #9c8364, success #4a7c59, error #9b3e3e.
- Headings serif (Georgia), body sans.
- MINIMISE WORDS. Every section must use diagrams (inline SVG) to explain, not long paragraphs.
  * No paragraph longer than 2 short sentences.
  * Bullet points, not prose.
  * Prefer visual: number line, shapes, arrows, step boxes, highlighted formulas.
- Sections (keep order and purpose):
  1. What this skill is about — 2 short sentences MAX + ONE simple diagram showing the core idea. No concrete numbers.
  2. Step-by-step method — 3-5 numbered steps, each <= 1 short sentence, optionally a small diagram per step.
  3. Common traps — exactly 3 traps, each one line + a tiny visual (cross mark, arrow to the wrong/missing step).
  4. Worked mini example — ONE example, working shown as compact steps; include a small diagram if the question is geometric/graphical; answer highlighted.
  5. Quick self-check — ONE short question + click-to-reveal answer (with tiny diagram if needed).
- Total HTML under 9,000 characters. No long CSS. No heavy JS (only the reveal toggle).
- Subtle CSS animations only (fade-in / hover).
- Responsive: max-width ~800px, works on mobile.
- Output HTML only; no text outside the document.
- MUST end with exact closing tags: </body></html>`;

    const aiResponse = await fetch('https://api.pateway.ai/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.PATEWAY_API_KEY!,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 16384,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      return NextResponse.json({ error: `Pateway AI error: ${errorText}` }, { status: 500 });
    }

    const aiData = await aiResponse.json();
    console.log('stop_reason:', aiData?.stop_reason, 'len:', getMessageText(aiData).length);
    
    let html = getMessageText(aiData).trim();
    html = html.replace(/^```(?:html)?\s*/i, '').replace(/```\s*$/i, '').trim();
    if (!html.toLowerCase().startsWith('<!doctype') && !html.toLowerCase().startsWith('<html')) {
      const start = html.search(/<!doctype html|<html/i);
      if (start >= 0) html = html.slice(start);
    }
    if (!html) {
      return NextResponse.json({ error: 'Empty material from AI' }, { status: 502 });
    }

    const rawHtml = getMessageText(aiData);
    console.log('RAW tail:', rawHtml.slice(-200));

    // Check if format is correct
    const htmlTrim = html.trim().toLowerCase();
      if (!htmlTrim.endsWith('</html>')) {
        return NextResponse.json(
          { error: 'AI output was truncated (missing </html>). Try again or increase max_tokens.' },
          { status: 502 }
        );
      }
    
    // Stored in Database
    const { data: inserted, error: insErr } = await supabase.from('study_materials').insert({
      user_id,
      skill_id: skillData.id,
      html,
      model_used: 'claude-sonnet-5-6',
    })
    .select('id')
    .single();
    if (insErr || !inserted) {
      return NextResponse.json({ error: `Failed to save material: ${insErr.message}` }, { status: 500 });
    }

    return NextResponse.json({ html, id: inserted.id, cached: false });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: (err as Error).message || 'Unexpected server error' }, { status: 500 });
  }
}