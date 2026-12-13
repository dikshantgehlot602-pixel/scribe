-- Scribe Database Schema
-- This file defines the structure of the notes table in the scribe database.

-- Connect to the scribe database before running this script:
--   \c scribe

-- Create the notes table
CREATE TABLE notes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);