DROP FUNCTION IF EXISTS apply_score_event(UUID, UUID, TEXT, INTEGER, TEXT, JSONB);
DROP TRIGGER IF EXISTS trg_user_scores_updated_at ON user_scores;
DROP FUNCTION IF EXISTS set_updated_at();
DROP TABLE IF EXISTS score_events;
DROP INDEX IF EXISTS idx_user_scores_score_desc;
DROP TABLE IF EXISTS user_scores;
DROP TABLE IF EXISTS users;
