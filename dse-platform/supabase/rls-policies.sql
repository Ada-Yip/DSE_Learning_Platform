-- RLS policies for question bank
CREATE POLICY "Allow public read on topic_skills"
  ON topic_skills FOR SELECT USING (true);

CREATE POLICY "Allow public read on past_papers"
  ON past_papers FOR SELECT USING (true);

CREATE POLICY "Allow public read on generated_questions"
  ON generated_questions FOR SELECT USING (true);

CREATE POLICY "Allow public insert on generated_questions"
  ON generated_questions FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can insert their own attempts"
  ON attempts FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read their own attempts"
  ON attempts FOR SELECT USING (auth.uid() = user_id);