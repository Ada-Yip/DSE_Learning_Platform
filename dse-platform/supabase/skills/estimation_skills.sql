-- 1. basic_rounding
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
figures. Tests understanding of place value and rounding rules.$$,

  $$Part (a): Round to nearest [unit]
Part (b): Round to [N] decimal places
Part (c): Round to [N] significant figures
Total: 3-4 marks. Point marking (independent parts).$$,

  $$1. Confusing decimal places with significant figures
2. Forgetting that round up / round down / round off are different
3. Not mixing directions correctly when question asks for "round up"
4. For leading zeros: 0.0567 to 2 s.f. is 0.057, not 0.05
5. Using exact past paper numbers instead of generating new ones$$,

  $$You are a DSE Mathematics examiner. Generate a basic rounding question.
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
- Pick a NEW number with 3-5 significant figures; mix integer and decimal parts
- Part (a): nearest unit / ten / hundred / thousand
- Part (b): 1-3 decimal places
- Part (c): 1-3 significant figures
- MUST mix rounding directions: at least one UP, one DOWN, one OFF
  * UP = round towards a larger value (e.g., 123.45 → 200 at 1 s.f.)
  * DOWN = round towards a smaller value (e.g., 123.45 → 100 at 1 s.f.)
  * OFF = standard rounding (round half up), e.g., 123.45 → 123 nearest integer
- Part (a) simpler than (b); no excessive arithmetic (max 2-3 steps)
- Avoid exact past paper numbers listed in forbidden_examples$$,

  '405.504 (2009), 8091.1908 (2011), 123.45 (2014), 265.473 (2018), 534.7698',

  $${
  "question": "Round the number 4327.6 as follows:\n(a) to the nearest ten\n(b) to 2 decimal places\n(c) to 1 significant figure",
  "answer": "4330, 4327.60, 4000",
  "explanation": "(a) 4327.6 to nearest ten is 4330 (UP). (b) 4327.6 to 2 d.p. is 4327.60 (OFF). (c) 4327.6 to 1 s.f. is 4000 (DOWN)."
}$$
);


-- 2. error_analysis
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

  $$Part (a): "Find the least/greatest possible [property] of [item]"
Part (b): "Is it possible that [N items total VALUE] measured as
[MEASURED] correct to [TOLERANCE]? Explain."
Total: 4-5 marks. Chain marking (b depends on a).$$,

  $$1. Forgetting to divide the precision by 2 (answer X instead of X/2)
2. For N items, applying error once instead of scaling by N
3. Not showing both methods of verification
4. Confusing < and <= at boundaries
5. Not reading "correct to the nearest 0.1 kg" as ±0.05 kg
6. Making the decision trivial instead of a boundary clash$$,

  $$You are a DSE Mathematics examiner. Generate an error analysis question.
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

  $$- Part (a): "Find least/greatest possible [property]" = item ± (unit/2). 1-2 marks.
- Part (b): "Is it possible that N items total VALUE measured as MEASURED correct to TOLERANCE? Explain." 2-3 marks.
- Measurement must state "correct to the nearest X" (defines ±X/2)
- Part (b) MUST require TWO methods:
  Method 1: N × least (from part a), compare against [target - tol/2, target + tol/2]
  Method 2: (target + tol/2) ÷ N, compare against least from part (a)
- Decision must be NO (boundary clash), following 2013/2017 pattern
- Realistic item; rotate item type (salt pack → bottle → wire → new item)
- Chain marking: part (b) depends on part (a)
- Max 2-3 calculation steps; no excessive arithmetic$$,

  '100g sea salt pack (2013 Q1.7), 200mL bottle (2017 Q1.9), 5cm metal wire (2007)',

  $${
  "question": "A pack of sea salt is measured as 100g correct to the nearest g.\n(a) Find the least possible weight of one pack.\n(b) Is it possible that 32 packs have a total weight measured as 3.1kg correct to 0.1kg? Explain your answer using TWO methods.",
  "answer": "(a) Least possible weight = 100 - 0.5 = 99.5g.\n(b) No.\nMethod 1: Minimum total of 32 packs = 99.5 × 32 = 3184g = 3.184kg. Measurement bounds for 3.1kg are [3.05kg, 3.15kg]. Since 3.184kg > 3.15kg, it is impossible.\nMethod 2: Upper bound for 3.1kg = 3.15kg = 3150g. Per-pack limit = 3150 ÷ 32 = 98.4375g < 99.5g, so impossible.",
  "explanation": "(a) 1 mark for 99.5g. (b) 1 mark for Method 1 or Method 2 shown; 1 mark for correct decision NO; 1 mark for full reasoning/both methods. Total 4-5 marks."
}$$
);


-- 3. real_world_application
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

  $$Part (a): "Estimate total by rounding [UP/DOWN] each [item/amount]
to nearest [unit]"
Part (b): "Will they have enough / Is constraint satisfied? Use result
from (a) to explain."
Total: 5-6 marks. Mixed marking.$$,

  $$1. Confusing the direction: round UP makes estimate HIGHER than actual;
   round DOWN makes estimate LOWER than actual
2. Not connecting part (b) to part (a): students must cite the estimate
   and the rounding direction
3. Using wrong comparison operator (< vs >) when concluding
4. Forgetting "explain" means stating the actual vs estimate relationship$$,

  $$You are a DSE Mathematics examiner. Generate a real-world application question.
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

  $$- Part (a): "Estimate total by rounding [UP/DOWN] each [item/amount] to nearest [unit]". 2-3 marks.
- Part (b): decision question with "Explain your answer". 2-3 marks; must reference part (a) estimate.
- Scenario: purchasing items (2-4 items, price × quantity) OR group pooling (3-5 people)
- Specify rounding direction explicitly (UP or DOWN)
- Decision logic:
  * Round UP → estimate > actual (conservative upper bound). If estimate < budget → YES safe.
  * Round DOWN → estimate < actual (liberal lower bound). If estimate > budget → NO not enough.
- Budget/constraint should be a realistic round number ($50, $75, $100, $150)
- Make it a close call, not trivially obvious
- Part (b) must require stating actual vs estimate relationship
- Mixed marking: part (a) independent, part (b) chain from (a)$$,

  'Biscuits/chocolate/drinks (2010 Q1.3 type), Peter/John/Henry group pooling (2010 Q1.5 type)',

  $${
  "question": "A student buys 4 packs of biscuits at $8.2 each, 3 boxes of chocolate at $16.3 each, and 2 cans of soft drink at $4.8 each.\n(a) Estimate the total cost by rounding UP each unit price to the nearest dollar.\n(b) If the student has $100, will he have enough? Explain using your estimate from (a).",
  "answer": "(a) Biscuits: 9 × 4 = $36; Chocolate: 17 × 3 = $51; Soft drink: 5 × 2 = $10. Estimate = $97.\n(b) Yes. Since each price was rounded UP, the estimate ($97) is higher than the actual cost. Actual cost < $97 < $100, so he has enough.",
  "explanation": "(a) 1 mark for rounding each unit price, 1 mark for subtotals, 1 mark for total $97. (b) 1 mark for identifying actual < estimate due to rounding up, 1 mark for concluding YES with comparison to $100. Total 5-6 marks."
}$$
);