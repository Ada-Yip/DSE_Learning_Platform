-- RLS policies for question bank
CREATE POLICY "Users can read on topic_skills"
  ON topic_skills FOR SELECT USING (true);

CREATE POLICY "Users can read on past_papers"
  ON past_papers FOR SELECT USING (true);

CREATE POLICY "Users can read on generated_questions"
  ON generated_questions FOR SELECT USING (true);

CREATE POLICY "Users can insert on generated_questions"
  ON generated_questions FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can insert their own attempts"
  ON attempts FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read their own attempts"
  ON attempts FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can read their own study materials"
  ON study_materials FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can read on study_materials"
  ON study_materials FOR SELECT USING (true);

CREATE POLICY "Users can insert on study_materials"
  ON study_materials FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can delete on study_materials"
  ON study_materials FOR DELETE USING (true);

CREATE POLICY "Users can read their own notebook"
  ON notebooks FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own notebook"
  ON notebooks FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own notebook"
  ON notebooks FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notebook"
  ON notebooks FOR DELETE USING (auth.uid() = user_id);