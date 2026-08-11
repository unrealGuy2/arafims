import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import {
  ClipboardList, Users, AlertTriangle, Clock,
} from 'lucide-react'
import Link from 'next/link'

export default async function ReceptionistDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hostel_id, full_name')
    .eq('id', user.id)
    .single()

  if (!profile?.hostel_id) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-400 text-sm">No hostel assigned. Contact the owner.</p>
      </div>
    )
  }

  const hostelId = profile.hostel_id

  const [
    { data: hostel },
    { count: totalStudents },
    { count: pendingReservations },
    { count: openMisconduct },
    { data: recentReservations },
  ] = await Promise.all([
    supabase.from('hostels').select('name').eq('id', hostelId).single(),
    supabase.from('student_profiles').select('*', { count: 'exact', head: true }).eq('hostel_id', hostelId),
    supabase.from('reservations').select('*', { count: 'exact', head: true }).eq('hostel_id', hostelId).eq('status', 'pending'),
    supabase.from('misconduct_reports').select('*', { count: 'exact', head: true }).eq('hostel_id', hostelId).eq('status', 'pending'),
    supabase.from('reservations')
      .select('id, status, submitted_at, student_id')
      .eq('hostel_id', hostelId)
      .eq('status', 'pending')
      .order('submitted_at', { ascending: false })
      .limit(5),
  ])

  const studentIds = (recentReservations ?? []).map(r => r.student_id)
  const { data: studentNames } = studentIds.length > 0
    ? await supabase.from('profiles').select('id, full_name').in('id', studentIds)
    : { data: [] }

  const stats = [
    { label: 'Total Students',       value: totalStudents ?? 0,       icon: Users,         color: 'text-blue-400',  bg: 'bg-blue-500/10',  border: 'border-blue-500/20',  href: '/receptionist/students'      },
    { label: 'Pending Reservations', value: pendingReservations ?? 0, icon: ClipboardList, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', href: '/receptionist/reservations'  },
    { label: 'Misconduct Reports',   value: openMisconduct ?? 0,      icon: AlertTriangle, color: 'text-red-400',   bg: 'bg-red-500/10',   border: 'border-red-500/20',   href: '/receptionist/misconduct'    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">{hostel?.name}</h1>
        <p className="text-slate-400 text-sm mt-1">Receptionist Dashboard</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg, border, href }) => (
          <Link key={label} href={href} className={`${bg} border ${border} rounded-2xl p-5 hover:opacity-90 transition-all`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm">{label}</p>
                <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
              </div>
              <div className={`w-10 h-10 ${bg} border ${border} rounded-xl flex items-center justify-center`}>
                <Icon size={18} className={color} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-white font-semibold text-base">Pending Reservations</h2>
          <Link href="/receptionist/reservations" className="text-blue-400 text-xs hover:text-blue-300 transition-colors">
            View all →
          </Link>
        </div>

        {!recentReservations || recentReservations.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-6 text-center">
            <p className="text-slate-500 text-sm">No pending reservations.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {recentReservations.map(r => {
              const name = studentNames?.find(s => s.id === r.student_id)?.full_name ?? 'Unknown'
              return (
                <div key={r.id} className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-9 h-9 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Clock size={15} className="text-amber-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{name}</p>
                    <p className="text-slate-500 text-xs mt-0.5">{new Date(r.submitted_at).toLocaleDateString()}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg text-xs font-medium border bg-amber-500/10 border-amber-500/20 text-amber-400 flex-shrink-0">
                    Pending
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}