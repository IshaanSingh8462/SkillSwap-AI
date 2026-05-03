import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

function StatCard({ icon, label, value, color }) {
  return (
    <div className="card flex items-center space-x-4">
      <div className={`text-4xl p-3 rounded-xl ${color}`}>{icon}</div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  )
}

function Dashboard({ user }) {
  const [stats, setStats] = useState(null)
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      axios.get('/stats'),
      axios.get('/sessions/my-sessions')
    ]).then(([statsRes, sessionsRes]) => {
      setStats(statsRes.data)
      setSessions(sessionsRes.data.filter(s => s.status === 'scheduled').slice(0, 3))
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-64 mt-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user.full_name.split(' ')[0]}! 👋
        </h1>
        <p className="text-gray-600 mt-1">Here's what's happening on your SkillSwap journey</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="💎" label="Credits" value={user.credits} color="bg-blue-50" />
        <StatCard icon="⭐" label="Your Rating" value={user.rating > 0 ? user.rating.toFixed(1) : 'New'} color="bg-yellow-50" />
        <StatCard icon="🎓" label="Sessions Taught" value={user.total_sessions_taught} color="bg-green-50" />
        <StatCard icon="📖" label="Sessions Learned" value={user.total_sessions_learned} color="bg-purple-50" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upcoming Sessions */}
        <div className="lg:col-span-2 card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Upcoming Sessions</h2>
            <Link to="/sessions" className="text-primary-600 hover:underline text-sm font-medium">
              View all →
            </Link>
          </div>

          {sessions.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-gray-400 text-5xl mb-3">📅</p>
              <p className="text-gray-500">No upcoming sessions</p>
              <Link to="/marketplace" className="mt-3 inline-block btn-primary text-sm">
                Find a Teacher
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.map(session => (
                <div key={session.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-lg">
                      📚
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{session.skill_name}</p>
                      <p className="text-sm text-gray-500">{formatDate(session.scheduled_time)}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                    Scheduled
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link to="/marketplace" className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-xl transition-colors group">
                <span className="text-2xl">🔍</span>
                <div>
                  <p className="font-medium text-gray-900 group-hover:text-primary-600">Find a Teacher</p>
                  <p className="text-xs text-gray-500">Browse skill marketplace</p>
                </div>
              </Link>
              <Link to="/courses" className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-xl transition-colors group">
                <span className="text-2xl">🤖</span>
                <div>
                  <p className="font-medium text-gray-900 group-hover:text-primary-600">Generate Curriculum</p>
                  <p className="text-xs text-gray-500">AI-powered learning path</p>
                </div>
              </Link>
              <Link to="/profile" className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-xl transition-colors group">
                <span className="text-2xl">➕</span>
                <div>
                  <p className="font-medium text-gray-900 group-hover:text-primary-600">Add Your Skills</p>
                  <p className="text-xs text-gray-500">Start earning credits</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Platform Stats */}
          {stats && (
            <div className="card bg-gradient-to-br from-primary-600 to-primary-700 text-white">
              <h3 className="font-bold mb-3">Platform Stats</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-primary-200">Total Users</span>
                  <span className="font-bold">{stats.total_users.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-primary-200">Skills Listed</span>
                  <span className="font-bold">{stats.total_skills.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-primary-200">Sessions Completed</span>
                  <span className="font-bold">{stats.completed_sessions.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Credit Info Banner */}
      {user.credits < 3 && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-semibold text-amber-800">Running low on credits!</p>
              <p className="text-sm text-amber-600">You have {user.credits} credit(s) left. Teach a skill to earn more.</p>
            </div>
          </div>
          <Link to="/profile" className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 text-sm font-medium">
            Add Skill
          </Link>
        </div>
      )}
    </div>
  )
}

export default Dashboard
