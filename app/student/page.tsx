import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import {
  BedDouble, ClipboardList, ShieldAlert, AlertTriangle,
} from 'lucide-react'
import Link from 'next/link'

const RESERVATION_CONFIG: Record<string, {
  label: string; bg: string; text: string; border: string
}> = {
  pending:   { label: 'Pending Review',    bg: 'bg-amber-500/10',   text: 'text-amber-400',   border: 'border-amber-500/20'   },
  approved:  { label: 'Approved',          bg: 'bg-blue-500/10',    text: 'text-blue-400',    border: 'border-blue-500/20'    },
  rejected:  { label: 'Rejected',          bg: 'bg-red-500/10',     text: 'text-red-400',     border: 'border-red-500/20'     },
  paid:      { label: 'Payment Confirmed', bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  occupied:  { label: 'Occupied',          bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  cancelled: { label: 'Cancelled',         bg: 'bg-zinc-800/50',    text: 'text-zinc-400',    border: 'border-zinc-700/50'    },
}

export default async function StudentDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    { data: studentProfile },
    { data: reservation },
    { data: complaints },
    { data: cautionFee },
  ] = await Promise.all([
    supabase
      .from('student_profiles')
      .select(`
        matric_number, department, level, is_flagged,
        reservation_status, payment_status,
        hostels ( name ),
        bed_spaces ( label, rooms ( room_number ) )
      `)
      .eq('id', user.id)
      .single(),

    supabase
      .from('reservations')
      .select('id, status, submitted_at, rooms ( room_number ), hostels ( name )')
      .eq('student_id', user.id)
      .order('submitted_at', { ascending: false })
      .limit(1)
      .single(),

    supabase
      .from('complaints')
      .select('id, title, status, submitted_at')
      .eq('student_id', user.id)
      .order('submitted_at', { ascending: false })
      .limit(3),

    supabase
      .from('caution_fees')
      .select('original_amount, remaining_balance')
      .eq('student_id', user.id)
      .single(),
  ])

  const resConfig = RESERVATION_CONFIG[reservation?.status as keyof typeof RESERVATION_CONFIG]

  const statusColors: Record<string, string> = {
    pending:     'text-amber-400 bg-amber-500/10 border-amber-500/20',
    in_progress: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    resolved:    'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    closed:      'text-zinc-400 bg-zinc-800/50 border-zinc-700/50',
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">

      {/* Header */}
      <div>
        <h1 className="text-white text-xl sm:text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-zinc-500 text-sm mt-1">
          {studentProfile?.matric_number}
          {studentProfile?.department ? ` · ${studentProfile.department}` : ''}
          {studentProfile?.level ? ` · ${studentProfile.level} Level` : ''}
        </p>
      </div>

      {/* Flagged alert */}
      {studentProfile?.is_flagged && (
        <div className="flex items-start gap-3 bg-red-500/8 border border-red-500/20 rounded-2xl p-4">
          <AlertTriangle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-400 font-semibold text-sm">Account flagged</p>
            <p className="text-red-400/60 text-xs mt-0.5">
              A misconduct report has been actioned against you. Contact hostel management for details.
            </p>
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">

        {/* Reservation */}
        <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-5 hover:border-zinc-700/60 transition-all">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 bg-zinc-800 rounded-lg flex items-center justify-center">
              <ClipboardList size={13} className="text-zinc-400" />
            </div>
            <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Reservation</p>
          </div>
          {resConfig ? (
            <>
              <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold border ${resConfig.bg} ${resConfig.text} ${resConfig.border}`}>
                {resConfig.label}
              </span>
              <p className="text-zinc-600 text-xs mt-2">
                {(reservation as any)?.hostels?.name} · Room {(reservation as any)?.rooms?.room_number}
              </p>
            </>
          ) : (
            <p className="text-zinc-600 text-sm">No reservation yet</p>
          )}
          <Link
            href={resConfig ? '/student/reservation' : '/student/rooms'}
            className="text-emerald-400 text-xs mt-3 inline-block hover:text-emerald-300 transition-colors"
          >
            {resConfig ? 'View details →' : 'Browse rooms →'}
          </Link>
        </div>

        {/* Room */}
        <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-5 hover:border-zinc-700/60 transition-all">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 bg-zinc-800 rounded-lg flex items-center justify-center">
              <BedDouble size={13} className="text-zinc-400" />
            </div>
            <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">My Room</p>
          </div>
          {(studentProfile?.bed_spaces as any)?.rooms?.room_number ? (
            <>
              <p className="text-white font-bold text-2xl tracking-tight">
                Room {(studentProfile?.bed_spaces as any)?.rooms?.room_number}
              </p>
              <p className="text-zinc-600 text-xs mt-1">
                Bed {(studentProfile?.bed_spaces as any)?.label} · {(studentProfile?.hostels as any)?.name}
              </p>
            </>
          ) : (
            <p className="text-zinc-600 text-sm">Not assigned yet</p>
          )}
        </div>

        {/* Caution fee */}
        <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-5 hover:border-zinc-700/60 transition-all">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 bg-zinc-800 rounded-lg flex items-center justify-center">
              <ShieldAlert size={13} className="text-zinc-400" />
            </div>
            <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Caution Fee</p>
          </div>
          {cautionFee ? (
            <>
              <p className="text-white font-bold text-2xl tracking-tight">
                ₦{Number(cautionFee.remaining_balance).toLocaleString()}
              </p>
              <p className="text-zinc-600 text-xs mt-1">
                of ₦{Number(cautionFee.original_amount).toLocaleString()} remaining
              </p>
            </>
          ) : (
            <p className="text-zinc-600 text-sm">Not set up yet</p>
          )}
          <Link
            href="/student/caution-fee"
            className="text-emerald-400 text-xs mt-3 inline-block hover:text-emerald-300 transition-colors"
          >
            View history →
          </Link>
        </div>
      </div>

      {/* Recent complaints */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-white font-semibold text-sm tracking-tight">Recent Complaints</h2>
          <Link
            href="/student/complaints"
            className="text-emerald-400 text-xs hover:text-emerald-300 transition-colors"
          >
            View all →
          </Link>
        </div>

        {!complaints || complaints.length === 0 ? (
          <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-8 text-center">
            <p className="text-zinc-600 text-sm">No complaints submitted yet.</p>
            <Link
              href="/student/complaints"
              className="text-emerald-400 text-xs mt-2 inline-block hover:text-emerald-300 transition-colors"
            >
              Submit a complaint →
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {complaints.map(c => (
              <div
                key={c.id}
                className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-4 flex items-center gap-4 hover:border-zinc-700/60 transition-all"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{c.title}</p>
                  <p className="text-zinc-600 text-xs mt-0.5">
                    {new Date(c.submitted_at).toLocaleDateString('en-NG', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </p>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex-shrink-0 capitalize ${statusColors[c.status] ?? 'text-zinc-400 bg-zinc-800 border-zinc-700'}`}>
                  {c.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
