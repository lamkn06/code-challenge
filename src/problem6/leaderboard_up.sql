-- Enable UUID generator (PG 13+ has pgcrypto; use gen_random_uuid())
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- USER SCORES (current aggregate)
CREATE TABLE IF NOT EXISTS user_scores (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  score BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- For DB fallback or analytics
CREATE INDEX IF NOT EXISTS idx_user_scores_score_desc ON user_scores (score DESC);

-- SCORE EVENTS (append-only log; also idempotency key)
CREATE TABLE IF NOT EXISTS score_events (
  id UUID PRIMARY KEY,                       -- action/event id (idempotency)
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source TEXT NOT NULL,                      -- e.g. game, quest, referral
  delta INTEGER NOT NULL,                    -- server-computed
  metadata JSONB,                            -- diagnostic details
  signature TEXT NOT NULL,                   -- raw signature (audit)
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_score_events_user_created_desc
  ON score_events (user_id, created_at DESC);

-- Helpful trigger to bump updated_at on score change
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END; $$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_user_scores_updated_at ON user_scores;
CREATE TRIGGER trg_user_scores_updated_at
BEFORE UPDATE ON user_scores
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Optional: transactional helper for idempotent apply
-- Use from application OR call this function to guarantee atomicity.
CREATE OR REPLACE FUNCTION apply_score_event(
  p_action_id UUID,
  p_user_id   UUID,
  p_source    TEXT,
  p_delta     INTEGER,
  p_signature TEXT,
  p_metadata  JSONB DEFAULT '{}'::jsonb
)
RETURNS TABLE (user_id UUID, new_score BIGINT) AS $$
DECLARE
  existing_score BIGINT;
BEGIN
  -- Idempotency: if event already exists, return current aggregate
  IF EXISTS (SELECT 1 FROM score_events WHERE id = p_action_id) THEN
    RETURN QUERY
      SELECT us.user_id, us.score FROM user_scores us WHERE us.user_id = p_user_id;
  END IF;

  -- Insert event row
  INSERT INTO score_events (id, user_id, source, delta, metadata, signature)
  VALUES (p_action_id, p_user_id, p_source, p_delta, p_metadata, p_signature);

  -- Upsert aggregate score
  INSERT INTO user_scores (user_id, score)
  VALUES (p_user_id, GREATEST(0, p_delta)) -- new user
  ON CONFLICT (user_id)
  DO UPDATE SET score = user_scores.score + EXCLUDED.score
  RETURNING user_id, score INTO user_id, existing_score;

  -- No negatives (safety clamp)
  UPDATE user_scores SET score = GREATEST(0, score)
  WHERE user_id = p_user_id
  RETURNING score INTO existing_score;

  RETURN QUERY SELECT p_user_id, existing_score;
END; $$ LANGUAGE plpgsql;
