INSERT INTO topic_skills (
  subject, topic, skill_name,
  description, question_pattern, common_traps, example_prompt,
  marks, cognitive, recurrence, template_name,
  generation_rules, forbidden_examples, example_output
) VALUES (
  'math',
  'functions_and_graphs',
  'function_algebra',

  $$Questions on algebraic manipulation of functions and rational
expressions: factorize quadratics, simplify sums/differences of rational
functions with linear denominators, evaluate f(x) at a value, and prove a
relation between parameters.$$,

  $$Short parts: "Simplify a/(px+q) +/- b/(rx+s)", "Factorize ...",
"Let f(x) = ...; find f(c)". Multi-part: "Prove that ...; write down a,b",
then "Hence find f(x) - g(x) and roots of f(x) = g(x)". 1-6 marks.$$,

  $$1. Not combining over a common denominator before simplifying
2. Cancelling terms that are not factors (e.g. cancelling x when adding)
3. Sign errors when subtracting the second fraction
4. Forgetting to state both parameters a and b
5. Mishandling quadratic formula / discriminant when finding exact roots$$,

  $$You are a DSE Mathematics examiner. Generate a function algebra question
(factorize / simplify rational expression / evaluate f(x) / prove a relation).
Output ONLY valid JSON, no markdown code fence:
{
  "question": "...",
  "answer": "...",
  "explanation": "..."
}$$,

  '1-6',
  'Remember/Understand to Apply',
  'Every ~3 years (1992, 1993, 2006, 2016, 2019 in sample)',
  'A',

  $$- Choose ONE of these forms:
  (A1) Simplify a/(px+q) + b/(rx+s) or a/(px+q) - b/(rx+s); linear denominators,
       result simplifies (numerator may cancel a common factor)
  (A2) Factorize two quadratics; then simplify 1/(first) + 1/(second)
  (A3) Let f(x) = (x^2 + a)/(x - b); find f(c) for integer c
  (A4) Let f(x) = (x-a)(x-b)(x+c) - d with positive integers a < b and f(1) = e;
       prove (a-1)(b-1) = k; write down a and b; then use to find f(x) - g(x) and roots
- Keep arithmetic clean; rational simplification should fully cancel
- "Prove/Show" parts must reach the given form exactly
- Avoid exact past paper expressions listed in forbidden_examples
- Marking: point for direct answers; chain for prove -> apply$$,

  'x^2-2x, x^2-6x+8, 2/(4x-5)+3/(1-6x), 3/(7x-6)-2/(5x-4), f(x)=(x^2+1)/(x-1) with f(3), (a-1)(b-1)=2, a=2,b=3, 2x^2+3x-4=0',

  $${
  "question": "Let f(x) = (x^2 + 4)/(x - 2).\n(a) Find f(5).\n(b) Simplify 3/(2x - 1) - 4/(x + 3).",
  "answer": "(a) f(5) = (25 + 4)/(5 - 2) = 29/3.\n(b) 3/(2x - 1) - 4/(x + 3) = [3(x + 3) - 4(2x - 1)] / [(2x - 1)(x + 3)] = (3x + 9 - 8x + 4) / [(2x - 1)(x + 3)] = (13 - 5x) / [(2x - 1)(x + 3)].",
  "explanation": "(a) 1 mark for correct substitution and value 29/3. (b) 1 mark for common denominator numerator, 1 mark for simplified numerator (13 - 5x)."
}$$
);


INSERT INTO topic_skills (
  subject, topic, skill_name,
  description, question_pattern, common_traps, example_prompt,
  marks, cognitive, recurrence, template_name,
  generation_rules, forbidden_examples, example_output
) VALUES (
  'math',
  'functions_and_graphs',
  'quadratic_graph_basic',

  $$Questions on the basic features of a quadratic graph y = ax^2 + bx + c:
y-intercept, x-intercepts (roots), sum and product of roots, finding an
unknown parameter from a point on the graph, and discriminant conditions.$$,

  $$"The graph of y = x^2 + bx + c cuts the x-axis at A(a,0), B(b,0) and the
y-axis at C(0,c). Find a, b, c." OR "passes through (x0,y0); find b and the
x-intercepts" OR "f(x) = x^2 + bx + c; if f(x) = k has two distinct real roots,
find the range of k." 3-6 marks. Chain marking.$$,

  $$1. Mixing up the sign of the y-intercept c
2. Forgetting that sum of roots = -b/a, product = c/a
3. Wrong discriminant sign (Delta > 0 for two distinct real roots, = 0 for equal)
4. Not factoring correctly or losing a root
5. Reading the wrong point when a point is given$$,

  $$You are a DSE Mathematics examiner. Generate a basic quadratic graph question
(intercepts / sum and product of roots / pass-through point / discriminant).
Output ONLY valid JSON, no markdown code fence:
{
  "question": "...",
  "answer": "...",
  "explanation": "...",
  "diagram_required": true,
  "diagram": { ...parabola_basic spec... }
}$$,

  '3-6',
  'Apply',
  'Nearly every year (1994, 1999, 2004, 2008 in sample)',
  'B',

  $$- Choose ONE form:
  (B1) y = x^2 + bx + c cuts x-axis at A(a,0), B(b,0) and y-axis at C(0,c);
       find a, b, c (c from x=0; roots from factorizing)
  (B2) C1: y = x^2 + px + q; use Vieta for OA+OB and OA*OB; midpoints M,N;
       find OM+ON and OM*ON; another curve through M,N; find its parameters
  (B3) f(x) = x^2 + bx + c passes through (x0,y0): find b and x-intercepts;
       then discriminant condition for f(x) = k (two distinct real roots);
       optionally a tangent line touching at one point
  (B4) y = ax^2 + bx + c, x >= 0; P(a,b) on graph; rectangle OAPB;
       area in terms of a; square condition; show cubic for a given area
- Prefer clean integer roots / integer coefficients
- If a diagram helps, set diagram_required true and give parabola_basic spec
- Avoid exact past paper equations/points in forbidden_examples$$,

  'x^2-10x+k, x^2-x-6 (a=-2,b=3,c=-6), y=-x^2+10x-25 (a=5,b=-25), (4,9) with b=2, x^2+2x-15, k > -16, y=2x^2-4x+3, rectangle OAPB, a=1 or 3/2, 4a^3-8a^2+6a-3=0, C(0,6) with alpha*beta=6',

  $${
  "question": "The graph of y = x^2 + bx + c cuts the x-axis at A(-1, 0) and B(4, 0), and the y-axis at C.\n(a) Find b and c.\n(b) Find the coordinates of C.",
  "answer": "(a) Roots are -1 and 4, so (x+1)(x-4) = x^2 - 3x - 4. Hence b = -3, c = -4.\n(b) Set x = 0: y = -4, so C = (0, -4).",
  "explanation": "(a) 1 mark for sum/product or expansion, 1 mark for b=-3 and c=-4. (b) 1 mark for C(0,-4).",
  "diagram_required": true,
  "diagram": {
    "type": "parabola_basic",
    "a": 1, "b": -3, "c": -4,
    "points": [
      { "label": "A", "x": -1, "y": 0 },
      { "label": "B", "x": 4, "y": 0 },
      { "label": "C", "x": 0, "y": -4 }
    ]
  }
}$$
);


INSERT INTO topic_skills (
  subject, topic, skill_name,
  description, question_pattern, common_traps, example_prompt,
  marks, cognitive, recurrence, template_name,
  generation_rules, forbidden_examples, example_output
) VALUES (
  'math',
  'functions_and_graphs',
  'quadratic_graph_geometry',

  $$Questions combining a quadratic graph with geometry: vertex form and
coordinates of the vertex, axis of symmetry, two points at the same y-value,
distance between them, and area of a triangle or quadrilateral built from
graph points.$$,

  $$"In the figure, R is the vertex of y = a(x-h)^2 + k. (a) Write down the axis
of symmetry and R. (b) P(p,y0) and Q(q,y0) are on the graph; find the distance
PQ and the area of quadrilateral PQRS." 5-8 marks. Chain marking.$$,

  $$1. Sign error in vertex (h, k) from y = a(x-h)^2 + k
2. Solving y = y0 and keeping only one x
3. Using wrong height in the area (height measured from axis/vertex wrongly)
4. Splitting the quadrilateral into triangles incorrectly
5. Forgetting that area needs absolute/distance values$$,

  $$You are a DSE Mathematics examiner. Generate a quadratic graph geometry
question (vertex / axis / distance / area). Include a diagram spec.
Output ONLY valid JSON, no markdown code fence:
{
  "question": "...",
  "answer": "...",
  "explanation": "...",
  "diagram_required": true,
  "diagram": { ...parabola_points spec... }
}$$,

  '5-8',
  'Analyze/Evaluate',
  'Every ~3-5 years (2009 vertex/area, 1994 triangle area in sample)',
  'B2',

  $$- Use vertex form y = a(x-h)^2 + k (or derive by completing square from ax^2+bx+c)
- (a) axis of symmetry x = h; vertex R(h, k)
- (b) two points P, Q at the same y = y0 (y0 != k); solve a(x-h)^2 + k = y0 for two x;
      distance PQ = |x2 - x1|
- Area: triangle = 1/2 * base * height; quadrilateral = split into two triangles
- Coordinates and area should be clean (integers or simple decimals)
- Provide diagram spec with parabola_points (a,h,k,points, ticks)
- Avoid exact past paper values listed in forbidden_examples$$,

  'y=-2(x-11)^2+23, R(11,23), P(8,5), Q(14,5), distance 6, area 69, y=x^2+bx+c with C(0,6), alpha-beta = sqrt(b^2-24), area 3*sqrt(b^2-24)',

  $${
  "question": "The graph of y = -(x - 3)^2 + 16 has vertex R.\n(a) Write down the equation of the axis of symmetry and the coordinates of R.\n(b) P and Q are two distinct points on the graph with y = 7. Find the distance PQ and the area of triangle PQR.",
  "answer": "(a) Axis: x = 3; R = (3, 16).\n(b) 7 = -(x-3)^2 + 16 -> (x-3)^2 = 9 -> x = 0 or 6. PQ = 6. Height from R (y=16) to line y=7 is 9. Area = 1/2 * 6 * 9 = 27.",
  "explanation": "(a) 1 mark axis, 1 mark vertex. (b) 1 mark solving for x=0,6; 1 mark distance 6; 2 marks area 27.",
  "diagram_required": true,
  "diagram": {
    "type": "parabola_points",
    "a": -1, "h": 3, "k": 16,
    "points": [
      { "label": "R", "x": 3, "y": 16 },
      { "label": "P", "x": 0, "y": 7 },
      { "label": "Q", "x": 6, "y": 7 }
    ]
  }
}$$
);


INSERT INTO topic_skills (
  subject, topic, skill_name,
  description, question_pattern, common_traps, example_prompt,
  marks, cognitive, recurrence, template_name,
  generation_rules, forbidden_examples, example_output
) VALUES (
  'math',
  'functions_and_graphs',
  'extreme_values',

  $$Questions on completing the square to find the least/greatest value of
a quadratic expression, the range of a reciprocal expression, and
discriminant conditions when a parameter is involved.$$,

  $$"Given x^2 + bx + c = (x + a)^2 + d. (a) Find a and d; write down the least
value. (b) Write down the range of 1/(x^2 + bx + c)." OR "f(x) + k g(x) = 0 has
equal roots; find k." 3-5 marks. Chain marking.$$,

  $$1. Sign error when completing the square
2. Forgetting that the reciprocal is undefined at 0 / wrong range inequality
3. Wrong discriminant setup when k multiplies g(x)
4. Losing the condition k > 0 or k < 0 when stating range
5. Arithmetic mistakes in (b)^2 terms$$,

  $$You are a DSE Mathematics examiner. Generate an extreme values question
(completing the square / range of reciprocal / discriminant with parameter).
Output ONLY valid JSON, no markdown code fence:
{
  "question": "...",
  "answer": "...",
  "explanation": "..."
}$$,

  '3-5',
  'Apply/Analyze',
  'Rare (1996 in sample; overlaps 1991 discriminant)',
  'C',

  $$- (C1) x^2 + bx + c = (x + a)^2 + d; find a and d; least value = d (at x = -a)
- (C2) using C1, if d > 0 give range 0 < 1/(expr) <= 1/d
- (C3) f(x) + k g(x) = 0 has equal roots; expand, set discriminant = 0, solve for k;
       state k1 > k2 if two values
- Keep numbers clean (integer or simple fraction)
- Avoid exact past paper expressions listed in forbidden_examples$$,

  'x^2-6x+11 = (x-3)^2+2, range 0 < 1/(...) <= 1/2, f(x)=x^2+2x-2, g(x)=-2x^2-12x-23, k1=1, k2=-3/10, g(x)=-2(x+3)^2-5',

  $${
  "question": "It is given that x^2 - 8x + 20 = (x - a)^2 + b, where x is real.\n(a) Find a and b, and write down the least value of x^2 - 8x + 20.\n(b) Write down the range of possible values of 1/(x^2 - 8x + 20).",
  "answer": "(a) x^2 - 8x + 20 = (x - 4)^2 + 4, so a = 4, b = 4. Least value = 4 (at x = 4).\n(b) 0 < 1/(x^2 - 8x + 20) <= 1/4.",
  "explanation": "(a) 1 mark a=4, 1 mark b=4, 1 mark least value 4. (b) 1 mark for 0 < ... <= 1/4."
}$$
);


INSERT INTO topic_skills (
  subject, topic, skill_name,
  description, question_pattern, common_traps, example_prompt,
  marks, cognitive, recurrence, template_name,
  generation_rules, forbidden_examples, example_output
) VALUES (
  'math',
  'functions_and_graphs',
  'graphical_solving',

  $$Questions where a quadratic model is derived from a simple geometric
context (e.g. wire bent into a rectangle), then values are read from a given
graph or found using the vertex/maximum.$$,

  $$"A piece of wire L cm long is bent into a rectangle of side x cm and area y
cm^2. (a) Show that y = ... (b) Using the graph: (i) find y when x = ...;
(ii) find x when y = ...; (iii) find the maximum area." 5-6 marks.$$,

  $$1. Wrong perimeter/area relation when deriving the model
2. Reading graph inaccurately (marking allows small tolerance)
3. Missing one of the two x-values for a given y
4. Confusing maximum area with maximum x
5. Wrong vertex x (should be half of sum of roots / -b/(2a))$$,

  $$You are a DSE Mathematics examiner. Generate a graphical solving question
(derive quadratic from context, then read/find values).
Output ONLY valid JSON, no markdown code fence:
{
  "question": "...",
  "answer": "...",
  "explanation": "..."
}$$,

  '5-6',
  'Apply',
  'Rare (1981 in sample)',
  'D',

  $$- Context: wire of perimeter P bent into rectangle (side x, other side P/2 - x);
  area y = x(P/2 - x)
- (a) derive y = ax^2 + bx (show it)
- (b) three independent readings/findings:
  (i) y at a given x (accept small tolerance)
  (ii) x at a given y (two values)
  (iii) maximum area at vertex x = P/4
- Vertex/readings should be clean (integers or simple decimals)
- Avoid exact past paper values listed in forbidden_examples$$,

  '20 cm wire, y = 10x - x^2, x = 3.4, y = 12 at x ~ 1.4 and 8.6, maximum 25 at x = 5',

  $${
  "question": "A piece of wire 24 cm long is bent into a rectangle of width x cm and area y cm^2.\n(a) Show that y = 12x - x^2.\n(b) Using the graph of y = 12x - x^2:\n(i) find y when x = 2.5;\n(ii) find the values of x when y = 20;\n(iii) find the maximum area of the rectangle.",
  "answer": "(a) Other side = 12 - x, so y = x(12 - x) = 12x - x^2.\n(b)(i) y = 12(2.5) - 2.5^2 = 30 - 6.25 = 23.75.\n(ii) 12x - x^2 = 20 -> x^2 - 12x + 20 = 0 -> (x - 2)(x - 10) = 0 -> x = 2 or 10.\n(iii) Vertex at x = 6, y = 36; maximum area = 36 cm^2.",
  "explanation": "(a) 1-2 marks for correct relation. (b)(i) 1 mark; (ii) 2 marks (both values); (iii) 2 marks (x=6, max 36)."
}$$
);


INSERT INTO topic_skills (
  subject, topic, skill_name,
  description, question_pattern, common_traps, example_prompt,
  marks, cognitive, recurrence, template_name,
  generation_rules, forbidden_examples, example_output
) VALUES (
  'math',
  'functions_and_graphs',
  'graph_transformation',

  $$Questions on transformations of quadratic graphs: completing the square
for the vertex, vertical translation so the graph touches the x-axis, and
reflection across the y-axis (x replaced by -x); describing geometric meaning.$$,

  $$"Let f(x) = ax^2 + bx + c. (a) Complete the square; find the vertex.
(b) y = g(x) is a vertical translation of y = f(x) that touches the x-axis;
find g(x). (c) Under a transformation f(x) becomes ax^2 - bx + c; describe the
geometric meaning." 5-7 marks. Chain marking.$$,

  $$1. Sign error in vertex from completing the square
2. Translating by wrong amount to touch x-axis (should move by |k|)
3. Thinking f(-x) is a vertical shift instead of reflection across y-axis
4. Description missing direction or axis
5. Arithmetic with fractions when a is not 1$$,

  $$You are a DSE Mathematics examiner. Generate a graph transformation question
(complete square / vertical translation / reflection / describe meaning).
Output ONLY valid JSON, no markdown code fence:
{
  "question": "...",
  "answer": "...",
  "explanation": "..."
}$$,

  '5-7',
  'Analyze/Evaluate',
  'Rare/recent (2016 in sample)',
  'E',

  $$- (a) complete square to y = a(x-h)^2 + k; give vertex (h,k)
- (b) vertical translation to touch x-axis: shift by |k| in the needed direction;
      state g(x) = a(x-h)^2 (vertex on x-axis)
- (c) if x is replaced by -x (coefficient of x changes sign), the geometric meaning is
      reflection across the y-axis
- Description must state transformation type and direction/axis
- Keep fractions/vertex simple
- Avoid exact past paper expressions listed in forbidden_examples$$,

  'f(x) = -1/3 x^2 + 12x - 121, vertex (18,-13), g(x) = f(x) + 13 = -1/3(x-18)^2, reflection across y-axis',

  $${
  "question": "Let f(x) = -2x^2 + 12x - 11.\n(a) Complete the square to find the coordinates of the vertex of y = f(x).\n(b) The graph of y = g(x) is obtained by translating the graph of y = f(x) vertically so that it touches the x-axis. Find g(x).\n(c) Under a transformation, f(x) becomes -2x^2 - 12x - 11. Describe the geometric meaning of the transformation.",
  "answer": "(a) f(x) = -2(x^2 - 6x) - 11 = -2[(x - 3)^2 - 9] - 11 = -2(x - 3)^2 + 7. Vertex = (3, 7).\n(b) To touch the x-axis, shift down by 7: g(x) = f(x) - 7 = -2(x - 3)^2.\n(c) Replacing x by -x gives -2x^2 - 12x - 11; the geometric meaning is a reflection across the y-axis.",
  "explanation": "(a) 2 marks vertex (3,7). (b) 2 marks g(x) = -2(x-3)^2. (c) 1-2 marks for reflection across y-axis."
}$$
);