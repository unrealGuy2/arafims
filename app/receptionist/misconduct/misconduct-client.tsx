'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { AlertTriangle, Plus, Loader2 } from 'lucide-react'

interface Student {
  id: string
  matric_number: string
  full_name: string
}

interface Report {
  id: string
  category: string
  description: string
  status: string
  created_at: string
  student_name: string
}

interface Props {
  students: Student[]
  reports: Report[]
  hostelId: string
  reportedBy: string
}

const CATEGORY_OPTIONS = [
  { value: 'violence',       label: 'Violence'          },
  { value: 'noise',          label: 'Noise Disturbance' },
  { value: 'rule_violation', label: 'Rule Violation'    },
  { value: 'theft',          label: 'Theft'             },
  { value: 'other',          label: 'Other'             },
]

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  pending:   { label: 'Pending',   bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
  reviewed:  { label: 'Reviewed',  bg: 'bg-blue-500/10',  text: 'text-blue-400',  border: 'border-blue-500/20'  },
  actioned:  { label: 'Actioned',  bg: 'bg-red-500/10',   text: 'text-red-400',   border: 'border-red-500/20'   },
  dismissed: { label: 'Dismissed', bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/20' },
}

const inputClass = 'w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all text-sm'

export default function MisconductClient({ students, reports: initialReports, hostelId, reportedBy }: Props) {
  const [reports, setReports] = useState<Report[]>(initialReports)
  const [showAdd, setShowAdd] = useState(false)
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')

  const [form, setForm] = useState({
    student_id:  '',
    category:    'noise',
    description: '',
  })

  const update = (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm(prev => ({ ...prev, [field]: e.target.value }))

  const handleSubmit = async () => {
    if (!form.student_id || !form.description) {
      setError('Please fill in all fields.')
      return
    }

    setSaving(true)
    setError('')
    const supabase = createClient()

    const { data, error: err } = await supabase
      .from('misconduct_reports')
      .insert({
        student_id:  form.student_id,
        reported_by: reportedBy,
        hostel_id:   hostelId,
        category:    form.category,
        description: form.description,
        status:      'pending',
      })
      .select('id, category, description, status, created_at, student_id')
      .single()

    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }

    const student = students.find(s => s.id === form.student_id)
    setReports(prev => [{ ...data, student_name: student?.full_name ?? 'Unknown' }, ...prev])
    setForm({ student_id: '', category: 'noise', description: '' })
    setShowAdd(false)
    setSaving(false)
  }

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-2xl font-bold">Misconduct Reports</h1>
          <p className="text-slate-400 text-sm mt-1">{reports.length} reports submitted by you</p>
        </div>
        <button
          onClick={() => { setShowAdd(true); setError('') }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all"
        >
          <Plus size={16} />
          New Report
        </button>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-white font-bold text-lg mb-5">Submit Misconduct Report</h2>

            {error && (
              <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm text-slate-300 font-medium">Student *</label>
                <select value={form.student_id} onChange={update('student_id')} className={inputClass}>
                  <option value="">Select student</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.full_name} ({s.matric_number})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-slate-300 font-medium">Category *</label>
                <select value={form.category} onChange={update('category')} className={inputClass}>
                  {CATEGORY_OPTIONS.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-slate-300 font-medium">Description *</label>
                <textarea
                  value={form.description}
                  onChange={update('description')}
                  placeholder="Describe the incident in detail..."
                  rows={4}
                  className={`${inputClass} resize-none`}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setShowAdd(false); setError('') }}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium py-2.5 rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={saving}
                className="flex-1 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-sm font-medium py-2.5 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {saving ? <><Loader2 size={14} className="animate-spin" /> Submitting...</> : 'Submit Report'}
              </button>
            </div>
          </div>
        </div>
      )}

      {reports.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <AlertTriangle size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No reports submitted yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map(r => {
            const config        = STATUS_CONFIG[r.status]
            const categoryLabel = CATEGORY_OPTIONS.find(c => c.value === r.category)?.label ?? r.category
            return (
              <div key={r.id} className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-white font-semibold text-sm">{r.student_name}</p>
                    <p className="text-slate-500 text-xs mt-0.5">{categoryLabel}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex-shrink-0 ${config?.bg} ${config?.text} ${config?.border}`}>
                    {config?.label}
                  </span>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">{r.description}</p>
                <p className="text-slate-600 text-xs">{new Date(r.created_at).toLocaleDateString()}</p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}