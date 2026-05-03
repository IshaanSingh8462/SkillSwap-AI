import { useState, useEffect } from 'react'
import axios from 'axios'

const CATEGORIES = ['Programming', 'Web Development', 'Design', 'AI/ML', 'Data Science', 'Marketing', 'Backend', 'Analytics', 'Database', 'Other']
const LEVELS = ['beginner', 'intermediate', 'advanced', 'expert']

function AddSkillModal({ onClose, onAdded }) {
  const [form, setForm] = useState({ name: '', category: 'Programming', proficiency_level: 'intermediate', can_teach: false, wants_to_learn: false, description: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    if (!form.name) return
    setLoading(true)
    setError('')
    try {
      const res = await axios.post('/skills', form)
      onAdded(res.data)
      onClose()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add skill')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full">
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-xl font-bold">Add a Skill</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>

        {error && <div className="bg-red-50 text-red-700 border border-red-200 p-3 rounded-lg text-sm mb-4">{error}</div>}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Skill Name</label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="input"
              placeholder="e.g. Python, Figma, SQL..."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="input">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Proficiency</label>
              <select value={form.proficiency_level} onChange={e => setForm({ ...form, proficiency_level: e.target.value })} className="input">
                {LEVELS.map(l => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="input"
              rows="2"
              placeholder="Brief description of your experience..."
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.can_teach}
                onChange={e => setForm({ ...form, can_teach: e.target.checked })}
                className="w-4 h-4 text-primary-600 rounded"
              />
              <span className="text-sm font-medium text-gray-700">🎓 I can teach this skill (earn credits)</span>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.wants_to_learn}
                onChange={e => setForm({ ...form, wants_to_learn: e.target.checked })}
                className="w-4 h-4 text-primary-600 rounded"
              />
              <span className="text-sm font-medium text-gray-700">📚 I want to improve this skill</span>
            </label>
          </div>
        </div>

        <div className="flex space-x-3 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleSubmit} disabled={loading || !form.name} className="btn-primary flex-1 disabled:opacity-50">
            {loading ? 'Adding...' : 'Add Skill'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Profile({ user, setUser }) {
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddSkill, setShowAddSkill] = useState(false)
  const [activeTab, setActiveTab] = useState('teaching')

  useEffect(() => {
    axios.get('/skills/my-skills')
      .then(res => setSkills(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const teachingSkills = skills.filter(s => s.can_teach)
  const learningSkills = skills.filter(s => s.wants_to_learn)

  const levelBadge = {
    beginner: 'bg-green-100 text-green-700',
    intermediate: 'bg-yellow-100 text-yellow-700',
    advanced: 'bg-orange-100 text-orange-700',
    expert: 'bg-red-100 text-red-700'
  }

  const avatarColors = ['from-blue-400 to-blue-600', 'from-purple-400 to-purple-600', 'from-green-400 to-green-600', 'from-orange-400 to-orange-600']
  const avatarColor = avatarColors[user.id % avatarColors.length]

  if (loading) return (
    <div className="flex items-center justify-center min-h-64 mt-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
          <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${avatarColor} flex items-center justify-center text-white text-3xl font-bold`}>
            {user.full_name[0]}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{user.full_name}</h1>
            <p className="text-gray-500">@{user.username}</p>
            {user.bio && <p className="text-gray-600 mt-2 text-sm">{user.bio}</p>}
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-primary-600">{user.credits}</p>
              <p className="text-xs text-gray-500">Credits</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">{user.total_sessions_taught}</p>
              <p className="text-xs text-gray-500">Taught</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">{user.total_sessions_learned}</p>
              <p className="text-xs text-gray-500">Learned</p>
            </div>
          </div>
        </div>

        {/* Rating */}
        {user.rating > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center space-x-2">
            <div className="flex">
              {[1,2,3,4,5].map(star => (
                <span key={star} className={star <= Math.round(user.rating) ? 'text-yellow-400' : 'text-gray-300'}>★</span>
              ))}
            </div>
            <span className="text-sm font-semibold">{user.rating.toFixed(1)}</span>
            <span className="text-sm text-gray-500">overall rating</span>
          </div>
        )}
      </div>

      {/* Skills Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">My Skills</h2>
          <button
            onClick={() => setShowAddSkill(true)}
            className="btn-primary flex items-center space-x-2 text-sm"
          >
            <span>+</span>
            <span>Add Skill</span>
          </button>
        </div>

        <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
          <button
            onClick={() => setActiveTab('teaching')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2 ${
              activeTab === 'teaching' ? 'bg-white shadow' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span>🎓</span>
            <span>Teaching ({teachingSkills.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('learning')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2 ${
              activeTab === 'learning' ? 'bg-white shadow' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span>📚</span>
            <span>Learning ({learningSkills.length})</span>
          </button>
        </div>

        {(activeTab === 'teaching' ? teachingSkills : learningSkills).length === 0 ? (
          <div className="text-center py-10">
            <p className="text-4xl mb-3">{activeTab === 'teaching' ? '🎓' : '📚'}</p>
            <p className="text-gray-500 mb-4">
              {activeTab === 'teaching'
                ? 'No teaching skills yet. Add skills you can teach to earn credits!'
                : 'No learning goals yet. Add skills you want to improve!'}
            </p>
            <button onClick={() => setShowAddSkill(true)} className="btn-primary text-sm">
              + Add Skill
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {(activeTab === 'teaching' ? teachingSkills : learningSkills).map(skill => (
              <div key={skill.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-primary-300 transition-colors">
                <div>
                  <p className="font-semibold text-gray-900">{skill.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{skill.category}</p>
                  {skill.description && <p className="text-xs text-gray-500 mt-1">{skill.description}</p>}
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${levelBadge[skill.proficiency_level] || 'bg-gray-100 text-gray-700'}`}>
                  {skill.proficiency_level}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Business Model section */}
      <div className="mt-6 card bg-gradient-to-br from-gray-900 to-gray-800 text-white">
        <h3 className="font-bold text-lg mb-4">💰 How You Can Earn</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white bg-opacity-10 rounded-xl p-4">
            <p className="text-2xl mb-2">🎓</p>
            <p className="font-semibold">Teach Skills</p>
            <p className="text-sm text-gray-300 mt-1">Earn 1 credit per hour of teaching</p>
          </div>
          <div className="bg-white bg-opacity-10 rounded-xl p-4">
            <p className="text-2xl mb-2">⭐</p>
            <p className="font-semibold">Get Rated</p>
            <p className="text-sm text-gray-300 mt-1">Higher ratings unlock premium status</p>
          </div>
          <div className="bg-white bg-opacity-10 rounded-xl p-4">
            <p className="text-2xl mb-2">🏆</p>
            <p className="font-semibold">Get Certified</p>
            <p className="text-sm text-gray-300 mt-1">Verified badges boost your profile</p>
          </div>
        </div>
      </div>

      {showAddSkill && (
        <AddSkillModal
          onClose={() => setShowAddSkill(false)}
          onAdded={(skill) => setSkills(prev => [skill, ...prev])}
        />
      )}
    </div>
  )
}

export default Profile
