CREATE TABLE IF NOT EXISTS attempts (
  id             BIGSERIAL PRIMARY KEY,
  user_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id    BIGINT REFERENCES generated_questions(id) ON DELETE SET NULL,
  skill_id       BIGINT REFERENCES topic_skills(id) ON DELETE SET NULL,
  student_answer TEXT NOT NULL,
  is_correct     BOOLEAN,
  score_text     TEXT,
  score_ratio    NUMERIC(4,3),
  feedback       TEXT,
  grade_raw      JSONB,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_attempts_user ON attempts (user_id);
CREATE INDEX IF NOT EXISTS idx_attempts_skill ON attempts (skill_id);
CREATE INDEX IF NOT EXISTS idx_attempts_question ON attempts (question_id);