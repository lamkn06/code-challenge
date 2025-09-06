-- Initialize database for Problem 5 CRUD servers
-- This script runs when PostgreSQL container starts

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    age INTEGER CHECK (age >= 0 AND age <= 150),
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin', 'user', 'moderator')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_age ON users(age);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- Insert sample data
INSERT INTO users (id, name, email, age, role, created_at, updated_at) VALUES
    ('550e8400-e29b-41d4-a716-446655440000', 'John Doe', 'john@example.com', 30, 'admin', '2024-01-01T00:00:00Z', '2024-01-01T00:00:00Z'),
    ('550e8400-e29b-41d4-a716-446655440001', 'Jane Smith', 'jane@example.com', 25, 'user', '2024-01-02T00:00:00Z', '2024-01-02T00:00:00Z'),
    ('550e8400-e29b-41d4-a716-446655440002', 'Bob Johnson', 'bob@example.com', 35, 'moderator', '2024-01-03T00:00:00Z', '2024-01-03T00:00:00Z')
ON CONFLICT (email) DO NOTHING;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
