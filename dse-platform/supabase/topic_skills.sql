CREATE TABLE topic_skills (
  id                BIGSERIAL PRIMARY KEY,
  subject           TEXT NOT NULL DEFAULT 'math',
  topic             TEXT NOT NULL,
  skill_name        TEXT NOT NULL,
  description       TEXT NOT NULL,
  question_pattern  TEXT,
  common_traps      TEXT,
  example_prompt    TEXT,
  marks             TEXT,
  cognitive         TEXT,
  recurrence        TEXT,
  template_name     TEXT,
  generation_rules  TEXT,
  forbidden_examples TEXT,
  example_output    TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE (subject, topic, skill_name)
);