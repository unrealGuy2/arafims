import { createClient } from '@/lib/supabase/server'
import {
  Users,
  Building2,
  BedDouble,
  ClipboardList,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react'

export default async function OwnerDashboard() {
  const supabase = await createClient()

  // Fetch all stats in parallel
  const [
    { count: totalStudents },
    { count: totalReservations },
    { count: pendingReservations },
    { count: openComplaints },
    { count: flaggedStudents },
    { data: hostels },
  ] = await Promise.all([
    supabase.from('student_profiles').select('*', { count: 'exact', head: true }),
    supabase.from('reservations').select('*', { count: 'exact', head: true }),
    supabase.from('reservations').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('complaints').select('*', { count: 'exact', head: true }).in('status', ['pending', 'in_progress']),
    supabase.from('student_profiles').select('*', { count: 'exact', head: true }).eq('is_flagged', true),
    supabase.from('hostels').select('id, name, total_rooms').eq('is_active', true),
  ])

  const stats = [
    {
      label: 'Total Students',
      value: totalStudents ?? 0,
      icon: Users,
      color: 'blue',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20',
      iconColor: 'text-blue-400',
      valueColor: 'text-blue-400',
    },
    {
      label: 'Total Reservations',
      value: totalReservations ?? 0,
      icon: ClipboardList,
      color: 'indigo',
      bg: 'bg-indigo-500/10',
      border: 'border-indigo-500/20',
      iconColor: 'text-indigo-400',
      valueColor: 'text-indigo-400',
    },
    {
      label: 'Pending Approvals',
      value: pendingReservations ?? 0,
      icon: TrendingUp,
      color: 'amber',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      iconColor: 'text-amber-400',
      valueColor: 'text-amber-400',
    },
    {
      label: 'Open Complaints',
      value: openComplaints ?? 0,
      icon: ClipboardList,
      color: 'orange',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/20',
      iconColor: 'text-orange-400',
      valueColor: 'text-orange-400',
    },
    {
      label: 'Flagged Students',
      value: flaggedStudents ?? 0,
      icon: AlertTriangle,
      color: 'red',
      bg: 'bg-red-500/10',
      border: 'border-red-500/20',
      iconColor: 'text-red-400',
      valueColor: 'text-red-400',
    },
    {
      label: 'Active Hostels',
      value: hostels?.length ?? 0,
      icon: Building2,
      color: 'emerald',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      iconColor: 'text-emerald-400',
      valueColor: 'text-emerald-400',
    },
  ]

  return (
    <div className="space-y-6">

      {/* Page header */}
      <div>
        <h1 className="text-white text-2xl font-bold">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Overview of all hostels and operations</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, bg, border, iconColor, valueColor }) => (
          <div
            key={label}
            className={`${bg} border ${border} rounded-2xl p-5 backdrop-blur-sm`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm">{label}</p>
                <p className={`text-3xl font-bold mt-1 ${valueColor}`}>{value}</p>
              </div>
              <div className={`w-10 h-10 ${bg} border ${border} rounded-xl flex items-center justify-center`}>
                <Icon size={18} className={iconColor} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Hostels overview */}
      <div>
        <h2 className="text-white font-semibold text-base mb-3">Hostels</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {hostels?.map(hostel => (
            <div
              key={hostel.id}
              className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-5 hover:border-slate-700/60 transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-center">
                  <Building2 size={18} className="text-blue-400" />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{hostel.name}</p>
                  <p className="text-slate-500 text-xs">{hostel.total_rooms} rooms configured</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <BedDouble size={14} className="text-slate-500" />
                <p className="text-slate-400 text-xs">{hostel.total_rooms} total rooms</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}