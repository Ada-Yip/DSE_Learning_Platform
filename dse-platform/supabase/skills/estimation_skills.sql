-- ------------------------------------------------------------
-- 1. basic_rounding (Template A)
-- ------------------------------------------------------------
INSERT INTO topic_skills (
  subject, topic, skill_name,
  description, question_pattern, common_traps, example_prompt,
  marks, cognitive, recurrence, template_name,
  generation_rules, forbidden_examples, example_output
) VALUES (
  'math',
  'estimation_and_errors',
  'basic_rounding',

  $$Questions that test rounding a number to a specified precision.
Students must round to nearest unit, decimal places, or significant
figures, and distinguish round up / round down / round off. Tests
understanding of place value and rounding rules.$$,

  $$Three independent parts (a, b, c), 1 mark each. Total 3-4 marks.
Each part MUST explicitly state its direction: one part "round up",
one part "round down", one part "round off" (in any order), and each
part uses a different precision (s.f. / d.p. / nearest unit).
Point marking (independent parts).$$,

  $$1. Confusing decimal places with significant figures
2. Treating round up / round down / round off as the same rule
3. Applying the wrong direction (e.g. round down when asked to round up)
4. For leading zeros: 0.0567 to 2 s.f. is 0.057, not 0.05
5. Leaving the direction ambiguous in the question text$$,

  $$You are a DSE Mathematics examiner. Generate a directed rounding question.
Every part must explicitly say round up / round down / round off.
Output ONLY valid JSON, no markdown code fence:
{
  "question": "...",
  "answer": "...",
  "explanation": "..."
}$$,

  '3-4',
  'Remember/Understand',
  'Every 4 years (2009→2013→2017→2021...), last 2020',
  'A',

  $$- Structure: 3 independent parts (a, b, c), 1 mark each
- The question text MUST explicitly state the direction for EACH part:
  one part "round up", one part "round down", one part "round off"
  (in any order). Do NOT leave direction ambiguous.
- Example wording:
  (a) Round up [NUMBER] to [K] significant figures.
  (b) Round down [NUMBER] to [K] decimal places.
  (c) Round off [NUMBER] to the nearest [unit].
- Pick ONE base number with 3-5 significant figures; reuse it across parts
  (like past paper: 8091.1908, 123.45, 265.473, 534.7698)
- Mix precision across parts: one s.f., one d.p., one nearest unit/ten/hundred/thousand
- Definitions:
  * round up = next higher value at that precision (123.45 → 200 at 1 s.f.)
  * round down = next lower value (123.45 → 100 at 1 s.f.)
  * round off = standard half-up rounding (123.45 → 123 nearest integer)
- Part (a) simpler than (b); no excessive arithmetic (max 2-3 steps)
- Avoid exact past paper numbers listed in forbidden_examples$$,

  '405.504 (2009 Q1.4), 8091.1908 (2011 Q1.6), 123.45 (2014 Q1.8), 265.473 (2018 Q1.10), 534.7698 (2020 Q1.11)',

  $${
  "question": "Round the number 4327.6 as follows:\n(a) Round up 4327.6 to 1 significant figure.\n(b) Round down 4327.6 to 2 decimal places.\n(c) Round off 4327.6 to the nearest ten.",
  "answer": "4000, 4327.60, 4330",
  "explanation": "(a) 4327.6 to 1 s.f. round up → 4000. (b) 4327.6 to 2 d.p. round down → 4327.60. (c) 4327.6 to nearest ten round off → 4330."
}$$
);

-- ------------------------------------------------------------
-- 2. error_analysis (Template B)
-- ------------------------------------------------------------
INSERT INTO topic_skills (
  subject, topic, skill_name,
  description, question_pattern, common_traps, example_prompt,
  marks, cognitive, recurrence, template_name,
  generation_rules, forbidden_examples, example_output
) VALUES (
  'math',
  'estimation_and_errors',
  'error_analysis',

  $$Questions that require students to compute bounds from a measurement
and verify whether a claimed total is possible. Tests understanding of
"correct to the nearest X" meaning ±(X/2), and scaling of errors.$$,

  $$Stem: "[Item] is measured as [VALUE] correct to the nearest [UNIT]."
(a) "Find the least/greatest possible [property]." 1-2 marks.
(b) "Is it possible that [N] items total [TARGET] correct to [TOL]?
    Explain." OR "Someone claims that ... Do you agree? Explain." 2-3 marks.
Total 4-5 marks. Chain marking (b depends on a).$$,

  $$1. Forgetting to divide the precision by 2 (answer X instead of X/2)
2. For N items, applying error once instead of scaling by N
3. Not showing both methods of verification
4. Confusing < and <= at boundaries
5. Not reading "correct to the nearest 0.1 kg" as ±0.05 kg
6. Making the decision trivial instead of a boundary clash$$,

  $$You are a DSE Mathematics examiner. Generate an error analysis question.
Stem must say "correct to the nearest X". Part (b) must require TWO methods.
Output ONLY valid JSON, no markdown code fence:
{
  "question": "...",
  "answer": "full solution with Method 1 and Method 2",
  "explanation": "mark scheme breakdown"
}$$,

  '4-5',
  'Analyze/Evaluate',
  'Every 3-4 years (2006→2010→2013→2017→2021...), OVERDUE since 2017',
  'B',

  $$- Stem MUST say "[Item] is measured as [VALUE] correct to the nearest [UNIT]"
  (this defines bounds ±UNIT/2)
- Part (a): "Find the least/greatest possible [property]" = value ± (unit/2). 1-2 marks.
- Part (b): rotate between two phrasings:
  * "Is it possible that N items total VALUE measured as MEASURED correct to TOLERANCE? Explain."
  * "Someone claims that the total ... can be measured as ... . Do you agree? Explain."
- Part (b) MUST require TWO methods:
  Method 1: N × least (from part a), compare against [target - tol/2, target + tol/2]
  Method 2: (target + tol/2) ÷ N, compare against least from part (a)
- Decision must be NO / disagree (boundary clash), following 2013/2017 pattern
- Realistic item; rotate item type (salt pack → bottle → wire → new item)
- Chain marking: part (b) depends on part (a)
- Max 2-3 calculation steps; no excessive arithmetic$$,

  '100g sea salt pack (2013 Q1.7), 200mL bottle (2017 Q1.9), 5cm metal wire (2007 Q1.2)',

  $${
  "question": "A pack of sea salt is measured as 100g correct to the nearest g.\n(a) Find the least possible weight of one pack.\n(b) Someone claims that the total weight of 32 packs can be measured as 3.1kg correct to the nearest 0.1kg. Do you agree? Explain your answer using TWO methods.",
  "answer": "(a) Least possible weight = 100 - 0.5 = 99.5g.\n(b) No / disagree.\nMethod 1: Minimum total of 32 packs = 99.5 × 32 = 3184g = 3.184kg. Bounds for 3.1kg are [3.05kg, 3.15kg]. Since 3.184kg > 3.15kg, impossible.\nMethod 2: Upper bound for 3.1kg = 3.15kg = 3150g. Per-pack limit = 3150 ÷ 32 = 98.4375g < 99.5g, so impossible.",
  "explanation": "(a) 1 mark for 99.5g. (b) 1 mark for Method 1 or Method 2 shown; 1 mark for correct decision NO/disagree; 1 mark for full reasoning/both methods. Total 4-5 marks."
}$$
);

-- ------------------------------------------------------------
-- 3. real_world_application (Template C)
-- ------------------------------------------------------------
INSERT INTO topic_skills (
  subject, topic, skill_name,
  description, question_pattern, common_traps, example_prompt,
  marks, cognitive, recurrence, template_name,
  generation_rules, forbidden_examples, example_output
) VALUES (
  'math',
  'estimation_and_errors',
  'real_world_application',

  $$Questions that use rounding as a strategy to estimate a total or
check feasibility. Tests understanding of why rounding UP gives an
upper-bound estimate and rounding DOWN gives a lower-bound estimate.$$,

  $$(a) "Estimate the total by rounding UP/DOWN each [item/amount] to the
nearest [unit]." 2-3 marks.
(b) "Will they have enough / Is the constraint satisfied? Use the result
of (a) to explain." 2-3 marks.
Total 5-6 marks. Mixed marking.$$,

  $$1. Confusing the direction: round UP makes estimate HIGHER than actual;
   round DOWN makes estimate LOWER than actual
2. Not connecting part (b) to part (a): students must cite the estimate
   and the rounding direction
3. Using wrong comparison operator (< vs >) when concluding
4. Forgetting "explain" means stating the actual vs estimate relationship$$,

  $$You are a DSE Mathematics examiner. Generate a real-world application question.
Part (a) must specify rounding UP or DOWN. Part (b) must use the result of (a).
Output ONLY valid JSON, no markdown code fence:
{
  "question": "...",
  "answer": "...",
  "explanation": "..."
}$$,

  '5-6',
  'Apply/Analyze',
  'Every 2+ years, last 2010 (OVERDUE for 2024+)',
  'C',

  $$- Part (a): "Estimate the total by rounding UP/DOWN each [item/amount] to the nearest [unit]". 2-3 marks.
- Part (b): decision question with "Use the result of (a) to explain". 2-3 marks.
- Scenario: purchasing items (2-4 items, price × quantity) OR group pooling (3-5 people)
- Part (a) MUST explicitly state rounding direction: round UP or round DOWN
- Decision logic:
  * Round UP → estimate > actual. If estimate < budget → YES enough.
  * Round DOWN → estimate < actual. If estimate > budget/price → YES enough
    (actual is even higher than estimate).
- Budget/constraint should be a realistic round number ($50, $75, $100, $150)
- Make it a close call, not trivially obvious
- Part (b) must require stating actual vs estimate relationship
- Mixed marking: part (a) independent, part (b) chain from (a)$$,

  'Biscuits/chocolate/drinks (2008 Q1.3), Peter/John/Henry group pooling (2010 Q1.5)',

  $${
  "question": "A student buys 4 packs of biscuits at $8.2 each, 3 boxes of chocolate at $16.3 each, and 2 cans of soft drink at $4.8 each.\n(a) Estimate the total cost by rounding UP each unit price to the nearest dollar.\n(b) If the student has $100, will he have enough? Use the result of (a) to explain your answer.",
  "answer": "(a) Biscuits: 9 × 4 = $36; Chocolate: 17 × 3 = $51; Soft drink: 5 × 2 = $10. Estimate = $97.\n(b) Yes. Since each price was rounded UP, the estimate ($97) is higher than the actual cost. Actual cost < $97 < $100, so he has enough.",
  "explanation": "(a) 1 mark for rounding each unit price, 1 mark for subtotals, 1 mark for total $97. (b) 1 mark for identifying actual < estimate due to rounding up, 1 mark for concluding YES with comparison to $100. Total 5-6 marks."
}$$
);

-- ------------------------------------------------------------
-- 4. geometric_error (Template D) -- diagram-based
-- ------------------------------------------------------------
INSERT INTO topic_skills (
  subject, topic, skill_name,
  description, question_pattern, common_traps, example_prompt,
  marks, cognitive, recurrence, template_name,
  generation_rules, forbidden_examples, example_output
) VALUES (
  'math',
  'estimation_and_errors',
  'geometric_error',

  $$Questions that give a rectilinear shape (e.g. a metal sheet with a
cut-out corner) whose dimensions are correct to the nearest unit.
Students find the maximum absolute error, least possible area, and the
range of possible actual area. Requires reading a diagram.$$,

  $$Stem: "In the figure, ABCDEF is a thin rectilinear metal sheet, where
all measurements are correct to the nearest cm."
(a) Write down the maximum absolute error of the measurements.
(b) Find the least possible area of the metal sheet.
(c) The actual area is x cm^2. Find the range of values of x.
Total 4-5 marks. Chain marking.$$,

  $$1. Using nominal dimensions instead of min/max bounds for area
2. Forgetting to subtract the cut-out with adjusted bounds
3. Confusing max absolute error (unit/2) with the unit itself
4. Writing range with wrong inequality (should be min <= x < max)
5. Miscounting which dimensions are outer vs inner$$,

  $$You are a DSE Mathematics examiner. Generate a geometric error question
with a rectilinear metal sheet diagram. Output ONLY valid JSON, no markdown fence:
{
  "question": "...",
  "answer": "...",
  "explanation": "...",
  "diagram": { ...structured diagram spec... }
}$$,

  '4-5',
  'Analyze/Evaluate',
  'Occasional (HKCEE 2006 Q1.11 type); diagram-based',
  'D',

  $$- Shape: rectilinear polygon (rectangle with one corner cut out), like HKCEE 2006 Q1.11
- All measurements "correct to the nearest cm"
- Choose NEW dimensions (do NOT reuse 18, 12, 2, 15 from 2006)
- (a) Write down the maximum absolute error (unit/2)
- (b) Find least possible area: use min bounds for outer dims, max bounds for cut-out
- (c) Range: min <= x < max (strict upper bound)
- MUST output a "diagram" object matching the schema:
  type="rectilinear_polygon", unit="cm",
  vertices (clockwise, 6 points for L-shape), labels (dimension text), right_angles (corner coords)
- Coordinates should be consistent with the stated dimensions
- Avoid reusing past paper dimensions$$,

  'HKCEE 2006 Q1.11: sheet 18cm × 12cm with 2cm × 15cm cutout',

  $${
  "question": "In the figure, ABCDEF is a thin rectilinear metal sheet, where all measurements are correct to the nearest cm.\n(a) Write down the maximum absolute error of the measurements.\n(b) Find the least possible area of the metal sheet.\n(c) The actual area of the metal sheet is x cm^2. Find the range of values of x.",
  "answer": "(a) 0.5 cm\n(b) Least possible area: outer 16.5 × 11.5? ... (compute with min bounds)",
  "explanation": "(a) 1 mark for 0.5 cm. (b) ... (c) min <= x < max. Total 4-5 marks.",
  "diagram": {
    "type": "rectilinear_polygon",
    "unit": "cm",
    "vertices": [
      { "x": 0, "y": 0 }, { "x": 18, "y": 0 }, { "x": 18, "y": 12 },
      { "x": 16, "y": 12 }, { "x": 16, "y": 10 }, { "x": 0, "y": 10 }
    ],
    "labels": [
      { "x": 9, "y": -1, "text": "18 cm" }, { "x": 19, "y": 6, "text": "12 cm" },
      { "x": 7.5, "y": 11, "text": "15 cm" }, { "x": 17, "y": 11, "text": "2 cm" }
    ],
    "right_angles": [
      { "x": 0, "y": 0 }, { "x": 18, "y": 0 }, { "x": 18, "y": 12 },
      { "x": 16, "y": 10 }, { "x": 0, "y": 10 }
    ]
  }
}$$
);