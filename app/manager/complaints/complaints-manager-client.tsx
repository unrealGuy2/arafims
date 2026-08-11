'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { MessageSquareWarning, ChevronDown, ChevronUp, Loader2 } from 'lucide-react'

interface Complaint {
  id: string
  title: string
  description: string
  status: string
  submitted_at: string
  updated_at: string
  profiles: { full_name: string } | null
  rooms: { room_number: string } | null
}

interface Props {
  complaints: Complaint[]
  managerId: string
}

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  pending:     { label: 'Pending',     bg: 'bg-amber-500/10',   text: 'text-amber-400',   border: 'border-amber-500/20'   },
  in_progress: { label: 'In Progress', bg: 'bg-blue-500/10',    text: 'text-blue-400',    border: 'border-blue-500/20'    },
  resolved:    { label: 'Resolved',    bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  closed:      { label: 'Closed',      bg: 'bg-slate-500/10',   text: 'text-slate-400',   border: 'border-slate-500/20'   },
}

const NEXT_STATUS: Record<string, string> = {
  pending:     'in_progress',
  in_progress: 'resolved',
  resolved:    'closed',
}

const NEXT_LABEL: Record<string, string> = {
  pending:     'Mark In Progress',
  in_progress: 'Mark Resolved',
  resolved:    'Close',
}

export default function ComplaintsManagerClient({ complaints: initial, managerId }: Props) {
  const [complaints, setComplaints] = useState<Complaint[]>(initial)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [loadingId, setLoadingId]   = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState('all')

  const filtered = filterStatus === 'all'
    ? complaints
    : complaints.filter(c => c.status === filterStatus)

  const handleStatusUpdate = async (complaintId: string, currentStatus: string) => {
    const nextStatus = NEXT_STATUS[currentStatus]
    if (!nextStatus) return

    setLoadingId(complaintId)
    const supabase = createClient()

    const { error } = await supabase
      .from('complaints')
      .update({
        status:      nextStatus,
        reviewed_by: managerId,
        updated_at:  new Date().toISOString(),
      })
      .eq('id', complaintId)

    if (!error) {
      setComplaints(prev =>
        prev.map(c => c.id === complaintId ? { ...c, status: nextStatus } : c)
      )
    }

    setLoadingId(null)
  }

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-white text-2xl font-bold">Complaints</h1>
        <p className="text-slate-400 text-sm mt-1">{complaints.length} total complaints</p>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'pending', 'in_progress', 'resolved', 'closed'].map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
              filterStatus === s
                ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                : 'bg-slate-800/40 text-slate-400 border-slate-700/40 hover:text-white'
            }`}
          >
            {s === 'all' ? 'All' : s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <MessageSquareWarning size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No complaints found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(c => {
            const config     = STATUS_CONFIG[c.status]
            const isExpanded = expandedId === c.id
            const isLoading  = loadingId === c.id
            const nextLabel  = NEXT_LABEL[c.status]

            return (
              <div key={c.id} className="bg-slate-900/50 border border-slate-800/50 rounded-2xl overflow-hidden">

                <div
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-slate-800/20 transition-all"
                  onClick={() => setExpandedId(isExpanded ? null : c.id)}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm">{c.title}</p>
                    <p className="text-slate-500 text-xs mt-0.5">
                      {c.profiles?.full_name ?? 'Unknown'} · Room {c.rooms?.room_number ?? '—'}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex-shrink-0 ${config?.bg} ${config?.text} ${config?.border}`}>
                    {config?.label}
                  </span>
                  <div className="text-slate-500 flex-shrink-0">
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-800/50 p-4 space-y-4">
                    <p className="text-slate-300 text-sm leading-relaxed">{c.description}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span>Submitted {new Date(c.submitted_at).toLocaleDateString()}</span>
                      <span>Updated {new Date(c.updated_at).toLocaleDateString()}</span>
                    </div>
                    {nextLabel && (
                      <button
                        onClick={() => handleStatusUpdate(c.id, c.status)}
                        disabled={isLoading}
                        className="flex items-center gap-2 px-4 py-2.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                      >
                        {isLoading ? <Loader2 size={14} className="animate-spin" /> : null}
                        {nextLabel}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}