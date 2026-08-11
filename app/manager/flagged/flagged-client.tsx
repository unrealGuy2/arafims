'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { AlertTriangle, Flag, Loader2 } from 'lucide-react'

interface Report {
  id: string
  category: string
  description: string
  status: string
  created_at: string
  profiles: { full_name: string } | null
  reporter: { full_name: string } | null
}

interface FlagRecord {
  id: string
  reason: string
  is_active: boolean
  created_at: string
  profiles: { full_name: string } | null
}

interface Props {
  reports: Report[]
  flags: FlagRecord[]
  managerId: string
  hostelId: string
}

const CATEGORY_LABELS: Record<string, string> = {
  violence:       'Violence',
  noise:          'Noise Disturbance',
  rule_violation: 'Rule Violation',
  theft:          'Theft',
  other:          'Other',
}

export default function FlaggedClient({ reports: initialReports, flags, managerId, hostelId }: Props) {
  const [reports, setReports]   = useState<Report[]>(initialReports)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [tab, setTab]           = useState<'reports' | 'flags'>('reports')

  const handleAction = async (reportId: string, studentName: string, action: 'actioned' | 'dismissed') => {
    setLoadingId(reportId)
    const supabase = createClient()

    const report = reports.find(r => r.id === reportId)

    await supabase
      .from('misconduct_reports')
      .update({ status: action, reviewed_by: managerId, reviewed_at: new Date().toISOString() })
      .eq('id', reportId)

    // If actioned — flag the student
    if (action === 'actioned' && report) {
      const { data: studentProfile } = await supabase
        .from('misconduct_reports')
        .select('student_id')
        .eq('id', reportId)
        .single()

      if (studentProfile) {
        await supabase.from('disciplinary_flags').insert({
          student_id: (studentProfile as any).student_id,
          report_id:  reportId,
          flagged_by: managerId,
          hostel_id:  hostelId,
          reason:     `${CATEGORY_LABELS[report.category]} — ${report.description.slice(0, 100)}`,
        })

        await supabase
          .from('student_profiles')
          .update({ is_flagged: true })
          .eq('id', (studentProfile as any).student_id)
      }
    }

    setReports(prev =>
      prev.map(r => r.id === reportId ? { ...r, status: action } : r)
    )
    setLoadingId(null)
  }

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-white text-2xl font-bold">Misconduct & Flags</h1>
        <p className="text-slate-400 text-sm mt-1">
          {reports.length} reports · {flags.filter(f => f.is_active).length} active flags
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(['reports', 'flags'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border capitalize ${
              tab === t
                ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                : 'bg-slate-800/40 text-slate-400 border-slate-700/40 hover:text-white'
            }`}
          >
            {t === 'reports' ? `Reports (${reports.length})` : `Active Flags (${flags.filter(f => f.is_active).length})`}
          </button>
        ))}
      </div>

      {/* Reports tab */}
      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              <AlertTriangle size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No misconduct reports.</p>
            </div>
          ) : reports.map(r => {
            const isLoading = loadingId === r.id
            const statusColors: Record<string, string> = {
              pending:  'text-amber-400 bg-amber-500/10 border-amber-500/20',
              reviewed: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
              actioned: 'text-red-400 bg-red-500/10 border-red-500/20',
              dismissed:'text-slate-400 bg-slate-500/10 border-slate-500/20',
            }
            return (
              <div key={r.id} className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-white font-semibold text-sm">
                      {r.profiles?.full_name ?? 'Unknown Student'}
                    </p>
                    <p className="text-slate-500 text-xs mt-0.5">
                      {CATEGORY_LABELS[r.category]} · Reported by {r.reporter?.full_name ?? 'Unknown'}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex-shrink-0 ${statusColors[r.status]}`}>
                    {r.status}
                  </span>
                </div>

                <p className="text-slate-400 text-sm leading-relaxed">{r.description}</p>
                <p className="text-slate-600 text-xs">{new Date(r.created_at).toLocaleDateString()}</p>

                {r.status === 'pending' && (
                  <div className="flex gap-3 pt-1">
                    <button
                      onClick={() => handleAction(r.id, r.profiles?.full_name ?? '', 'dismissed')}
                      disabled={isLoading}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                    >
                      {isLoading ? <Loader2 size={13} className="animate-spin" /> : null}
                      Dismiss
                    </button>
                    <button
                      onClick={() => handleAction(r.id, r.profiles?.full_name ?? '', 'actioned')}
                      disabled={isLoading}
                      className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                    >
                      {isLoading ? <Loader2 size={13} className="animate-spin" /> : <Flag size={13} />}
                      Flag Student
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Flags tab */}
      {tab === 'flags' && (
        <div className="space-y-3">
          {flags.filter(f => f.is_active).length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              <Flag size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No active flags.</p>
            </div>
          ) : flags.filter(f => f.is_active).map(f => (
            <div key={f.id} className="bg-red-500/5 border border-red-500/20 rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-center">
                  <AlertTriangle size={15} className="text-red-400" />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{f.profiles?.full_name ?? 'Unknown'}</p>
                  <p className="text-slate-500 text-xs">{new Date(f.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">{f.reason}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}