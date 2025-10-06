import { useState } from 'react'
import { supabase } from '../lib/supabase'
import Projects from '../components/Projects'
import Categories from '../components/Categories'
import Reviews from '../components/Reviews'
import Analytics from '../components/Analytics'

function Dashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState('projects')

  const handleLogout = async () => {
    await supabase.auth.signOut()
    onLogout()
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <button onClick={handleLogout} className="btn-logout">Logout</button>
      </div>

      <div className="dashboard-tabs">
        <button
          className={activeTab === 'projects' ? 'active' : ''}
          onClick={() => setActiveTab('projects')}
        >
          Projects
        </button>
        <button
          className={activeTab === 'categories' ? 'active' : ''}
          onClick={() => setActiveTab('categories')}
        >
          Categories
        </button>
        <button
          className={activeTab === 'reviews' ? 'active' : ''}
          onClick={() => setActiveTab('reviews')}
        >
          Reviews
        </button>
        <button
          className={activeTab === 'analytics' ? 'active' : ''}
          onClick={() => setActiveTab('analytics')}
        >
          Analytics
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'projects' && <Projects />}
        {activeTab === 'categories' && <Categories />}
        {activeTab === 'reviews' && <Reviews />}
        {activeTab === 'analytics' && <Analytics />}
      </div>
    </div>
  )
}

export default Dashboard
