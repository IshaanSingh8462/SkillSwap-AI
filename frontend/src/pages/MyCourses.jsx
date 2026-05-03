import { useState, useEffect } from 'react'
import axios from 'axios'

const LEVELS = ['beginner', 'intermediate', 'advanced', 'expert']

function GenerateCurriculumModal({ onClose, onGenerated }) {
  const [form, setForm] = useState({ skill_name: '', current_level: 'beginner', target_level: 'intermediate', duration_weeks: 4 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    if (!form.skill_name) return
    setLoading(true)
    setError('')
    try {
      const res = await axios.post('/ai/generate-curriculum', form)
      onGenerated(res.data)
      onClose()
    } catch (err) {
      setError(err.response?.data?.detail || 'Generation failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-xl font-bold">🤖 Generate AI Curriculum</h3>
            <p className="text-sm text-gray-500 mt-1">Powered by Llama 3.2 (local AI)</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>

        {error && <div className="bg-red-50 text-red-700 border border-red-200 p-3 rounded-lg text-sm mb-4">{error}</div>}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Skill to Learn</label>
            <input
              type="text"
              value={form.skill_name}
              onChange={e => setForm({ ...form, skill_name: e.target.value })}
              className="input"
              placeholder="e.g. Python, Machine Learning, React..."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Level</label>
              <select value={form.current_level} onChange={e => setForm({ ...form, current_level: e.target.value })} className="input">
                {LEVELS.map(l => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target Level</label>
              <select value={form.target_level} onChange={e => setForm({ ...form, target_level: e.target.value })} className="input">
                {LEVELS.map(l => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (weeks)</label>
            <select value={form.duration_weeks} onChange={e => setForm({ ...form, duration_weeks: parseInt(e.target.value) })} className="input">
              {[2, 4, 6, 8, 12].map(w => <option key={w} value={w}>{w} weeks</option>)}
            </select>
          </div>
        </div>

        {loading && (
          <div className="mt-4 p-4 bg-purple-50 rounded-xl text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-2"></div>
            <p className="text-sm text-purple-700 font-medium">AI is crafting your personalized curriculum...</p>
            <p className="text-xs text-purple-500 mt-1">This may take up to 30 seconds</p>
          </div>
        )}

        <div className="flex space-x-3 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleSubmit} disabled={loading || !form.skill_name} className="btn-primary flex-1 disabled:opacity-50">
            {loading ? 'Generating...' : '✨ Generate'}
          </button>
        </div>
      </div>
    </div>
  )
}

function WeekCard({ week }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center space-x-3">
          <span className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-sm font-bold">
            {week.week}
          </span>
          <span className="font-semibold text-gray-900 text-left">{week.theme}</span>
        </div>
        <div className="flex items-center space-x-3">
          <span className="text-sm text-gray-500">{week.estimated_hours}h</span>
          <span className="text-gray-400">{open ? '▲' : '▼'}</span>
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4 border-t border-gray-100 space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mt-3 mb-2">🎯 Objectives</h4>
            <ul className="space-y-1">
              {week.objectives?.map((obj, i) => (
                <li key={i} className="text-sm text-gray-600 flex items-start space-x-2">
                  <span className="text-green-500 mt-0.5">✓</span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-2">📋 Topics</h4>
            <div className="flex flex-wrap gap-2">
              {week.topics?.map((topic, i) => (
                <span key={i} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">{topic}</span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-2">🛠️ Practice Projects</h4>
            <ul className="space-y-1">
              {week.practice_projects?.map((proj, i) => (
                <li key={i} className="text-sm text-gray-600 flex items-start space-x-2">
                  <span className="text-purple-400">→</span>
                  <span>{proj}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}

function CourseCard({ course }) {
  const [expanded, setExpanded] = useState(false)

  const statusColor = {
    active: 'bg-green-100 text-green-700',
    completed: 'bg-blue-100 text-blue-700',
    paused: 'bg-yellow-100 text-yellow-700'
  }

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="text-lg font-bold text-gray-900">{course.skill_name}</h3>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[course.status] || 'bg-gray-100 text-gray-600'}`}>
              {course.status}
            </span>
          </div>
          <p className="text-sm text-gray-500">
            {course.current_level} → {course.target_level} · {course.duration_weeks} weeks
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-primary-600">{course.progress}%</p>
          <p className="text-xs text-gray-500">complete</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
        <div
          className="bg-primary-600 h-2 rounded-full transition-all"
          style={{ width: `${course.progress}%` }}
        />
      </div>

      {/* Curriculum overview */}
      {course.curriculum?.overview && (
        <p className="text-sm text-gray-600 mb-4">{course.curriculum.overview}</p>
      )}

      {/* Milestones */}
      {course.curriculum?.milestones && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Milestones</h4>
          <div className="space-y-1">
            {course.curriculum.milestones.map((m, i) => (
              <div key={i} className="flex items-center space-x-2">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                  course.progress > (i / course.curriculum.milestones.length) * 100
                    ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {course.progress > (i / course.curriculum.milestones.length) * 100 ? '✓' : i + 1}
                </span>
                <span className="text-sm text-gray-600">{m}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weekly breakdown toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full py-2 text-sm text-primary-600 font-medium hover:bg-primary-50 rounded-lg transition-colors"
      >
        {expanded ? 'Hide Weekly Breakdown ▲' : 'View Weekly Breakdown ▼'}
      </button>

      {expanded && course.curriculum?.weeks && (
        <div className="mt-4 space-y-3">
          {course.curriculum.weeks.map((week) => (
            <WeekCard key={week.week} week={week} />
          ))}
        </div>
      )}
    </div>
  )
}

function MyCourses({ user }) {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showGenerate, setShowGenerate] = useState(false)

  useEffect(() => {
    axios.get('/courses/my-courses')
      .then(res => setCourses(res.data))
      .catch(err => {
        console.error('Failed to load courses:', err)
        setCourses([])
      })
      .finally(() => setLoading(false))
  }, [])

  const handleGenerated = (newCourse) => {
    setCourses(prev => [newCourse, ...prev])
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-64 mt-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Courses</h1>
          <p className="text-gray-600 mt-1">AI-generated personalized curricula</p>
        </div>
        <button
          onClick={() => setShowGenerate(true)}
          className="flex items-center space-x-2 btn-primary"
        >
          <span>✨</span>
          <span>Generate Curriculum</span>
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-16 card">
          <p className="text-6xl mb-4">🤖</p>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No courses yet</h3>
          <p className="text-gray-500 mb-6">Generate a personalized AI curriculum to start your learning journey</p>
          <button onClick={() => setShowGenerate(true)} className="btn-primary">
            ✨ Generate Your First Curriculum
          </button>

          <div className="mt-8 grid grid-cols-3 gap-4 text-center">
            {[
              { icon: '🎯', label: 'Personalized', desc: 'Tailored to your level' },
              { icon: '⚡', label: 'AI-Powered', desc: 'Generated by Llama 3.2' },
              { icon: '📈', label: 'Progressive', desc: 'Week-by-week structure' }
            ].map(({ icon, label, desc }) => (
              <div key={label} className="p-3">
                <div className="text-3xl mb-2">{icon}</div>
                <p className="text-sm font-semibold">{label}</p>
                <p className="text-xs text-gray-500 mt-1">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {courses.map(course => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}

      {showGenerate && (
        <GenerateCurriculumModal
          onClose={() => setShowGenerate(false)}
          onGenerated={handleGenerated}
        />
      )}
    </div>
  )
}

export default MyCourses
