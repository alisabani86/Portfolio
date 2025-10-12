import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { supabase } from '../lib/supabase'
import { truncateText, stripHTML } from '../lib/textUtils'
import { SITE_CONFIG, getFullImageUrl, getKeywordsString, getPersonSchema } from '../config/seo'

function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [projects, setProjects] = useState([])
  const [allProjects, setAllProjects] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [showAllProjects, setShowAllProjects] = useState(false)
  const [reviews, setReviews] = useState([])
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0)
  const [isReviewPaused, setIsReviewPaused] = useState(false)
  const [reviewForm, setReviewForm] = useState({ name: '', work_period: '', message: '' })
  const [reviewSubmitStatus, setReviewSubmitStatus] = useState('')

  useEffect(() => {
    fetchCategories()
    fetchAllProjects()
    fetchReviews()
  }, [])

  // Load category from URL on mount and when categories are loaded
  useEffect(() => {
    const categorySlug = searchParams.get('category')
    if (categorySlug && categories.length > 0) {
      const category = categories.find(c => c.slug === categorySlug)
      if (category) {
        setSelectedCategory(category.id)
      }
    }
  }, [searchParams, categories])

  // Auto-rotate reviews every 5 seconds (pause on hover)
  useEffect(() => {
    if (reviews.length > 0 && !isReviewPaused) {
      const interval = setInterval(() => {
        setCurrentReviewIndex((prev) => (prev + 1) % reviews.length)
      }, 5000)
      return () => clearInterval(interval)
    }
  }, [reviews.length, isReviewPaused])

  useEffect(() => {
    fetchProjects()
    // Reset showAllProjects when category changes
    if (selectedCategory) {
      setShowAllProjects(true)
    } else {
      setShowAllProjects(false)
    }
  }, [selectedCategory])

  const fetchCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('name')
    setCategories(data || [])
  }

  const fetchProjects = async () => {
    let query = supabase
      .from('projects')
      .select('*, project_categories(category_id)')
      .eq('published', true)

    // Filter by category if selected
    if (selectedCategory) {
      // Get projects in this category
      const { data: projectIds } = await supabase
        .from('project_categories')
        .select('project_id')
        .eq('category_id', selectedCategory)

      if (projectIds && projectIds.length > 0) {
        const ids = projectIds.map(pc => pc.project_id)
        query = query.in('id', ids)
      } else {
        setProjects([])
        return
      }
    }

    const { data } = await query
      .order('featured', { ascending: false })
      .order('created_at', { ascending: false })

    setProjects(data || [])
  }

  const fetchAllProjects = async () => {
    const { data } = await supabase
      .from('projects')
      .select('*, project_categories(category_id)')
    setAllProjects(data || [])
  }

  const fetchReviews = async () => {
    const { data } = await supabase
      .from('reviews')
      .select('*')
      .eq('approved', true)
      .order('created_at', { ascending: false })
    setReviews(data || [])
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    setReviewSubmitStatus('sending')

    try {
      // Get user's IP address
      const ipResponse = await fetch('https://api.ipify.org?format=json')
      const ipData = await ipResponse.json()
      const userIP = ipData.ip

      // Check if this IP has already submitted a review
      const { data: existingReviews } = await supabase
        .from('reviews')
        .select('id')
        .eq('ip_address', userIP)
        .limit(1)

      if (existingReviews && existingReviews.length > 0) {
        setReviewSubmitStatus('duplicate')
        setTimeout(() => setReviewSubmitStatus(''), 5000)
        return
      }

      // Insert review with IP address
      const { error } = await supabase
        .from('reviews')
        .insert([{ ...reviewForm, ip_address: userIP, approved: false }])

      if (error) {
        setReviewSubmitStatus('error')
      } else {
        setReviewSubmitStatus('success')
        setReviewForm({ name: '', work_period: '', message: '' })
        setTimeout(() => setReviewSubmitStatus(''), 5000)
      }
    } catch (error) {
      console.error('Error submitting review:', error)
      setReviewSubmitStatus('error')
      setTimeout(() => setReviewSubmitStatus(''), 5000)
    }
  }

  const nextReview = () => {
    setCurrentReviewIndex((prev) => (prev + 1) % reviews.length)
  }

  const prevReview = () => {
    setCurrentReviewIndex((prev) => (prev - 1 + reviews.length) % reviews.length)
  }

  const goToReview = (index) => {
    setCurrentReviewIndex(index)
  }

  const handleCategoryChange = (categoryId, categorySlug) => {
    setSelectedCategory(categoryId)
    if (categoryId === null) {
      // Remove category from URL
      searchParams.delete('category')
      setSearchParams(searchParams)
    } else {
      // Add category to URL
      setSearchParams({ category: categorySlug })
    }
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

  // Calculate statistics
  const getStats = () => {
    const total = allProjects.length
    const published = allProjects.filter(p => p.published).length
    const unpublished = total - published

    // Count projects per category
    const categoryStats = {}
    allProjects.forEach(project => {
      if (project.project_categories && project.project_categories.length > 0) {
        project.project_categories.forEach(pc => {
          const category = categories.find(c => c.id === pc.category_id)
          if (category) {
            categoryStats[category.name] = (categoryStats[category.name] || 0) + 1
          }
        })
      }
    })

    // Find category with most projects
    const mostProjectsCategory = Object.entries(categoryStats).sort((a, b) => b[1] - a[1])[0]

    return {
      total,
      published,
      unpublished,
      categoryStats,
      mostProjectsCategory: mostProjectsCategory ? mostProjectsCategory[0] : null,
      mostProjectsCount: mostProjectsCategory ? mostProjectsCategory[1] : 0
    }
  }

  const stats = getStats()

  return (
    <div className="app">
      <Helmet>
        {/* Basic Meta Tags */}
        <title>{SITE_CONFIG.name} - {SITE_CONFIG.jobTitle} Portfolio</title>
        <meta name="description" content={SITE_CONFIG.description} />
        <meta name="keywords" content={getKeywordsString()} />
        <meta name="author" content={SITE_CONFIG.name} />

        {/* Open Graph Meta Tags for Social Media */}
        <meta property="og:title" content={`${SITE_CONFIG.name} - ${SITE_CONFIG.jobTitle} Portfolio`} />
        <meta property="og:description" content={SITE_CONFIG.tagline} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={SITE_CONFIG.siteUrl} />
        <meta property="og:image" content={getFullImageUrl(SITE_CONFIG.images.ogImage)} />
        <meta property="og:site_name" content={`${SITE_CONFIG.name} Portfolio`} />

        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content={SITE_CONFIG.twitterCardType} />
        <meta name="twitter:title" content={`${SITE_CONFIG.name} - ${SITE_CONFIG.jobTitle} Portfolio`} />
        <meta name="twitter:description" content={SITE_CONFIG.tagline} />
        <meta name="twitter:image" content={getFullImageUrl(SITE_CONFIG.images.twitterCard)} />
        <meta name="twitter:creator" content={SITE_CONFIG.social.twitterHandle} />

        {/* Additional SEO Tags */}
        <meta name="robots" content="index, follow" />
        <meta name="googlebot" content="index, follow" />
        <meta name="google-site-verification" content="7gwdD0qHmsvMI6TJRqAmik1to48sKfPqh313LWNwJe8" />
        <link rel="canonical" href={SITE_CONFIG.siteUrl} />

        {/* Structured Data - JSON-LD */}
        <script type="application/ld+json">
          {JSON.stringify(getPersonSchema())}
        </script>
      </Helmet>

      <nav className="nav">
        <div className="logo">Portfolio</div>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#projects" onClick={() => setShowAllProjects(true)}>Projects</a>
          <a href="#stats">Stats</a>
          <a href="#reviews">Reviews</a>
          <a href="#contact">Contact</a>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <h1 className="hero-title">
              Building Digital
              <br />
              <span className="gradient-text">Experiences</span>
            </h1>
            <p className="hero-description">
              Full-stack developer & designer crafting beautiful, functional web applications.
            </p>
            <div className="hero-buttons">
              <a href="#projects" className="btn btn-primary">View Work</a>
              <a href="#contact" className="btn btn-secondary">Get In Touch</a>
            </div>
          </div>
        </section>

        <section className="projects" id="projects">
          <h2 className="section-title">
            {selectedCategory ? categories.find(c => c.id === selectedCategory)?.name + ' Projects' : 'Featured Projects'}
          </h2>

          {/* Category Filter */}
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '3rem' }}>
            <button
              onClick={() => handleCategoryChange(null, null)}
              style={{
                padding: '0.5rem 1.5rem',
                background: !selectedCategory ? '#667eea' : 'transparent',
                color: !selectedCategory ? 'white' : '#888',
                border: !selectedCategory ? 'none' : '2px solid #333',
                borderRadius: '25px',
                cursor: 'pointer',
                fontSize: '0.95rem',
                fontWeight: '600',
                transition: 'all 0.3s'
              }}
            >
              All Projects
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryChange(category.id, category.slug)}
                style={{
                  padding: '0.5rem 1.5rem',
                  background: selectedCategory === category.id ? '#667eea' : 'transparent',
                  color: selectedCategory === category.id ? 'white' : '#888',
                  border: selectedCategory === category.id ? 'none' : '2px solid #333',
                  borderRadius: '25px',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  transition: 'all 0.3s'
                }}
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="project-grid">
            {projects.length > 0 ? (
              (selectedCategory || showAllProjects ? projects : projects.slice(0, 3)).map((project) => (
                <Link
                  key={project.id}
                  to={`/project/${project.slug}`}
                  className="project-card"
                  style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}
                >
                  {project.video_url ? (
                    <div style={{
                      width: '100%',
                      height: '280px',
                      borderRadius: '8px',
                      marginBottom: '1rem',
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
                      height: '280px',
                      overflow: 'hidden',
                      borderRadius: '8px',
                      marginBottom: '1rem',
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
                  <h3>
                    {project.title}
                    {project.featured && (
                      <span style={{ marginLeft: '0.5rem', fontSize: '0.8rem', color: '#667eea' }}>★</span>
                    )}
                  </h3>
                  <p>{truncateText(stripHTML(project.description), 150)}</p>
                  {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', margin: '1rem 0' }}>
                      {project.technologies.map((tech, index) => (
                        <span
                          key={index}
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.25rem 0.5rem',
                            background: 'rgba(102, 126, 234, 0.1)',
                            color: '#667eea',
                            borderRadius: '4px',
                            border: '1px solid rgba(102, 126, 234, 0.2)'
                          }}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                    {project.demo_url && (
                      <span className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                        View Details →
                      </span>
                    )}
                  </div>
                </Link>
              ))
            ) : (
              <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#888' }}>
                No published projects yet.
              </p>
            )}
          </div>

          {/* Show/Hide All Projects Button */}
          {!selectedCategory && projects.length > 3 && (
            <div style={{ textAlign: 'center', marginTop: '3rem' }}>
              <button
                onClick={() => setShowAllProjects(!showAllProjects)}
                className="btn btn-secondary"
                style={{ padding: '0.75rem 2rem' }}
              >
                {showAllProjects ? 'Show Less' : `View All Projects (${projects.length})`}
              </button>
            </div>
          )}
        </section>

        {/* Statistics Section */}
        <section id="stats" style={{ padding: '6rem 2rem', background: '#0a0a0a' }}>
          <h2 className="section-title">Project Statistics</h2>

          <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            {/* Published vs Unpublished */}
            <div style={{ marginBottom: '4rem', textAlign: 'center' }}>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '2rem', color: '#e5e5e5' }}>
                Published vs Unpublished
              </h3>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap' }}>
                <div style={{
                  background: 'rgba(102, 126, 234, 0.1)',
                  padding: '2rem 3rem',
                  borderRadius: '12px',
                  border: '2px solid rgba(102, 126, 234, 0.3)'
                }}>
                  <div style={{ fontSize: '3rem', fontWeight: '800', color: '#667eea' }}>
                    {stats.published}
                  </div>
                  <div style={{ fontSize: '1rem', color: '#888', marginTop: '0.5rem' }}>
                    Published
                  </div>
                </div>
                <div style={{
                  background: 'rgba(136, 136, 136, 0.1)',
                  padding: '2rem 3rem',
                  borderRadius: '12px',
                  border: '2px solid rgba(136, 136, 136, 0.3)'
                }}>
                  <div style={{ fontSize: '3rem', fontWeight: '800', color: '#888' }}>
                    {stats.unpublished}
                  </div>
                  <div style={{ fontSize: '1rem', color: '#888', marginTop: '0.5rem' }}>
                    Unpublished
                  </div>
                </div>
              </div>
            </div>

            {/* Projects per Category */}
            <div style={{ marginBottom: '3rem' }}>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '2rem', textAlign: 'center', color: '#e5e5e5' }}>
                Projects per Category
              </h3>
              {stats.mostProjectsCategory && (
                <p style={{
                  textAlign: 'center',
                  fontSize: '1rem',
                  color: '#667eea',
                  marginBottom: '2rem'
                }}>
                  Most popular: <strong>{stats.mostProjectsCategory}</strong> ({stats.mostProjectsCount} projects)
                </p>
              )}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '1.5rem'
              }}>
                {Object.entries(stats.categoryStats).map(([categoryName, count]) => {
                  const maxCount = Math.max(...Object.values(stats.categoryStats))
                  const percentage = (count / maxCount) * 100
                  return (
                    <div
                      key={categoryName}
                      style={{
                        background: '#111',
                        padding: '1.5rem',
                        borderRadius: '12px',
                        border: '1px solid #222'
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '1rem'
                      }}>
                        <span style={{ fontSize: '1rem', color: '#e5e5e5' }}>
                          {categoryName}
                        </span>
                        <span style={{
                          fontSize: '1.5rem',
                          fontWeight: '700',
                          color: '#667eea'
                        }}>
                          {count}
                        </span>
                      </div>
                      <div style={{
                        width: '100%',
                        height: '8px',
                        background: '#222',
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${percentage}%`,
                          height: '100%',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          transition: 'width 0.3s'
                        }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        <section id="reviews" style={{ padding: '6rem 2rem', background: '#111' }}>
          <h2 className="section-title">Client Reviews</h2>

          {reviews.length > 0 ? (
            <div
              style={{ position: 'relative', maxWidth: '800px', margin: '0 auto'  }}
              onMouseEnter={() => setIsReviewPaused(true)}
              onMouseLeave={() => setIsReviewPaused(false)}
            >
              {/* Carousel Container */}
              <div style={{ overflow: 'hidden', borderRadius: '12px'}}>
                <div style={{
                  display: 'flex',
                  transition: 'transform 0.5s ease-in-out',
                  transform: `translateX(-${currentReviewIndex * 100}%)`

                }}>
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      style={{
                        minWidth: '100%',
                        padding: '3rem 2rem',
                        background: 'rgba(255, 255, 255, 0.02)',
                        borderRadius: '12px',
                        textAlign: 'center',
                        alignContent: 'center',
                      }}
                    >
                      <p style={{
                        fontStyle: 'italic',
                        color: '#e5e5e5',
                        fontSize: '1.1rem',
                        lineHeight: '1.8',
                        maxWidth: '600px',
                        margin: '0 auto 1.5rem'
                      }}>
                        "{review.message}"
                      </p>
                      <p style={{ fontSize: '0.95rem', color: '#888' }}>
                        - {review.name}  {review.work_period}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dots Indicator */}
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '0.5rem',
                marginTop: '2rem'
              }}>
                {reviews.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToReview(index)}
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      border: 'none',
                      background: currentReviewIndex === index ? '#667eea' : '#333',
                      cursor: 'pointer',
                      transition: 'background 0.3s'
                    }}
                  />
                ))}
              </div>
            </div>
          ) : (
            <p style={{ textAlign: 'center', color: '#888' }}>No reviews yet.</p>
          )}

          <div style={{ maxWidth: '600px', margin: '3rem auto 0' }}>
            <h3 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Share Your Experience</h3>
            <form onSubmit={handleReviewSubmit} style={{ background: '#0a0a0a', padding: '2rem', borderRadius: '12px', border: '1px solid #222' }}>
              <input
                type="text"
                placeholder="Your Name"
                value={reviewForm.name}
                onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  marginBottom: '1rem',
                  background: '#111',
                  border: '1px solid #333',
                  borderRadius: '8px',
                  color: '#e5e5e5',
                  fontSize: '1rem'
                }}
              />
              <input
                type="text"
                placeholder="When you worked with me (e.g., Project X - 2023)"
                value={reviewForm.work_period}
                onChange={(e) => setReviewForm({ ...reviewForm, work_period: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  marginBottom: '1rem',
                  background: '#111',
                  border: '1px solid #333',
                  borderRadius: '8px',
                  color: '#e5e5e5',
                  fontSize: '1rem'
                }}
              />
              <textarea
                placeholder="Your review"
                value={reviewForm.message}
                onChange={(e) => setReviewForm({ ...reviewForm, message: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  marginBottom: '1rem',
                  background: '#111',
                  border: '1px solid #333',
                  borderRadius: '8px',
                  color: '#e5e5e5',
                  fontSize: '1rem',
                  minHeight: '100px',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={reviewSubmitStatus === 'sending'}
                style={{ width: '100%' }}
              >
                {reviewSubmitStatus === 'sending' ? 'Submitting...' : 'Submit Review'}
              </button>

              {reviewSubmitStatus === 'success' && (
                <p style={{ color: '#4ade80', marginTop: '1rem', textAlign: 'center' }}>
                  Thank you! Your review is pending approval and will appear soon.
                </p>
              )}
              {reviewSubmitStatus === 'error' && (
                <p style={{ color: '#ff4444', marginTop: '1rem', textAlign: 'center' }}>
                  Failed to submit review. Please try again.
                </p>
              )}
              {reviewSubmitStatus === 'duplicate' && (
                <p style={{ color: '#ff4444', marginTop: '1rem', textAlign: 'center' }}>
                  You have already submitted a review. Only one review per person is allowed.
                </p>
              )}
            </form>
          </div>
        </section>

        <section className="contact" id="contact">
          <h2 className="section-title">Get In Touch</h2>
          <p className="contact-text">Let's work together on your next project</p>
          <a href={`mailto:${SITE_CONFIG.email}`} className="btn btn-primary">Contact Me</a>
        </section>
      </main>

      <footer className="footer">
        <p>&copy; 2025 Portfolio. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default Home
