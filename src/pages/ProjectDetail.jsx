import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { supabase } from '../lib/supabase'
import { renderHTML, stripHTML } from '../lib/textUtils'
import hljs from 'highlight.js'
import 'highlight.js/styles/atom-one-dark.css'
import { SITE_CONFIG, getFullImageUrl } from '../config/seo'

function ProjectDetail() {
  const { slug } = useParams()
  const [project, setProject] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProject()
  }, [slug])

  // Apply syntax highlighting after content loads
  useEffect(() => {
    if (project) {
      // Highlight all code blocks
      document.querySelectorAll('pre code, pre.ql-syntax').forEach((block) => {
        hljs.highlightElement(block)
      })
    }
  }, [project])

  const fetchProject = async () => {
    setLoading(true)

    // Fetch project
    const { data: projectData } = await supabase
      .from('projects')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .single()

    if (projectData) {
      setProject(projectData)

      // Fetch project categories
      const { data: categoryData } = await supabase
        .from('project_categories')
        .select('category_id, categories(name, slug)')
        .eq('project_id', projectData.id)

      setCategories(categoryData ? categoryData.map(pc => pc.categories) : [])

      // Increment view count
      await supabase
        .from('projects')
        .update({ views: (projectData.views || 0) + 1 })
        .eq('id', projectData.id)
    }

    setLoading(false)
  }

  const getYouTubeVideoId = (url) => {
    if (!url) return null
    let videoId = ''
    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1]?.split('&')[0]
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0]
    }
    return videoId || null
  }

  // No longer needed - content is now HTML

  if (loading) {
    return (
      <div className="app" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: '#888' }}>Loading...</p>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="app" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem' }}>
        <p style={{ color: '#888' }}>Project not found</p>
        <Link to="/" className="btn btn-primary">Back to Home</Link>
      </div>
    )
  }

  const pageTitle = project ? `${project.title} - ${SITE_CONFIG.name} Portfolio` : `Project - ${SITE_CONFIG.name} Portfolio`
  const pageDescription = project ? stripHTML(project.description).substring(0, 160) : 'View this project from my portfolio'
  const pageUrl = `${SITE_CONFIG.siteUrl}/project/${slug}`
  const projectImage = project?.thumbnail_url || getFullImageUrl(SITE_CONFIG.images.ogImage)

  return (
    <div className="app">
      <Helmet>
        {/* Basic Meta Tags */}
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="keywords" content={`${project?.title || 'project'}, ${project?.technologies?.join(', ') || ''}, web development, portfolio`} />

        {/* Open Graph Meta Tags */}
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={projectImage} />
        <meta property="og:site_name" content="Your Name Portfolio" />

        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={projectImage} />

        {/* Additional SEO Tags */}
        <link rel="canonical" content={pageUrl} />

        {/* Structured Data - JSON-LD */}
        {project && (
          <script type="application/ld+json">
            {JSON.stringify({
              "@context": "https://schema.org",
              "@type": "CreativeWork",
              "name": project.title,
              "description": stripHTML(project.description),
              "url": pageUrl,
              "image": projectImage,
              "author": {
                "@type": "Person",
                "name": SITE_CONFIG.name
              },
              "keywords": project.technologies?.join(', ') || '',
              "datePublished": project.created_at
            })}
          </script>
        )}
      </Helmet>

      <nav className="nav">
        <Link to="/" className="logo">Portfolio</Link>
        <Link to="/" className="btn btn-secondary" style={{ padding: '0.5rem 1.5rem', fontSize: '0.9rem' }}>
          ← Back
        </Link>
      </nav>

      <main style={{ padding: '6rem 2rem 2rem', maxWidth: '900px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>{project.title}</h1>

          {/* Categories */}
          {categories.length > 0 && (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              {categories.map((category, index) => (
                <span
                  key={index}
                  style={{
                    fontSize: '0.85rem',
                    padding: '0.25rem 0.75rem',
                    background: 'rgba(102, 126, 234, 0.2)',
                    color: '#667eea',
                    borderRadius: '20px',
                    border: '1px solid rgba(102, 126, 234, 0.3)'
                  }}
                >
                  {category.name}
                </span>
              ))}
            </div>
          )}

          <div
            style={{ fontSize: '1.25rem', color: '#888', marginBottom: '1.5rem' }}
            className="rich-text-content"
            dangerouslySetInnerHTML={renderHTML(project.description)}
          />

          {/* Links */}
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {project.demo_url && (
              <a href={project.demo_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                View Live Demo
              </a>
            )}
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                View Code
              </a>
            )}
          </div>
        </div>

        {/* Thumbnail or Video */}
        {project.video_url ? (
          <div style={{
            width: '100%',
            aspectRatio: '16 / 9',
            borderRadius: '12px',
            marginBottom: '2rem',
            border: '1px solid #222',
            overflow: 'hidden'
          }}>
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${getYouTubeVideoId(project.video_url)}`}
              title={project.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ display: 'block' }}
            />
          </div>
        ) : project.thumbnail_url ? (
          <div style={{
            width: '100%',
            height: '400px',
            borderRadius: '12px',
            marginBottom: '2rem',
            border: '1px solid #222',
            overflow: 'hidden',
            background: '#0a0a0a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <img
              src={project.thumbnail_url}
              alt={project.title}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block'
              }}
            />
          </div>
        ) : null}

        {/* Technologies */}
        {Array.isArray(project.technologies) && project.technologies.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Technologies Used</h2>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {project.technologies.map((tech, index) => (
                <span
                  key={index}
                  style={{
                    fontSize: '0.9rem',
                    padding: '0.5rem 1rem',
                    background: '#111',
                    color: '#e5e5e5',
                    borderRadius: '8px',
                    border: '1px solid #333'
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Content */}
        {project.content && (
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>About This Project</h2>
            <div
              className="rich-text-content"
              style={{
                fontSize: '1.1rem',
                lineHeight: '1.8',
                color: '#ccc'
              }}
              dangerouslySetInnerHTML={renderHTML(project.content)}
            />
          </div>
        )}

        {/* Footer */}
        <div style={{ textAlign: 'center', marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid #222' }}>
          <Link to="/" className="btn btn-primary">
            View More Projects
          </Link>
        </div>
      </main>

      <footer className="footer">
        <p>&copy; 2025 Portfolio. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default ProjectDetail
