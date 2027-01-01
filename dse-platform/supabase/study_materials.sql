CREATE TABLE IF NOT EXISTS study_materials (
  id          BIGSERIAL PRIMARY KEY,
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_id    BIGINT NOT NULL REFERENCES topic_skills(id) ON DELETE CASCADE,
  html        TEXT NOT NULL,
  model_used  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_study_materials_user_skill
  ON study_materials (user_id, skill_id);