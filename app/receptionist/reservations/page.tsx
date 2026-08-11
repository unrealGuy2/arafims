import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ClipboardList } from 'lucide-react'

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  pending:   { label: 'Pending',   bg: 'bg-amber-500/10',   text: 'text-amber-400',   border: 'border-amber-500/20'   },
  approved:  { label: 'Approved',  bg: 'bg-blue-500/10',    text: 'text-blue-400',    border: 'border-blue-500/20'    },
  rejected:  { label: 'Rejected',  bg: 'bg-red-500/10',     text: 'text-red-400',     border: 'border-red-500/20'     },
  paid:      { label: 'Paid',      bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  occupied:  { label: 'Occupied',  bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  cancelled: { label: 'Cancelled', bg: 'bg-slate-500/10',   text: 'text-slate-400',   border: 'border-slate-500/20'   },
}

export default async function ReceptionistReservationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hostel_id')
    .eq('id', user.id)
    .single()

  if (!profile?.hostel_id) redirect('/receptionist')

  const { data: reservations } = await supabase
    .from('reservations')
    .select('id, status, session, submitted_at, student_id, room_id, bed_space_id')
    .eq('hostel_id', profile.hostel_id)
    .order('submitted_at', { ascending: false })

  if (!reservations || reservations.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-white text-2xl font-bold">Reservations</h1>
          <p className="text-slate-400 text-sm mt-1">0 reservations</p>
        </div>
        <div className="text-center py-20 text-slate-500">
          <ClipboardList size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No reservations yet.</p>
        </div>
      </div>
    )
  }

  const studentIds = [...new Set(reservations.map(r => r.student_id))]
  const roomIds    = [...new Set(reservations.map(r => r.room_id))]
  const bedIds     = [...new Set(reservations.map(r => r.bed_space_id))]

  const [
    { data: profiles },
    { data: studentProfiles },
    { data: rooms },
    { data: beds },
  ] = await Promise.all([
    supabase.from('profiles').select('id, full_name, phone').in('id', studentIds),
    supabase.from('student_profiles').select('id, matric_number, department, level').in('id', studentIds),
    supabase.from('rooms').select('id, room_number').in('id', roomIds),
    supabase.from('bed_spaces').select('id, label').in('id', bedIds),
  ])

  const enriched = reservations.map(r => ({
    ...r,
    profile:         profiles?.find(p => p.id === r.student_id) ?? null,
    student_profile: studentProfiles?.find(sp => sp.id === r.student_id) ?? null,
    room:            rooms?.find(rm => rm.id === r.room_id) ?? null,
    bed:             beds?.find(b => b.id === r.bed_space_id) ?? null,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">Reservations</h1>
        <p className="text-slate-400 text-sm mt-1">{reservations.length} total reservations</p>
      </div>

      <div className="space-y-3">
        {enriched.map(res => {
          const config   = STATUS_CONFIG[res.status]
          const initials = res.profile?.full_name
            ?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) ?? 'ST'

          return (
            <div key={res.id} className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center flex-shrink-0">
                <span className="text-slate-300 text-xs font-bold">{initials}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm">{res.profile?.full_name ?? 'Unknown'}</p>
                <p className="text-slate-500 text-xs mt-0.5">
                  {res.student_profile?.matric_number ?? '—'} · {res.student_profile?.department ?? '—'}
                </p>
              </div>
              <div className="hidden sm:block text-right flex-shrink-0">
                <p className="text-slate-300 text-xs font-medium">
                  {res.room ? `Room ${res.room.room_number}` : '—'} · Bed {res.bed?.label ?? '—'}
                </p>
                <p className="text-slate-500 text-xs mt-0.5">{new Date(res.submitted_at).toLocaleDateString()}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex-shrink-0 ${config?.bg} ${config?.text} ${config?.border}`}>
                {config?.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}