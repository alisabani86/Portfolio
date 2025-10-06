import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function ProjectDetail() {
  const { slug } = useParams()
  const [project, setProject] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProject()
  }, [slug])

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

  // Parse content and render images and videos
  const renderContent = (content) => {
    if (!content) return null

    // Combined regex for images and YouTube videos
    const mediaRegex = /!\[.*?\]\((.*?)\)|\[youtube:(.*?)\]/g
    const parts = []
    let lastIndex = 0
    let match

    while ((match = mediaRegex.exec(content)) !== null) {
      // Add text before media
      if (match.index > lastIndex) {
        const textBefore = content.substring(lastIndex, match.index)
        if (textBefore.trim()) {
          parts.push({ type: 'text', content: textBefore })
        }
      }

      // Check if it's an image or video
      if (match[1]) {
        // Image
        parts.push({ type: 'image', url: match[1] })
      } else if (match[2]) {
        // YouTube video
        parts.push({ type: 'video', videoId: match[2] })
      }

      lastIndex = match.index + match[0].length
    }

    // Add remaining text
    if (lastIndex < content.length) {
      const textAfter = content.substring(lastIndex)
      if (textAfter.trim()) {
        parts.push({ type: 'text', content: textAfter })
      }
    }

    return parts.map((part, index) => {
      if (part.type === 'image') {
        return (
          <img
            key={index}
            src={part.url}
            alt="Project content"
            style={{
              width: '100%',
              height: 'auto',
              borderRadius: '8px',
              margin: '1.5rem 0',
              border: '1px solid #333'
            }}
          />
        )
      } else if (part.type === 'video') {
        return (
          <div
            key={index}
            style={{
              width: '100%',
              aspectRatio: '16 / 9',
              margin: '1.5rem 0',
              borderRadius: '8px',
              overflow: 'hidden',
              border: '1px solid #333'
            }}
          >
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${part.videoId}`}
              title="YouTube video"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ display: 'block' }}
            />
          </div>
        )
      } else {
        return (
          <p key={index} style={{ marginBottom: '1rem' }}>
            {part.content}
          </p>
        )
      }
    })
  }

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

  return (
    <div className="app">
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

          <p style={{ fontSize: '1.25rem', color: '#888', marginBottom: '1.5rem' }}>
            {project.description}
          </p>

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
            <div style={{
              fontSize: '1.1rem',
              lineHeight: '1.8',
              color: '#ccc'
            }}>
              {renderContent(project.content)}
            </div>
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
