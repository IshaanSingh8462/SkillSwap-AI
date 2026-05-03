import { useState, useEffect } from 'react'
import axios from 'axios'

const CATEGORIES = ['All', 'Programming', 'Web Development', 'Design', 'AI/ML', 'Data Science', 'Marketing', 'Backend', 'Analytics', 'Database']
const LEVELS = ['beginner', 'intermediate', 'advanced']

function StarRating({ rating }) {
  return (
    <div className="flex items-center space-x-1">
      {[1,2,3,4,5].map(star => (
        <span key={star} className={`text-sm ${star <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
      ))}
      <span className="text-sm text-gray-600 ml-1">{rating > 0 ? rating.toFixed(1) : 'New'}</span>
    </div>
  )
}

function BookSessionModal({ skill, onClose, onBook }) {
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [loading, setLoading] = useState(false)
  const [booked, setBooked] = useState(false)

  const handleBook = async () => {
    if (!selectedDate || !selectedTime) return
    setLoading(true)
    try {
      const scheduledTime = new Date(`${selectedDate}T${selectedTime}`)
      await onBook(skill.user_id, skill.name, scheduledTime)
      setBooked(true)
    } catch (err) {
      alert(err.response?.data?.detail || 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  if (booked) return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h3 className="text-2xl font-bold mb-2">Session Booked!</h3>
        <p className="text-gray-600 mb-6">Your session has been scheduled. 1 credit will be deducted upon completion.</p>
        <button onClick={onClose} className="btn-primary w-full">Go to Sessions</button>
      </div>
    </div>
  )

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-xl font-bold">Book a Session</h3>
            <p className="text-gray-600 mt-1">{skill.name} with {skill.teacher_name}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Time</label>
            <select value={selectedTime} onChange={e => setSelectedTime(e.target.value)} className="input">
              <option value="">Choose a time...</option>
              {['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800">
            💎 Cost: <strong>1 credit</strong> per hour session
          </div>
        </div>

        <div className="flex space-x-3 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button
            onClick={handleBook}
            disabled={loading || !selectedDate || !selectedTime}
            className="btn-primary flex-1 disabled:opacity-50"
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </div>
    </div>
  )
}

function AIMatchModal({ onClose }) {
  const [skillName, setSkillName] = useState('')
  const [level, setLevel] = useState('beginner')
  const [matches, setMatches] = useState(null)
  const [loading, setLoading] = useState(false)

  const findMatches = async () => {
    if (!skillName) return
    setLoading(true)
    try {
      const res = await axios.post('/ai/match-teacher', { skill_name: skillName, student_level: level })
      setMatches(res.data)
    } catch (err) {
      alert('Matching failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-xl font-bold">🤖 AI Teacher Matching</h3>
            <p className="text-gray-600 text-sm mt-1">Find your perfect teacher with AI</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>

        <div className="space-y-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">What do you want to learn?</label>
            <input
              type="text"
              value={skillName}
              onChange={e => setSkillName(e.target.value)}
              className="input"
              placeholder="e.g. Python, React, Machine Learning..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Your current level</label>
            <select value={level} onChange={e => setLevel(e.target.value)} className="input">
              {LEVELS.map(l => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
            </select>
          </div>
          <button
            onClick={findMatches}
            disabled={loading || !skillName}
            className="w-full btn-primary disabled:opacity-50"
          >
            {loading ? '🤖 AI Matching...' : '🔍 Find Best Matches'}
          </button>
        </div>

        {matches && (
          <div>
            <h4 className="font-semibold text-gray-700 mb-3">Top Matches for you:</h4>
            {matches.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No teachers found for this skill yet.</p>
            ) : (
              <div className="space-y-3">
                {matches.map((match, i) => (
                  <div key={match.user_id} className="border border-gray-200 rounded-xl p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold">
                          {match.full_name[0]}
                        </div>
                        <div>
                          <p className="font-semibold">{match.full_name}</p>
                          <StarRating rating={match.rating} />
                        </div>
                      </div>
                      <span className="text-lg font-bold text-primary-600">#{i + 1}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {match.reasons.map((reason, ri) => (
                        <span key={ri} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full">
                          {reason}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 text-sm text-gray-500">
                      Match Score: <span className="font-semibold text-primary-600">{match.match_score.toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function Marketplace({ user }) {
  const [skills, setSkills] = useState([])
  const [filtered, setFiltered] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [bookingSkill, setBookingSkill] = useState(null)
  const [showAIMatch, setShowAIMatch] = useState(false)

  useEffect(() => {
    axios.get('/skills/marketplace')
      .then(res => {
        setSkills(res.data)
        setFiltered(res.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    let result = skills
    if (selectedCategory !== 'All') {
      result = result.filter(s => s.category === selectedCategory)
    }
    if (search) {
      result = result.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.category.toLowerCase().includes(search.toLowerCase())
      )
    }
    setFiltered(result)
  }, [selectedCategory, search, skills])

  const handleBook = async (teacherId, skillName, scheduledTime) => {
    await axios.post('/sessions', {
      teacher_id: teacherId,
      skill_name: skillName,
      scheduled_time: scheduledTime.toISOString(),
      duration_minutes: 60
    })
  }

  const levelColor = {
    beginner: 'bg-green-100 text-green-700',
    intermediate: 'bg-yellow-100 text-yellow-700',
    advanced: 'bg-orange-100 text-orange-700',
    expert: 'bg-red-100 text-red-700'
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-64 mt-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Skill Marketplace</h1>
          <p className="text-gray-600 mt-1">{filtered.length} skills available to learn</p>
        </div>
        <button
          onClick={() => setShowAIMatch(true)}
          className="flex items-center space-x-2 px-5 py-2 bg-gradient-to-r from-purple-600 to-primary-600 text-white rounded-xl font-medium hover:opacity-90 transition-opacity shadow"
        >
          <span>🤖</span>
          <span>AI Match Me</span>
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search skills..."
          className="input flex-1"
        />
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === cat
                ? 'bg-primary-600 text-white'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Skills Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-5xl mb-3">🔍</p>
          <p className="text-xl font-semibold text-gray-700">No skills found</p>
          <p className="text-gray-500 mt-1">Try a different search or category</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(skill => (
            <div key={skill.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{skill.name}</h3>
                  <p className="text-sm text-gray-500">{skill.category}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${levelColor[skill.proficiency_level] || 'bg-gray-100 text-gray-700'}`}>
                  {skill.proficiency_level}
                </span>
              </div>

              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{skill.description || `Expert in ${skill.name}`}</p>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-bold">
                    {(skill.teacher_name || 'T')[0].toUpperCase()}
                  </div>
                  <span className="text-sm text-gray-700">{skill.teacher_name || `Teacher #${skill.user_id}`}</span>
                </div>
                <button
                  onClick={() => setBookingSkill({ ...skill, teacher_name: skill.teacher_name || `Teacher #${skill.user_id}` })}
                  disabled={user.credits < 1}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Book (1 💎)
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {bookingSkill && (
        <BookSessionModal
          skill={bookingSkill}
          onClose={() => setBookingSkill(null)}
          onBook={handleBook}
        />
      )}

      {showAIMatch && <AIMatchModal onClose={() => setShowAIMatch(false)} />}
    </div>
  )
}

export default Marketplace
