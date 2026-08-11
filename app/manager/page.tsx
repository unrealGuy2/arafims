import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import {
  ClipboardCheck, MessageSquareWarning,
  BedDouble, AlertTriangle, Users, Clock,
} from 'lucide-react'
import Link from 'next/link'

export default async function ManagerDashboard() {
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
    { count: pendingReservations },
    { count: openComplaints },
    { count: flaggedStudents },
    { count: totalStudents },
    { count: occupiedBeds },
    { data: recentReservations },
    { data: recentComplaints },
  ] = await Promise.all([
    supabase.from('hostels').select('name').eq('id', hostelId).single(),
    supabase.from('reservations').select('*', { count: 'exact', head: true }).eq('hostel_id', hostelId).eq('status', 'pending'),
    supabase.from('complaints').select('*', { count: 'exact', head: true }).eq('hostel_id', hostelId).in('status', ['pending', 'in_progress']),
    supabase.from('student_profiles').select('*', { count: 'exact', head: true }).eq('hostel_id', hostelId).eq('is_flagged', true),
    supabase.from('student_profiles').select('*', { count: 'exact', head: true }).eq('hostel_id', hostelId),
    supabase.from('bed_spaces').select('rooms!inner(hostel_id)', { count: 'exact', head: true }).eq('rooms.hostel_id', hostelId).eq('is_occupied', true),
    supabase.from('reservations').select(`
      id, status, submitted_at,
      profiles ( full_name ),
      rooms ( room_number ),
      bed_spaces ( label )
    `).eq('hostel_id', hostelId).eq('status', 'pending').order('submitted_at', { ascending: false }).limit(5),
    supabase.from('complaints').select('id, title, status, submitted_at, profiles ( full_name )').eq('hostel_id', hostelId).in('status', ['pending', 'in_progress']).order('submitted_at', { ascending: false }).limit(5),
  ])

  const stats = [
    { label: 'Pending Approvals', value: pendingReservations ?? 0, icon: ClipboardCheck,        color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   href: '/manager/approvals'  },
    { label: 'Open Complaints',   value: openComplaints ?? 0,      icon: MessageSquareWarning,   color: 'text-orange-400',  bg: 'bg-orange-500/10',  border: 'border-orange-500/20',  href: '/manager/complaints' },
    { label: 'Total Students',    value: totalStudents ?? 0,        icon: Users,                 color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20',    href: '/manager/students'   },
    { label: 'Occupied Beds',     value: occupiedBeds ?? 0,         icon: BedDouble,             color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', href: '/manager/rooms'      },
    { label: 'Flagged Students',  value: flaggedStudents ?? 0,      icon: AlertTriangle,         color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/20',     href: '/manager/flagged'    },
  ]

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-white text-2xl font-bold">{hostel?.name}</h1>
        <p className="text-slate-400 text-sm mt-1">Manager Dashboard</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg, border, href }) => (
          <Link
            key={label}
            href={href}
            className={`${bg} border ${border} rounded-2xl p-5 hover:opacity-90 transition-all`}
          >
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Pending reservations */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-white font-semibold text-base">Pending Reservations</h2>
            <Link href="/manager/approvals" className="text-blue-400 text-xs hover:text-blue-300 transition-colors">
              View all →
            </Link>
          </div>
          {!recentReservations || recentReservations.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-6 text-center">
              <p className="text-slate-500 text-sm">No pending reservations.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentReservations.map(r => (
                <div key={r.id} className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-9 h-9 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Clock size={15} className="text-amber-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">
                      {(r.profiles as any)?.full_name ?? 'Unknown'}
                    </p>
                    <p className="text-slate-500 text-xs mt-0.5">
                      Room {(r.rooms as any)?.room_number} · Bed {(r.bed_spaces as any)?.label}
                    </p>
                  </div>
                  <p className="text-slate-600 text-xs flex-shrink-0">
                    {new Date(r.submitted_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Open complaints */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-white font-semibold text-base">Open Complaints</h2>
            <Link href="/manager/complaints" className="text-blue-400 text-xs hover:text-blue-300 transition-colors">
              View all →
            </Link>
          </div>
          {!recentComplaints || recentComplaints.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-6 text-center">
              <p className="text-slate-500 text-sm">No open complaints.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentComplaints.map(c => {
                const statusColors: Record<string, string> = {
                  pending:     'text-amber-400 bg-amber-500/10 border-amber-500/20',
                  in_progress: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
                }
                return (
                  <div key={c.id} className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{c.title}</p>
                      <p className="text-slate-500 text-xs mt-0.5">
                        {(c.profiles as any)?.full_name ?? 'Unknown'}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-lg text-xs font-medium border flex-shrink-0 ${statusColors[c.status]}`}>
                      {c.status.replace('_', ' ')}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}