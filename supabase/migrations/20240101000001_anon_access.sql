-- Allow anon access for development (single-user personal app, no auth yet)
CREATE POLICY "anon full access" ON projects          FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon full access" ON modules           FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon full access" ON submodules        FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon full access" ON requesters        FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon full access" ON tasks             FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon full access" ON task_requesters   FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon full access" ON task_translations FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon full access" ON daily_messages    FOR ALL TO anon USING (true) WITH CHECK (true);
