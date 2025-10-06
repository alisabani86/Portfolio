-- Migration: Add IP address tracking to reviews table
-- Run this if you've already created the reviews table without ip_address field

-- Add ip_address column to reviews table
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS ip_address VARCHAR(45);

-- Add index for faster IP lookups
CREATE INDEX IF NOT EXISTS idx_reviews_ip_address ON reviews(ip_address);

-- Note: This migration is safe to run multiple times (idempotent)
