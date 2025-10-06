# Portfolio Setup Guide

## Database Setup

Your portfolio uses the enhanced schema defined in `supa-chema.sql`. Follow these steps:

### 1. Run the Database Schema

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the entire content from `supa-chema.sql`
4. Click **Run** to execute the SQL

This will create:
- **categories** table - For organizing projects
- **projects** table - Enhanced with slug, technologies, featured/published flags
- **project_categories** junction table - For many-to-many relationships
- **visits** table - For tracking page visits
- **daily_stats** table - For aggregated analytics
- Row Level Security (RLS) policies
- Indexes for performance
- Default categories (Web Development, Mobile Apps, etc.)

### 2. Create Storage Bucket for Images

1. Go to your Supabase project dashboard
2. Navigate to **Storage**
3. Click **New bucket**
4. Create a bucket with the following settings:
   - **Name**: `images`
   - **Public bucket**: ✅ Check this (allows public access to uploaded images)
   - Click **Create bucket**

5. Set up storage policies:
   - Click on the `images` bucket
   - Go to **Policies** tab
   - Click **New Policy** and add these policies:

**Policy 1: Allow public to read images**
```sql
CREATE POLICY "Public can view images"
ON storage.objects FOR SELECT
USING (bucket_id = 'images');
```

**Policy 2: Allow authenticated users to upload**
```sql
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'images' AND auth.role() = 'authenticated');
```

**Policy 3: Allow authenticated users to delete**
```sql
CREATE POLICY "Authenticated users can delete images"
ON storage.objects FOR DELETE
USING (bucket_id = 'images' AND auth.role() = 'authenticated');
```

### 3. Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Get these from your Supabase project settings:
- **Project URL**: Settings → API → Project URL
- **Anon Key**: Settings → API → Project API keys → anon/public

### 4. Create Admin User

1. Go to Supabase dashboard → **Authentication** → **Users**
2. Click **Add user** → **Create new user**
3. Enter email and password
4. This user can log in at `/admin` to manage content

## Features

### Admin Dashboard (`/admin`)

Three tabs for managing content:

#### Projects Tab
- Create/edit/delete projects
- **Image Upload**: Upload project thumbnails directly (supports JPG, PNG, GIF, WebP)
  - Max file size: 5MB
  - Images are stored in Supabase Storage
  - Can also paste image URL directly
  - Live preview of uploaded/pasted image
- Fields:
  - **Title** - Project name
  - **Slug** - URL-friendly identifier (e.g., "my-awesome-app")
  - **Description** - Short summary
  - **Content** - Full project details
  - **Thumbnail Image** - Upload or paste URL (supports animated GIFs!)
  - **Technologies** - Comma-separated (e.g., "React, Node.js, MongoDB")
  - **Demo URL** - Live demo link
  - **GitHub URL** - Source code link
  - **Featured** - Prioritize on homepage
  - **Published** - Make visible to public

#### Categories Tab
- Create/edit/delete project categories
- Default categories are pre-populated
- Each category has name, slug, and description

#### Reviews Tab
- View all submitted reviews (approved and pending)
- Approve/unapprove reviews
- Create reviews manually
- Edit and delete reviews
- Shows count of approved vs pending reviews
- Fields:
  - **Name** - Reviewer's name
  - **Work Period** - When you worked together (e.g., "Project X - 2023")
  - **Message** - The review content
  - **Approved** - Toggle visibility on public site

#### Analytics Tab
- View recent page visits
- Track visitor information (device, browser, location)
- Daily statistics summary

### Landing Page (`/`)

- **Projects Section**: Displays up to 3 **published** projects
  - Featured projects appear first
  - Shows project technologies as badges
  - Star icon for featured projects
  - Direct links to demo and GitHub

- **Reviews Section**: Client testimonials
  - Displays all **approved** reviews
  - Public review submission form
  - Reviews are pending until admin approves
  - Shows reviewer name, work period, and message

- **Note**: Admin link is hidden from public view. Access admin at `/admin` directly by typing the URL

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Schema Highlights

### Enhanced Projects Table
- `slug` - SEO-friendly URLs
- `technologies` - JSONB array for tech stack
- `featured` - Highlight important projects
- `published` - Control visibility
- `views` - Track project popularity
- `media_urls` - Support multiple images (JSONB)

### Analytics System
- Anonymous visitor tracking
- Device/browser/OS detection
- Referrer tracking
- Geographic information (country/city)
- Daily aggregated statistics

### Reviews Table
- `name` - Reviewer's name
- `work_period` - When you worked together
- `message` - Review content
- `approved` - Admin approval status
- Public can submit, only approved reviews visible
- Admin can approve/reject/edit/delete

### Security
- Row Level Security (RLS) enabled on all tables
- Public can only view published content and approved reviews
- Anyone can submit reviews (requires admin approval)
- Only authenticated users can manage content
- Analytics can be inserted by anyone, viewed by admin only
