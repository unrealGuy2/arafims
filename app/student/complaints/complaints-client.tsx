'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { MessageSquareWarning, Plus, Loader2 } from 'lucide-react'

interface Complaint {
  id: string
  title: string
  description: string
  status: string
  submitted_at: string
  updated_at: string
}

interface Props {
  complaints: Complaint[]
  userId: string
  hostelId: string
  roomId: string
  roomNumber: string
}

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  pending:     { label: 'Pending',     bg: 'bg-amber-500/10',   text: 'text-amber-400',   border: 'border-amber-500/20'   },
  in_progress: { label: 'In Progress', bg: 'bg-blue-500/10',    text: 'text-blue-400',    border: 'border-blue-500/20'    },
  resolved:    { label: 'Resolved',    bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  closed:      { label: 'Closed',      bg: 'bg-slate-500/10',   text: 'text-slate-400',   border: 'border-slate-500/20'   },
}

const CATEGORIES = [
  'Broken sink', 'Broken bulb', 'Water leakage',
  'Electrical fault', 'Door damage', 'Other',
]

const inputClass = 'w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all text-sm'

export default function ComplaintsClient({
  complaints: initialComplaints, userId, hostelId, roomId, roomNumber,
}: Props) {
  const [complaints, setComplaints] = useState<Complaint[]>(initialComplaints)
  const [showAdd, setShowAdd]       = useState(false)
  const [saving, setSaving]         = useState(false)
  const [error, setError]           = useState('')

  const [form, setForm] = useState({ title: '', description: '' })

  const update = (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(prev => ({ ...prev, [field]: e.target.value }))

  const handleSubmit = async () => {
    if (!form.title || !form.description) {
      setError('Please fill in all fields.')
      return
    }
    if (!hostelId || !roomId) {
      setError('You need to have a room assigned before submitting a complaint.')
      return
    }

    setSaving(true)
    setError('')

    const supabase = createClient()

    const { data, error: err } = await supabase
      .from('complaints')
      .insert({
        student_id:  userId,
        hostel_id:   hostelId,
        room_id:     roomId,
        title:       form.title,
        description: form.description,
        status:      'pending',
      })
      .select('id, title, description, status, submitted_at, updated_at')
      .single()

    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }

    setComplaints(prev => [data, ...prev])
    setForm({ title: '', description: '' })
    setShowAdd(false)
    setSaving(false)
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-2xl font-bold">Complaints</h1>
          <p className="text-slate-400 text-sm mt-1">{complaints.length} complaints submitted</p>
        </div>
        <button
          onClick={() => { setShowAdd(true); setError('') }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all"
        >
          <Plus size={16} />
          New Complaint
        </button>
      </div>

      {/* Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-white font-bold text-lg mb-1">New Complaint</h2>
            {roomNumber && (
              <p className="text-slate-500 text-xs mb-5">Room {roomNumber}</p>
            )}

            {error && (
              <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm text-slate-300 font-medium">Issue Type *</label>
                <select value={form.title} onChange={update('title')} className={inputClass}>
                  <option value="">Select issue type</option>
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-slate-300 font-medium">Description *</label>
                <textarea
                  value={form.description}
                  onChange={update('description')}
                  placeholder="Describe the issue in detail…"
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
                className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium py-2.5 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {saving ? <><Loader2 size={14} className="animate-spin" /> Submitting…</> : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      {complaints.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <MessageSquareWarning size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No complaints yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {complaints.map(c => {
            const config = STATUS_CONFIG[c.status]
            return (
              <div key={c.id} className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm">{c.title}</p>
                    <p className="text-slate-400 text-xs mt-1 leading-relaxed">{c.description}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex-shrink-0 ${config?.bg} ${config?.text} ${config?.border}`}>
                    {config?.label}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-800/50">
                  <p className="text-slate-600 text-xs">
                    Submitted {new Date(c.submitted_at).toLocaleDateString()}
                  </p>
                  {c.updated_at !== c.submitted_at && (
                    <p className="text-slate-600 text-xs">
                      Updated {new Date(c.updated_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}