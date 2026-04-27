-- 1. Create the site_sections table if it doesn't exist
CREATE TABLE IF NOT EXISTS site_sections (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable Row Level Security
ALTER TABLE site_sections ENABLE ROW LEVEL SECURITY;

-- 3. Create Public Read Policy (Anyone can view the content)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'site_sections' AND policyname = 'Public Read Access'
    ) THEN
        CREATE POLICY "Public Read Access" ON site_sections
        FOR SELECT USING (true);
    END IF;
END $$;

-- 4. Create Admin Edit Policy (Anyone can update for this clone, adjust for production)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'site_sections' AND policyname = 'Public Edit Access'
    ) THEN
        CREATE POLICY "Public Edit Access" ON site_sections
        FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

-- 5. Seed initial data for Contact, Footer, Privacy, Terms, Hero, and Client Logos
INSERT INTO site_sections (id, data) VALUES 
('contact', '{"address": "10 LIGHTBEAM TERRACE UNIT 14, BRAMPTON, ON L6Y 6H9", "email": "reachus@socialdaddy.io"}'),
('footer', '{"newsletterTitle": "SIGN UP FOR OUR NEWSLETTER", "bgText": "SOCIAL DADDY", "socialLinks": {"instagram": "#", "linkedin": "#", "facebook": "#", "twitter": "#"}}'),
('hero', '{"videoUrl": "https://assets.mixkit.co/videos/preview/mixkit-dynamic-colorful-abstract-shapes-transition-42353-large.mp4", "mobileVideoUrl": ""}'),
('privacy', '{"title": "Privacy Policy", "content": "<h2>Privacy Policy</h2><p>Your privacy is important to us. It is Social Daddy policy to respect your privacy regarding any information we may collect from you across our website.</p>"}'),
('terms', '{"title": "Terms of Use", "content": "<h2>Terms of Use</h2><p>By accessing our website, you are agreeing to be bound by these terms of service, all applicable laws and regulations.</p>"}'),
('clientlogos', '{"logos": [{"url": "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg"}, {"url": "https://upload.wikimedia.org/wikipedia/commons/a/a6/Logo_NIKE.svg"}, {"url": "https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg"}, {"url": "https://upload.wikimedia.org/wikipedia/commons/4/44/BMW.svg"}, {"url": "https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg"}, {"url": "https://upload.wikimedia.org/wikipedia/commons/b/b1/Adidas_Logo.svg"}]}'),
('navbar', '{"logoText": "SOCIAL DADDY", "logoUrl": ""}')
ON CONFLICT (id) DO UPDATE SET data = site_sections.data || EXCLUDED.data;

-- 6. Maintenance: Ensure existing hero section has the mobileVideoUrl key
UPDATE site_sections 
SET data = data || '{"mobileVideoUrl": ""}'::jsonb 
WHERE id = 'hero' AND NOT (data ? 'mobileVideoUrl');

-- 7. Create leads table for consultation bookings
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  location TEXT,
  service_interest TEXT,
  preferred_date TEXT,
  preferred_time TEXT,
  notes TEXT,
  source TEXT DEFAULT 'website', -- 'website' or 'ai_chat'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. Enable RLS for leads
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- 9. Create policy to allow public to insert leads (but not read them)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'leads' AND policyname = 'Public Insert Leads'
    ) THEN
        CREATE POLICY "Public Insert Leads" ON leads
        FOR INSERT WITH CHECK (true);
    END IF;
END $$;
