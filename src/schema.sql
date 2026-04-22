-- WildSnap Database Schema
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Core user table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100),
    password_hash VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    total_xp INTEGER DEFAULT 0,
    rank VARCHAR(20) DEFAULT 'naturalist',
    streak_days INTEGER DEFAULT 0,
    streak_last_date DATE,
    is_pro BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Species catalog (pre-seeded from IUCN)
CREATE TABLE IF NOT EXISTS species (
    id SERIAL PRIMARY KEY,
    common_name VARCHAR(200) NOT NULL,
    scientific_name VARCHAR(200),
    iucn_status VARCHAR(20),
    rarity_tier VARCHAR(20) NOT NULL,
    base_points INTEGER NOT NULL,
    taxonomy_class VARCHAR(50),
    image_url TEXT
);
CREATE INDEX IF NOT EXISTS idx_species_rarity ON species(rarity_tier);
CREATE INDEX IF NOT EXISTS idx_species_name ON species(common_name);

-- Every photo submission
CREATE TABLE IF NOT EXISTS snaps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) NOT NULL,
    species_id INTEGER REFERENCES species(id),
    photo_url TEXT NOT NULL,
    thumbnail_url TEXT,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    gps_accuracy FLOAT,
    exif_timestamp TIMESTAMPTZ,
    photo_quality_score FLOAT,
    base_score INTEGER,
    bonus_location INTEGER DEFAULT 0,
    bonus_time INTEGER DEFAULT 0,
    streak_multiplier FLOAT DEFAULT 1.0,
    total_score INTEGER,
    is_first_in_city BOOLEAN DEFAULT FALSE,
    is_first_in_country BOOLEAN DEFAULT FALSE,
    city VARCHAR(100),
    country VARCHAR(100),
    verification_status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_snaps_user ON snaps(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_snaps_species ON snaps(species_id);

-- Social feed posts
CREATE TABLE IF NOT EXISTS feed_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    snap_id UUID REFERENCES snaps(id) NOT NULL,
    user_id UUID REFERENCES users(id) NOT NULL,
    likes_count INTEGER DEFAULT 0,
    fires_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_feed_user ON feed_posts(user_id, created_at DESC);

-- Comments
CREATE TABLE IF NOT EXISTS comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES feed_posts(id) NOT NULL,
    user_id UUID REFERENCES users(id) NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reactions (like / fire)
CREATE TABLE IF NOT EXISTS reactions (
    post_id UUID REFERENCES feed_posts(id),
    user_id UUID REFERENCES users(id),
    type VARCHAR(10) NOT NULL,
    PRIMARY KEY (post_id, user_id, type)
);

-- Challenges
CREATE TABLE IF NOT EXISTS challenges (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    type VARCHAR(20) NOT NULL,
    target_count INTEGER DEFAULT 1,
    target_filter JSONB,
    reward_xp INTEGER,
    starts_at TIMESTAMPTZ,
    ends_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS user_challenges (
    user_id UUID REFERENCES users(id),
    challenge_id INTEGER REFERENCES challenges(id),
    progress INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (user_id, challenge_id)
);

-- Sightings (denormalized for map)
CREATE TABLE IF NOT EXISTS sightings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    species_id INTEGER REFERENCES species(id),
    snap_id UUID REFERENCES snaps(id),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    city VARCHAR(100),
    region VARCHAR(100),
    country VARCHAR(100),
    spotted_at TIMESTAMPTZ DEFAULT NOW()
);

-- User's species collection (Pokédex)
CREATE TABLE IF NOT EXISTS user_species (
    user_id UUID REFERENCES users(id),
    species_id INTEGER REFERENCES species(id),
    first_snap_id UUID REFERENCES snaps(id),
    best_score INTEGER,
    snap_count INTEGER DEFAULT 1,
    PRIMARY KEY (user_id, species_id)
);

-- Seed some species for testing
INSERT INTO species (common_name, scientific_name, iucn_status, rarity_tier, base_points, taxonomy_class) VALUES
    ('House Sparrow', 'Passer domesticus', 'LC', 'common', 15, 'Aves'),
    ('Rock Pigeon', 'Columba livia', 'LC', 'common', 10, 'Aves'),
    ('Indian Crow', 'Corvus splendens', 'LC', 'common', 10, 'Aves'),
    ('Common Kingfisher', 'Alcedo atthis', 'LC', 'uncommon', 200, 'Aves'),
    ('Indian Peacock', 'Pavo cristatus', 'LC', 'rare', 800, 'Aves'),
    ('Indian Fox', 'Vulpes bengalensis', 'LC', 'uncommon', 250, 'Mammalia'),
    ('Mottled Wood Owl', 'Strix ocellata', 'LC', 'rare', 1000, 'Aves'),
    ('Indian Spotted Eagle', 'Clanga hastata', 'VU', 'epic', 3000, 'Aves'),
    ('Asiatic Lion', 'Panthera leo persica', 'EN', 'legendary', 15000, 'Mammalia'),
    ('Clouded Leopard', 'Neofelis nebulosa', 'VU', 'epic', 4000, 'Mammalia'),
    ('Snow Leopard', 'Panthera uncia', 'VU', 'legendary', 18000, 'Mammalia'),
    ('Amur Leopard', 'Panthera pardus orientalis', 'CR', 'mythic', 50000, 'Mammalia'),
    ('Indian Cobra', 'Naja naja', 'LC', 'rare', 600, 'Reptilia'),
    ('Common Mormon Butterfly', 'Papilio polytes', 'LC', 'uncommon', 150, 'Insecta'),
    ('Spotted Deer', 'Axis axis', 'LC', 'rare', 700, 'Mammalia')
ON CONFLICT DO NOTHING;
