-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Categories table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL UNIQUE,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  content TEXT,
  thumbnail_url TEXT,
  video_url VARCHAR(500), -- YouTube video URL for thumbnail
  media_urls JSONB DEFAULT '[]'::jsonb, -- Array of image/video URLs
  demo_url VARCHAR(500),
  github_url VARCHAR(500),
  technologies JSONB DEFAULT '[]'::jsonb, -- Array of tech stack
  featured BOOLEAN DEFAULT FALSE,
  published BOOLEAN DEFAULT FALSE,
  views INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Project-Category junction table (many-to-many)
CREATE TABLE project_categories (
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, category_id)
);

-- Analytics/Visits table
CREATE TABLE visits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_path VARCHAR(500) NOT NULL,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  visitor_id VARCHAR(255), -- Anonymous visitor identifier
  ip_address VARCHAR(45),
  user_agent TEXT,
  referrer TEXT,
  country VARCHAR(100),
  city VARCHAR(100),
  device_type VARCHAR(50), -- mobile, desktop, tablet
  browser VARCHAR(100),
  os VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Daily analytics summary
CREATE TABLE daily_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE NOT NULL UNIQUE,
  total_visits INTEGER DEFAULT 0,
  unique_visitors INTEGER DEFAULT 0,
  page_views JSONB DEFAULT '{}'::jsonb, -- Object with page paths and counts
  project_views JSONB DEFAULT '{}'::jsonb, -- Object with project IDs and counts
  top_referrers JSONB DEFAULT '[]'::jsonb,
  device_breakdown JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reviews/Testimonials table
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  work_period VARCHAR(255) NOT NULL, -- When you worked with me
  message TEXT NOT NULL,
  ip_address VARCHAR(45), -- Store IP address to limit one review per IP
  approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better query performance
CREATE INDEX idx_projects_published ON projects(published);
CREATE INDEX idx_projects_featured ON projects(featured);
CREATE INDEX idx_projects_created_at ON projects(created_at DESC);
CREATE INDEX idx_visits_created_at ON visits(created_at DESC);
CREATE INDEX idx_visits_project_id ON visits(project_id);
CREATE INDEX idx_visits_page_path ON visits(page_path);
CREATE INDEX idx_daily_stats_date ON daily_stats(date DESC);
CREATE INDEX idx_reviews_approved ON reviews(approved);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);
CREATE INDEX idx_reviews_ip_address ON reviews(ip_address);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Public read access for published content
CREATE POLICY "Public can view published projects" ON projects
  FOR SELECT USING (published = true);

CREATE POLICY "Public can view categories" ON categories
  FOR SELECT USING (true);

CREATE POLICY "Public can view project categories" ON project_categories
  FOR SELECT USING (true);

-- Authenticated users (admin) can do everything
CREATE POLICY "Authenticated users can manage categories" ON categories
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage projects" ON projects
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage project_categories" ON project_categories
  FOR ALL USING (auth.role() = 'authenticated');

-- Analytics - anyone can insert, only authenticated can read
CREATE POLICY "Anyone can insert visits" ON visits
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated users can view visits" ON visits
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view daily_stats" ON daily_stats
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage daily_stats" ON daily_stats
  FOR ALL USING (auth.role() = 'authenticated');

-- Reviews policies
CREATE POLICY "Public can view approved reviews" ON reviews
  FOR SELECT USING (approved = true);

CREATE POLICY "Anyone can insert reviews" ON reviews
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated users can manage reviews" ON reviews
  FOR ALL USING (auth.role() = 'authenticated');

-- Insert some default categories
INSERT INTO categories (name, slug, description) VALUES
  ('Web Development', 'web-development', 'Full-stack web applications and websites'),
  ('Mobile Apps', 'mobile-apps', 'iOS and Android mobile applications'),
  ('UI/UX Design', 'ui-ux-design', 'User interface and experience design projects'),
  ('Open Source', 'open-source', 'Open source contributions and projects'),
  ('Machine Learning', 'machine-learning', 'AI and ML projects'),
  ('DevOps', 'devops', 'Infrastructure and deployment automation');