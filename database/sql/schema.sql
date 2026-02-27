-- SQL Schema for the Multi-Language Full Stack Application

-- Create users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create a table for tracking API requests
CREATE TABLE api_requests (
    id SERIAL PRIMARY KEY,
    endpoint VARCHAR(255) NOT NULL,
    method VARCHAR(10) NOT NULL,
    response_status INTEGER,
    request_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processing_time_ms INTEGER
);

-- Create a table for storing language statistics
CREATE TABLE language_stats (
    id SERIAL PRIMARY KEY,
    language_name VARCHAR(50) NOT NULL,
    backend_framework VARCHAR(100),
    request_count INTEGER DEFAULT 0,
    last_used TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO users (name, email) VALUES
    ('Alice Johnson', 'alice@example.com'),
    ('Bob Smith', 'bob@example.com'),
    ('Carol Davis', 'carol@example.com');

-- Insert language stats
INSERT INTO language_stats (language_name, backend_framework) VALUES
    ('Python', 'Flask'),
    ('Java', 'Spark Java'),
    ('JavaScript', 'Node.js/Express'),
    ('Go', 'Gorilla Mux'),
    ('Rust', 'Actix Web'),
    ('Ruby', 'Sinatra'),
    ('PHP', 'Native PHP'),
    ('C#', 'ASP.NET Core'),
    ('Kotlin', 'Ktor');

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_api_requests_endpoint ON api_requests(endpoint);
CREATE INDEX idx_language_stats_lang ON language_stats(language_name);

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create a trigger to automatically update the updated_at column
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();