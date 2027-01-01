CREATE TABLE IF NOT EXISTS notebooks (
  id         BIGSERIAL PRIMARY KEY,
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type  TEXT NOT NULL CHECK (item_type IN ('question', 'material')),
  item_id    BIGINT NOT NULL,          -- generated_questions.id 或 study_materials.id
  skill_id   BIGINT REFERENCES topic_skills(id) ON DELETE SET NULL,
  title      TEXT,
  preview    TEXT,
  edited_html TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, item_type, item_id)
);

CREATE INDEX IF NOT EXISTS idx_notebooks_user_skill ON notebooks (user_id, skill_id);