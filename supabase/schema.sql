-- ============================================================
-- Task Management Dashboard — Supabase Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- Create the tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  title       text        NOT NULL,
  description text,
  status      text        NOT NULL DEFAULT 'todo'
                          CHECK (status IN ('todo', 'in_progress', 'completed')),
  due_date    date,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- Function: auto-update updated_at on any row change
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: fires before every UPDATE on tasks
DROP TRIGGER IF EXISTS tasks_updated_at_trigger ON tasks;
CREATE TRIGGER tasks_updated_at_trigger
  BEFORE UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Index for common query patterns
CREATE INDEX IF NOT EXISTS tasks_status_idx     ON tasks (status);
CREATE INDEX IF NOT EXISTS tasks_due_date_idx   ON tasks (due_date);
CREATE INDEX IF NOT EXISTS tasks_created_at_idx ON tasks (created_at DESC);

-- Optional: seed with sample data to verify setup
-- INSERT INTO tasks (title, description, status, due_date) VALUES
--   ('Review resume of Alice Chen', 'Strong background in distributed systems', 'todo', now() + interval '3 days'),
--   ('Schedule interview — Bob Kumar', 'Backend engineer, 5 YOE', 'in_progress', now() + interval '1 day'),
--   ('Send offer letter — Carol White', 'Accepted verbally, awaiting paperwork', 'completed', now() - interval '2 days');
