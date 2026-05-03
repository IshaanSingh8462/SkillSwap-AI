import { useState, useEffect } from 'react'
import axios from 'axios'

function Sessions({ user }) {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('upcoming')
  const [completing, setCompleting] = useState(null)
  const [completedId, setCompletedId] = useState(null)

  useEffect(() => {
    axios.get('/sessions/my-sessions')
      .then(res => setSessions(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const upcoming = sessions.filter(s => s.status === 'scheduled')
  const completed = sessions.filter(s => s.status === 'completed')
  const tabs = [
    { id: 'upcoming', label: 'Upcoming', count: upcoming.length },
    { id: 'completed', label: 'Completed', count: completed.length }
  ]

  const displayed = activeTab === 'upcoming' ? upcoming : completed

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })

  const handleComplete = async (sessionId) => {
    setCompleting(sessionId)
    try {
      await axios.patch(`/sessions/${sessionId}/complete`)
      setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, status: 'completed' } : s))
      setCompletedId(sessionId)
      setTimeout(() => setCompletedId(null), 3000)
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to complete session')
    } finally {
      setCompleting(null)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-64 mt-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Sessions</h1>
        <p className="text-gray-600 mt-1">Manage your teaching and learning sessions</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2 ${
              activeTab === tab.id
                ? 'bg-white shadow text-gray-900'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`px-2 py-0.5 rounded-full text-xs ${
              activeTab === tab.id ? 'bg-primary-100 text-primary-700' : 'bg-gray-200 text-gray-600'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {displayed.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-5xl mb-3">{activeTab === 'upcoming' ? '📅' : '✅'}</p>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            {activeTab === 'upcoming' ? 'No upcoming sessions' : 'No completed sessions'}
          </h3>
          <p className="text-gray-500">
            {activeTab === 'upcoming'
              ? 'Head to the marketplace to book your next session!'
              : 'Complete some sessions to see them here.'
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayed.map(session => {
            const isTeacher = session.teacher_id === user.id
            const isJustCompleted = completedId === session.id

            return (
              <div key={session.id} className={`card transition-all ${isJustCompleted ? 'border-green-400 bg-green-50' : ''}`}>
                {isJustCompleted && (
                  <div className="flex items-center space-x-2 mb-3 text-green-700">
                    <span>🎉</span>
                    <span className="text-sm font-semibold">Session completed! Credits transferred.</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                      isTeacher ? 'bg-green-100' : 'bg-blue-100'
                    }`}>
                      {isTeacher ? '🎓' : '📖'}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-bold text-gray-900">{session.skill_name}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          isTeacher ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {isTeacher ? 'Teaching' : 'Learning'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-0.5">{formatDate(session.scheduled_time)}</p>
                      <p className="text-sm text-gray-500">{session.duration_minutes} minutes</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    {session.status === 'scheduled' && (
                      <>
                        {session.meeting_link && (
                          <a
                            href={session.meeting_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 font-medium flex items-center space-x-1"
                          >
                            <span>🎥</span>
                            <span>Join</span>
                          </a>
                        )}
                        <button
                          onClick={() => handleComplete(session.id)}
                          disabled={completing === session.id}
                          className="px-4 py-2 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-900 font-medium disabled:opacity-50"
                        >
                          {completing === session.id ? 'Processing...' : '✓ Mark Complete'}
                        </button>
                      </>
                    )}

                    {session.status === 'completed' && (
                      <span className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg font-medium">
                        <span>✅</span>
                        <span>Completed</span>
                      </span>
                    )}
                  </div>
                </div>

                {session.status === 'scheduled' && (
                  <div className="mt-4 pt-4 border-t border-gray-100 flex items-center space-x-2 text-sm text-gray-500">
                    <span>💎</span>
                    <span>
                      {isTeacher
                        ? `You'll earn ${session.duration_minutes / 60} credit(s) when completed`
                        : `${session.duration_minutes / 60} credit(s) will be deducted when completed`
                      }
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Credit Economy Info */}
      <div className="mt-8 card bg-gradient-to-br from-primary-50 to-purple-50 border-primary-200">
        <h3 className="font-bold text-gray-900 mb-3">💡 How Credits Work</h3>
        <div className="grid sm:grid-cols-3 gap-4 text-sm">
          <div className="flex items-start space-x-2">
            <span className="text-2xl">🎓</span>
            <div>
              <p className="font-semibold text-gray-800">Teach</p>
              <p className="text-gray-600">Earn 1 credit per hour taught</p>
            </div>
          </div>
          <div className="flex items-start space-x-2">
            <span className="text-2xl">📚</span>
            <div>
              <p className="font-semibold text-gray-800">Learn</p>
              <p className="text-gray-600">Spend 1 credit per hour learned</p>
            </div>
          </div>
          <div className="flex items-start space-x-2">
            <span className="text-2xl">🔄</span>
            <div>
              <p className="font-semibold text-gray-800">Exchange</p>
              <p className="text-gray-600">Skills flow through the community</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sessions
