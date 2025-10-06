import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

function Categories() {
  const [categories, setCategories] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: ''
  })
  const [editId, setEditId] = useState(null)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('created_at', { ascending: false })
    setCategories(data || [])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (editId) {
      await supabase
        .from('categories')
        .update(formData)
        .eq('id', editId)
    } else {
      await supabase
        .from('categories')
        .insert([formData])
    }

    setFormData({ name: '', slug: '', description: '' })
    setEditId(null)
    setShowForm(false)
    fetchCategories()
  }

  const handleEdit = (category) => {
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || ''
    })
    setEditId(category.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (confirm('Delete this category?')) {
      await supabase.from('categories').delete().eq('id', id)
      fetchCategories()
    }
  }

  return (
    <div className="crud-section">
      <div className="crud-header">
        <h2>Categories</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : '+ Add Category'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="crud-form">
          <input
            type="text"
            placeholder="Category Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Slug (URL-friendly, e.g., web-development)"
            value={formData.slug}
            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
            required
          />
          <textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <button type="submit" className="btn-primary">
            {editId ? 'Update' : 'Create'} Category
          </button>
        </form>
      )}

      <div className="crud-list">
        {categories.map((category) => (
          <div key={category.id} className="crud-item">
            <div>
              <h3>{category.name}</h3>
              <p><strong>Slug:</strong> {category.slug}</p>
              {category.description && <p>{category.description}</p>}
            </div>
            <div className="crud-actions">
              <button onClick={() => handleEdit(category)}>Edit</button>
              <button onClick={() => handleDelete(category.id)} className="btn-delete">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Categories
