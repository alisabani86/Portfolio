import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

function Reviews() {
  const [reviews, setReviews] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    work_period: '',
    message: '',
    approved: false
  })
  const [editId, setEditId] = useState(null)

  useEffect(() => {
    fetchReviews()
  }, [])

  const fetchReviews = async () => {
    const { data } = await supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false })
    setReviews(data || [])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (editId) {
      await supabase
        .from('reviews')
        .update(formData)
        .eq('id', editId)
    } else {
      await supabase
        .from('reviews')
        .insert([formData])
    }

    setFormData({ name: '', work_period: '', message: '', approved: false })
    setEditId(null)
    setShowForm(false)
    fetchReviews()
  }

  const handleEdit = (review) => {
    setFormData({
      name: review.name,
      work_period: review.work_period,
      message: review.message,
      approved: review.approved || false
    })
    setEditId(review.id)
    setShowForm(true)
  }

  const handleApprove = async (id, currentStatus) => {
    await supabase
      .from('reviews')
      .update({ approved: !currentStatus })
      .eq('id', id)
    fetchReviews()
  }

  const handleDelete = async (id) => {
    if (confirm('Delete this review?')) {
      await supabase.from('reviews').delete().eq('id', id)
      fetchReviews()
    }
  }

  const approvedCount = reviews.filter(r => r.approved).length
  const pendingCount = reviews.filter(r => !r.approved).length

  return (
    <div className="crud-section">
      <div className="crud-header">
        <div>
          <h2>Reviews</h2>
          <p style={{ color: '#888', fontSize: '0.9rem' }}>
            {approvedCount} approved · {pendingCount} pending approval
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : '+ Add Review'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="crud-form">
          <input
            type="text"
            placeholder="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="When you worked with me (e.g., Project X - 2023, Contract Work - June 2024)"
            value={formData.work_period}
            onChange={(e) => setFormData({ ...formData, work_period: e.target.value })}
            required
          />
          <textarea
            placeholder="Review message"
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            required
            style={{ minHeight: '100px' }}
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#e5e5e5' }}>
            <input
              type="checkbox"
              checked={formData.approved}
              onChange={(e) => setFormData({ ...formData, approved: e.target.checked })}
            />
            Approved (visible to public)
          </label>
          <button type="submit" className="btn-primary">
            {editId ? 'Update' : 'Create'} Review
          </button>
        </form>
      )}

      <div className="crud-list">
        {reviews.map((review) => (
          <div key={review.id} className="crud-item">
            <div style={{ flex: 1 }}>
              <h3>
                {review.name}
                {review.approved ? (
                  <span style={{ marginLeft: '0.5rem', fontSize: '0.8rem', color: '#4ade80' }}>✓ Approved</span>
                ) : (
                  <span style={{ marginLeft: '0.5rem', fontSize: '0.8rem', color: '#888' }}>⏳ Pending</span>
                )}
              </h3>
              <p><strong>Period:</strong> {review.work_period}</p>
              <p style={{ marginTop: '0.5rem' }}>{review.message}</p>
              <small style={{ color: '#666' }}>{new Date(review.created_at).toLocaleDateString()}</small>
            </div>
            <div className="crud-actions">
              <button
                onClick={() => handleApprove(review.id, review.approved)}
                style={{ background: review.approved ? '#888' : '#4ade80' }}
              >
                {review.approved ? 'Unapprove' : 'Approve'}
              </button>
              <button onClick={() => handleEdit(review)}>Edit</button>
              <button onClick={() => handleDelete(review.id)} className="btn-delete">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Reviews
