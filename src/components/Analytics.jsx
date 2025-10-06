import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

function Analytics() {
  const [visits, setVisits] = useState([])
  const [dailyStats, setDailyStats] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    setLoading(true)

    // Fetch recent visits
    const { data: visitsData } = await supabase
      .from('visits')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)

    // Fetch daily stats
    const { data: statsData } = await supabase
      .from('daily_stats')
      .select('*')
      .order('date', { ascending: false })
      .limit(30)

    setVisits(visitsData || [])
    setDailyStats(statsData || [])
    setLoading(false)
  }

  const totalVisits = visits.length

  if (loading) {
    return (
      <div className="crud-section">
        <h2>Analytics</h2>
        <p style={{ color: '#888' }}>Loading analytics...</p>
      </div>
    )
  }

  return (
    <div className="crud-section">
      <h2>Analytics</h2>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ background: '#111', padding: '1.5rem', borderRadius: '12px', border: '1px solid #222' }}>
          <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Total Visits</p>
          <h3 style={{ fontSize: '2rem', color: '#667eea' }}>{totalVisits}</h3>
        </div>
        <div style={{ background: '#111', padding: '1.5rem', borderRadius: '12px', border: '1px solid #222' }}>
          <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Daily Stats Records</p>
          <h3 style={{ fontSize: '2rem', color: '#667eea' }}>{dailyStats.length}</h3>
        </div>
      </div>

      {/* Recent Visits */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Recent Visits</h3>
        <div className="crud-list">
          {visits.slice(0, 20).map((visit) => (
            <div key={visit.id} className="crud-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
              <div style={{ width: '100%' }}>
                <p><strong>Page:</strong> {visit.page_path}</p>
                <p style={{ fontSize: '0.9rem', color: '#888' }}>
                  <strong>Device:</strong> {visit.device_type || 'Unknown'} |
                  <strong> Browser:</strong> {visit.browser || 'Unknown'} |
                  <strong> OS:</strong> {visit.os || 'Unknown'}
                </p>
                {visit.country && (
                  <p style={{ fontSize: '0.9rem', color: '#888' }}>
                    <strong>Location:</strong> {visit.city ? `${visit.city}, ` : ''}{visit.country}
                  </p>
                )}
                {visit.referrer && (
                  <p style={{ fontSize: '0.85rem', color: '#666' }}>
                    <strong>Referrer:</strong> {visit.referrer}
                  </p>
                )}
                <p style={{ fontSize: '0.85rem', color: '#666' }}>
                  {new Date(visit.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Stats */}
      {dailyStats.length > 0 && (
        <div>
          <h3 style={{ marginBottom: '1rem' }}>Daily Statistics</h3>
          <div className="crud-list">
            {dailyStats.map((stat) => (
              <div key={stat.id} className="crud-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <div style={{ width: '100%' }}>
                  <h4>{new Date(stat.date).toLocaleDateString()}</h4>
                  <p><strong>Total Visits:</strong> {stat.total_visits}</p>
                  <p><strong>Unique Visitors:</strong> {stat.unique_visitors}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Analytics
