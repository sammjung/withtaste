-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Models table
CREATE TABLE IF NOT EXISTS models (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) UNIQUE NOT NULL,
  display_name VARCHAR(255) NOT NULL,
  organization VARCHAR(255) NOT NULL,
  logo_url TEXT,
  description TEXT,
  website_url TEXT,
  category VARCHAR(100) DEFAULT 'general',
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Battles table
CREATE TABLE IF NOT EXISTS battles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prompt TEXT NOT NULL,
  website_a_url TEXT NOT NULL,
  website_b_url TEXT NOT NULL,
  website_c_url TEXT,
  website_d_url TEXT,
  category VARCHAR(100) DEFAULT 'general',
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Battle Models junction table
CREATE TABLE IF NOT EXISTS battle_models (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  battle_id UUID NOT NULL REFERENCES battles(id) ON DELETE CASCADE,
  model_id UUID NOT NULL REFERENCES models(id) ON DELETE CASCADE,
  url_index VARCHAR(1) NOT NULL CHECK (url_index IN ('A', 'B', 'C', 'D')),
  UNIQUE(battle_id, url_index)
);

-- Votes table
CREATE TABLE IF NOT EXISTS votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  battle_id UUID NOT NULL REFERENCES battles(id) ON DELETE CASCADE,
  winner_model_id UUID NOT NULL REFERENCES models(id) ON DELETE CASCADE,
  loser_model_id UUID NOT NULL REFERENCES models(id) ON DELETE CASCADE,
  ip_hash TEXT,
  user_agent TEXT,
  session_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ELO Ratings table
CREATE TABLE IF NOT EXISTS elo_ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  model_id UUID NOT NULL UNIQUE REFERENCES models(id) ON DELETE CASCADE,
  rating FLOAT DEFAULT 1200,
  games_played INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  win_rate FLOAT DEFAULT 0,
  uncertainty FLOAT DEFAULT 350,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Users table (for admin access)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  role VARCHAR(50) DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_battles_active ON battles(active);
CREATE INDEX idx_models_active ON models(active);
CREATE INDEX idx_votes_battle_id ON votes(battle_id);
CREATE INDEX idx_votes_winner_model_id ON votes(winner_model_id);
CREATE INDEX idx_votes_loser_model_id ON votes(loser_model_id);
CREATE INDEX idx_votes_created_at ON votes(created_at DESC);
CREATE INDEX idx_elo_ratings_rating ON elo_ratings(rating DESC);
CREATE INDEX idx_elo_ratings_model_id ON elo_ratings(model_id);
CREATE INDEX idx_battle_models_battle_id ON battle_models(battle_id);
CREATE INDEX idx_battle_models_model_id ON battle_models(model_id);

-- Update triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_models_updated_at BEFORE UPDATE ON models
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_battles_updated_at BEFORE UPDATE ON battles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_elo_ratings_updated_at BEFORE UPDATE ON elo_ratings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS)
ALTER TABLE models ENABLE ROW LEVEL SECURITY;
ALTER TABLE battles ENABLE ROW LEVEL SECURITY;
ALTER TABLE battle_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE elo_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Public read access for models, battles, votes, and ratings
CREATE POLICY "Public read access for models" ON models FOR SELECT USING (true);
CREATE POLICY "Public read access for battles" ON battles FOR SELECT USING (active = true);
CREATE POLICY "Public read access for battle_models" ON battle_models FOR SELECT USING (true);
CREATE POLICY "Public read access for votes" ON votes FOR SELECT USING (true);
CREATE POLICY "Public read access for elo_ratings" ON elo_ratings FOR SELECT USING (true);

-- Public can insert votes
CREATE POLICY "Public can insert votes" ON votes FOR INSERT WITH CHECK (true);

-- Only service role can modify other tables
CREATE POLICY "Service role full access to models" ON models FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full access to battles" ON battles FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full access to battle_models" ON battle_models FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full access to elo_ratings" ON elo_ratings FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full access to users" ON users FOR ALL USING (auth.role() = 'service_role');