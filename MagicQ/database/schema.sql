-- PostgreSQL Schema for MagicQ AI-powered QA Platform

-- Test Cases Table
CREATE TABLE IF NOT EXISTS test_cases (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    steps JSONB NOT NULL,
    expected_result TEXT NOT NULL,
    module VARCHAR(100),
    priority VARCHAR(20) DEFAULT 'Medium',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Automation Flows Table
CREATE TABLE IF NOT EXISTS automation_flows (
    id SERIAL PRIMARY KEY,
    test_case_id INTEGER REFERENCES test_cases(id) ON DELETE CASCADE,
    flow_data JSONB NOT NULL, -- Graph-based nodes and edges
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Test Runs Table
CREATE TABLE IF NOT EXISTS test_runs (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending', -- Pending, Running, Completed, Failed
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Test Results Table
CREATE TABLE IF NOT EXISTS test_results (
    id SERIAL PRIMARY KEY,
    test_run_id INTEGER REFERENCES test_runs(id) ON DELETE CASCADE,
    test_case_id INTEGER REFERENCES test_cases(id),
    status VARCHAR(50), -- Pass, Fail, Skip
    logs TEXT,
    execution_time INTEGER, -- in milliseconds
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bugs Table (with Vector support for similarity)
-- Note: pgvector extension is required for actual vector storage.
-- For this starter, we use REAL[] to represent embeddings if pgvector isn't available.
CREATE TABLE IF NOT EXISTS bugs (
    id SERIAL PRIMARY KEY,
    description TEXT NOT NULL,
    module VARCHAR(100),
    severity VARCHAR(20),
    embedding REAL[], -- Array of floats for embeddings
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
