-- Schema for optional future persistence

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    total_score INT DEFAULT 0,
    games_played INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS matches (
    id UUID PRIMARY KEY,
    room_id VARCHAR(10) NOT NULL,
    total_rounds INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS match_players (
    match_id UUID REFERENCES matches(id),
    user_id UUID REFERENCES users(id),
    score_earned INT DEFAULT 0,
    is_imposter BOOLEAN DEFAULT FALSE,
    PRIMARY KEY(match_id, user_id)
);
