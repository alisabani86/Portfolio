import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { truncateText, stripHTML } from '../lib/textUtils.jsx'
import RichTextEditor from './RichTextEditor'

function Projects() {
  const [projects, setProjects] = useState([])
  const [categories, setCategories] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    content: '',
    thumbnail_url: '',
    video_url: '',
    demo_url: '',
    github_url: '',
    technologies: '',
    featured: false,
    published: false
  })
  const [selectedCategories, setSelectedCategories] = useState([])
  const [editId, setEditId] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadingContent, setUploadingContent] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const contentEditorRef = useRef(null)

  useEffect(() => {
    fetchProjects()
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('name')
    setCategories(data || [])
  }

  const fetchProjects = async () => {
    const { data } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })
    setProjects(data || [])
  }

  const handleImageUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    if (!validTypes.includes(file.type)) {
      setUploadError('Please upload a valid image (JPG, PNG, GIF, or WebP)')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size must be less than 5MB')
      return
    }

    setUploading(true)
    setUploadError('')

    try {
      // Create unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `projects/${fileName}`

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('images')
        .upload(filePath, file)

      if (error) {
        throw error
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath)

      // Update form data with the URL
      setFormData({ ...formData, thumbnail_url: publicUrl })
      setUploading(false)
    } catch (error) {
      console.error('Upload error:', error)
      setUploadError(error.message || 'Failed to upload image')
      setUploading(false)
    }
  }

  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
  }

  const handleTitleChange = (e) => {
    const newTitle = e.target.value
    const newSlug = generateSlug(newTitle)
    setFormData({ ...formData, title: newTitle, slug: newSlug })
  }

  const handleContentImageUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid image (JPG, PNG, GIF, or WebP)')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB')
      return
    }

    setUploadingContent(true)

    try {
      // Create unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `projects/${fileName}`

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('images')
        .upload(filePath, file)

      if (error) {
        throw error
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath)

      // Insert image into editor using ref
      if (contentEditorRef.current) {
        const imageHTML = `<p><img src="${publicUrl}" alt="Uploaded image" style="max-width: 100%; height: auto; border-radius: 8px; margin: 1rem 0; display: block;" /></p>`
        contentEditorRef.current.insertHTML(imageHTML)
      }

      // Reset file input
      event.target.value = ''
      setUploadingContent(false)
    } catch (error) {
      console.error('Upload error:', error)
      alert(error.message || 'Failed to upload image')
      setUploadingContent(false)
    }
  }

  const handleAddVideoToContent = () => {
    const videoUrl = prompt('Enter YouTube video URL (e.g., https://www.youtube.com/watch?v=VIDEO_ID):')
    if (!videoUrl) return

    // Extract video ID from URL
    let videoId = ''
    if (videoUrl.includes('youtube.com/watch?v=')) {
      videoId = videoUrl.split('v=')[1]?.split('&')[0]
    } else if (videoUrl.includes('youtu.be/')) {
      videoId = videoUrl.split('youtu.be/')[1]?.split('?')[0]
    }

    if (!videoId) {
      alert('Invalid YouTube URL')
      return
    }

    // Insert video HTML into editor using ref
    if (contentEditorRef.current) {
      const videoHTML = `
        <div style="position: relative; width: 100%; padding-bottom: 56.25%; margin: 1.5rem 0; border-radius: 8px; overflow: hidden;">
          <iframe
            style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
            src="https://www.youtube.com/embed/${videoId}"
            title="YouTube video"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen>
          </iframe>
        </div>
      `
      contentEditorRef.current.insertHTML(videoHTML)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Parse technologies string into array
    const techArray = formData.technologies
      ? formData.technologies.split(',').map(t => t.trim()).filter(t => t)
      : []

    const projectData = {
      ...formData,
      technologies: techArray,
      media_urls: [] // Empty array for now, can be enhanced later
    }

    let projectId = editId

    if (editId) {
      // Update existing project
      await supabase
        .from('projects')
        .update(projectData)
        .eq('id', editId)

      // Delete existing category relationships
      await supabase
        .from('project_categories')
        .delete()
        .eq('project_id', editId)
    } else {
      // Insert new project
      const { data } = await supabase
        .from('projects')
        .insert([projectData])
        .select()

      if (data && data[0]) {
        projectId = data[0].id
      }
    }

    // Insert category relationships
    if (projectId && selectedCategories.length > 0) {
      const categoryRelations = selectedCategories.map(catId => ({
        project_id: projectId,
        category_id: catId
      }))

      await supabase
        .from('project_categories')
        .insert(categoryRelations)
    }

    setFormData({
      title: '',
      slug: '',
      description: '',
      content: '',
      thumbnail_url: '',
      demo_url: '',
      github_url: '',
      technologies: '',
      featured: false,
      published: false
    })
    setSelectedCategories([])
    setEditId(null)
    setShowForm(false)
    fetchProjects()
  }

  const handleEdit = async (project) => {
    setFormData({
      title: project.title,
      slug: project.slug || '',
      description: project.description || '',
      content: project.content || '',
      thumbnail_url: project.thumbnail_url || '',
      demo_url: project.demo_url || '',
      github_url: project.github_url || '',
      technologies: Array.isArray(project.technologies) ? project.technologies.join(', ') : '',
      featured: project.featured || false,
      published: project.published || false
    })

    // Fetch project categories
    const { data } = await supabase
      .from('project_categories')
      .select('category_id')
      .eq('project_id', project.id)

    setSelectedCategories(data ? data.map(pc => pc.category_id) : [])
    setEditId(project.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (confirm('Delete this project?')) {
      await supabase.from('projects').delete().eq('id', id)
      fetchProjects()
    }
  }

  return (
    <div className="crud-section">
      <div className="crud-header">
        <h2>Projects</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : '+ Add Project'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="crud-form">
          <input
            type="text"
            placeholder="Project Title"
            value={formData.title}
            onChange={handleTitleChange}
            required
          />
          <input
            type="text"
            placeholder="Slug (auto-generated, but you can edit)"
            value={formData.slug}
            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
            required
          />
          <div>
            <label style={{ display: 'block', color: '#888', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              Short Description (WYSIWYG Editor)
            </label>
            <RichTextEditor
              value={formData.description}
              onChange={(value) => setFormData({ ...formData, description: value })}
              placeholder="Start typing... Select text and use toolbar to format (Bold, Italic, Lists, etc.)"
            />
            <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.75rem', marginBottom: '1rem', background: '#0a0a0a', padding: '0.75rem', borderRadius: '6px', border: '1px solid #222' }}>
              <p style={{ marginBottom: '0.5rem', fontWeight: '600', color: '#888' }}>💡 How to use:</p>
              <p style={{ marginBottom: '0.3rem' }}>1. Type your text normally</p>
              <p style={{ marginBottom: '0.3rem' }}>2. Select text you want to format</p>
              <p style={{ marginBottom: '0.3rem' }}>3. Click toolbar buttons: <strong>B</strong> (bold), <em>I</em> (italic), numbered/bullet lists</p>
              <p style={{ marginBottom: '0' }}>4. See your formatting instantly!</p>
            </div>
          </div>
          <div>
            <label style={{ display: 'block', color: '#888', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              Full Content (WYSIWYG Editor + Media Upload)
            </label>
            <div style={{ marginBottom: '0.75rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <label
                style={{
                  display: 'inline-block',
                  padding: '0.5rem 1rem',
                  background: uploadingContent ? '#555' : '#667eea',
                  color: 'white',
                  borderRadius: '8px',
                  cursor: uploadingContent ? 'not-allowed' : 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                {uploadingContent ? 'Uploading...' : '📷 Add Image'}
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  onChange={handleContentImageUpload}
                  disabled={uploadingContent}
                  style={{ display: 'none' }}
                />
              </label>
              <button
                type="button"
                onClick={handleAddVideoToContent}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#764ba2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                🎥 Add YouTube Video
              </button>
            </div>
            <RichTextEditor
              ref={contentEditorRef}
              value={formData.content}
              onChange={(value) => setFormData({ ...formData, content: value })}
              placeholder="Write your detailed project description... Use the toolbar to format text, and the buttons above to add images and videos!"
            />
            <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.75rem', marginBottom: '1rem' }}>
              💡 Format text with the toolbar, then use the buttons above to add images and YouTube videos!
            </p>
          </div>
          <div>
            <label style={{ display: 'block', color: '#888', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              Thumbnail Image
            </label>
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
              onChange={handleImageUpload}
              disabled={uploading}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                marginBottom: '0.5rem',
                background: '#0a0a0a',
                border: '1px solid #333',
                borderRadius: '8px',
                color: '#e5e5e5',
                fontSize: '1rem'
              }}
            />
            {uploading && <p style={{ color: '#667eea', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Uploading...</p>}
            {uploadError && <p style={{ color: '#ff4444', fontSize: '0.9rem', marginBottom: '0.5rem' }}>{uploadError}</p>}
            <input
              type="url"
              placeholder="Or paste image URL directly"
              value={formData.thumbnail_url}
              onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                marginBottom: '1rem',
                background: '#0a0a0a',
                border: '1px solid #333',
                borderRadius: '8px',
                color: '#e5e5e5',
                fontSize: '1rem'
              }}
            />
            {formData.thumbnail_url && (
              <img
                src={formData.thumbnail_url}
                alt="Preview"
                style={{
                  width: '100%',
                  maxHeight: '200px',
                  objectFit: 'contain',
                  borderRadius: '8px',
                  marginBottom: '1rem',
                  border: '1px solid #333'
                }}
              />
            )}
          </div>
          <div>
            <label style={{ display: 'block', color: '#888', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              Thumbnail YouTube Video (optional - will replace thumbnail image)
            </label>
            <input
              type="url"
              placeholder="YouTube video URL (e.g., https://www.youtube.com/watch?v=VIDEO_ID)"
              value={formData.video_url}
              onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                marginBottom: '1rem',
                background: '#0a0a0a',
                border: '1px solid #333',
                borderRadius: '8px',
                color: '#e5e5e5',
                fontSize: '1rem'
              }}
            />
          </div>
          <input
            type="text"
            placeholder="Technologies (comma-separated, e.g., React, Node.js, MongoDB)"
            value={formData.technologies}
            onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
          />
          <input
            type="url"
            placeholder="Demo URL"
            value={formData.demo_url}
            onChange={(e) => setFormData({ ...formData, demo_url: e.target.value })}
          />
          <input
            type="url"
            placeholder="GitHub URL"
            value={formData.github_url}
            onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
          />
          <div>
            <label style={{ display: 'block', color: '#888', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              Categories
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              {categories.map((category) => (
                <label
                  key={category.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    background: selectedCategories.includes(category.id) ? '#667eea' : '#222',
                    color: '#e5e5e5',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    transition: 'background 0.3s',
                    fontSize: '0.9rem'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedCategories([...selectedCategories, category.id])
                      } else {
                        setSelectedCategories(selectedCategories.filter(id => id !== category.id))
                      }
                    }}
                    style={{ display: 'none' }}
                  />
                  {category.name}
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#e5e5e5' }}>
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
              />
              Featured
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#e5e5e5' }}>
              <input
                type="checkbox"
                checked={formData.published}
                onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
              />
              Published
            </label>
          </div>
          <button type="submit" className="btn-primary">
            {editId ? 'Update' : 'Create'} Project
          </button>
        </form>
      )}

      <div className="crud-list">
        {projects.map((project) => (
          <div key={project.id} className="crud-item">
            <div>
              <h3>
                {project.title}
                {project.featured && <span style={{ marginLeft: '0.5rem', fontSize: '0.8rem', color: '#667eea' }}>★ Featured</span>}
                {project.published && <span style={{ marginLeft: '0.5rem', fontSize: '0.8rem', color: '#4ade80' }}>✓ Published</span>}
              </h3>
              <p><strong>Slug:</strong> {project.slug}</p>
              <p>{truncateText(stripHTML(project.description), 120)}</p>
              {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                <p style={{ fontSize: '0.9rem', color: '#888' }}>
                  <strong>Tech:</strong> {project.technologies.join(', ')}
                </p>
              )}
              <p style={{ fontSize: '0.85rem', color: '#666' }}>
                Views: {project.views || 0}
              </p>
            </div>
            <div className="crud-actions">
              <button onClick={() => handleEdit(project)}>Edit</button>
              <button onClick={() => handleDelete(project.id)} className="btn-delete">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Projects
