-- Migration: Add video_url field to projects table
-- Run this if you've already created the projects table

-- Add video_url column to projects table
ALTER TABLE projects ADD COLUMN IF NOT EXISTS video_url VARCHAR(500);

-- Note: This migration is safe to run multiple times (idempotent)
