'use client'

import { useState } from 'react'
import {
  Users, Search, AlertTriangle,
  ChevronDown, ChevronUp, Download,
} from 'lucide-react'

interface Student {
  id: string
  matric_number: string
  department: string
  faculty: string
  level: string
  gender: string
  is_flagged: boolean
  session: string | null
  reservation_status: string | null
  payment_status: string
  profiles: { full_name: string; phone: string | null; created_at: string } | null
  hostels: { id: string; name: string } | null
  bed_spaces: { label: string; rooms: { room_number: string } | null } | null
}

interface Hostel {
  id: string
  name: string
}

interface Props {
  hostels: Hostel[]
  students: Student[]
}

const RESERVATION_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
  pending:   { label: 'Pending',   bg: 'bg-amber-500/10 border-amber-500/20',   text: 'text-amber-400'   },
  approved:  { label: 'Approved',  bg: 'bg-blue-500/10 border-blue-500/20',     text: 'text-blue-400'    },
  rejected:  { label: 'Rejected',  bg: 'bg-red-500/10 border-red-500/20',       text: 'text-red-400'     },
  paid:      { label: 'Paid',      bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-400' },
  occupied:  { label: 'Occupied',  bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-400' },
  cancelled: { label: 'Cancelled', bg: 'bg-slate-500/10 border-slate-500/20',   text: 'text-slate-400'   },
}

const PAYMENT_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
  unpaid:   { label: 'Unpaid',   bg: 'bg-red-500/10 border-red-500/20',         text: 'text-red-400'     },
  paid:     { label: 'Paid',     bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-400' },
  refunded: { label: 'Refunded', bg: 'bg-slate-500/10 border-slate-500/20',     text: 'text-slate-400'   },
}

export default function StudentsClient({ hostels, students }: Props) {
  const [search, setSearch]           = useState('')
  const [filterHostel, setFilterHostel] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [expandedId, setExpandedId]   = useState<string | null>(null)

  const filtered = students.filter(s => {
    const name    = s.profiles?.full_name?.toLowerCase() ?? ''
    const matric  = s.matric_number.toLowerCase()
    const dept    = s.department.toLowerCase()
    const q       = search.toLowerCase()

    const matchSearch  = !search || name.includes(q) || matric.includes(q) || dept.includes(q)
    const matchHostel  = filterHostel === 'all' || s.hostels?.id === filterHostel
    const matchStatus  = filterStatus === 'all' || s.reservation_status === filterStatus

    return matchSearch && matchHostel && matchStatus
  })

  const handleExport = () => {
    const rows = [
      ['Full Name', 'Matric Number', 'Department', 'Faculty', 'Level', 'Gender',
       'Phone', 'Hostel', 'Room', 'Bed', 'Reservation Status', 'Payment Status',
       'Session', 'Flagged'],
      ...filtered.map(s => [
        s.profiles?.full_name ?? '',
        s.matric_number,
        s.department,
        s.faculty,
        s.level,
        s.gender,
        s.profiles?.phone ?? '',
        s.hostels?.name ?? '',
        s.bed_spaces?.rooms?.room_number ?? '',
        s.bed_spaces?.label ?? '',
        s.reservation_status ?? '',
        s.payment_status,
        s.session ?? '',
        s.is_flagged ? 'Yes' : 'No',
      ]),
    ]

    const csv     = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n')
    const blob    = new Blob([csv], { type: 'text/csv' })
    const url     = URL.createObjectURL(blob)
    const a       = document.createElement('a')
    a.href        = url
    a.download    = `arafims-students-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-white text-2xl font-bold">Students</h1>
          <p className="text-slate-400 text-sm mt-1">
            {students.length} registered · {filtered.length} showing
          </p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700/50 text-slate-300 hover:text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all"
        >
          <Download size={15} />
          Export CSV
        </button>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, matric, department…"
            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all text-sm"
          />
        </div>

        <select
          value={filterHostel}
          onChange={e => setFilterHostel(e.target.value)}
          className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
        >
          <option value="all">All Hostels</option>
          {hostels.map(h => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="paid">Paid</option>
          <option value="occupied">Occupied</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total',    value: students.length,                                          color: 'text-white'        },
          { label: 'Occupied', value: students.filter(s => s.reservation_status === 'occupied').length, color: 'text-emerald-400' },
          { label: 'Pending',  value: students.filter(s => s.reservation_status === 'pending').length,  color: 'text-amber-400'   },
          { label: 'Flagged',  value: students.filter(s => s.is_flagged).length,                color: 'text-red-400'      },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-slate-500 text-xs mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Student list */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <Users size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No students found.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(student => {
            const isExpanded    = expandedId === student.id
            const resConfig     = RESERVATION_CONFIG[student.reservation_status ?? '']
            const payConfig     = PAYMENT_CONFIG[student.payment_status]
            const initials      = student.profiles?.full_name
              ?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) ?? 'ST'

            return (
              <div
                key={student.id}
                className="bg-slate-900/50 border border-slate-800/50 rounded-2xl overflow-hidden"
              >
                {/* Row */}
                <div
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-slate-800/20 transition-all"
                  onClick={() => setExpandedId(isExpanded ? null : student.id)}
                >
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center flex-shrink-0 relative">
                    <span className="text-slate-300 text-xs font-bold">{initials}</span>
                    {student.is_flagged && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                        <AlertTriangle size={9} className="text-white" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-white font-semibold text-sm">
                        {student.profiles?.full_name ?? 'Unknown'}
                      </p>
                      {student.is_flagged && (
                        <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg font-medium">
                          Flagged
                        </span>
                      )}
                    </div>
                    <p className="text-slate-500 text-xs mt-0.5">
                      {student.matric_number} · {student.department} · {student.level} Level
                    </p>
                  </div>

                  {/* Hostel + room */}
                  <div className="hidden sm:block text-right flex-shrink-0">
                    <p className="text-slate-300 text-xs font-medium">{student.hostels?.name ?? '—'}</p>
                    <p className="text-slate-500 text-xs mt-0.5">
                      {student.bed_spaces?.rooms?.room_number
                        ? `Room ${student.bed_spaces.rooms.room_number} · Bed ${student.bed_spaces.label}`
                        : 'No room assigned'}
                    </p>
                  </div>

                  {/* Statuses */}
                  <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
                    {resConfig && (
                      <span className={`px-2 py-0.5 rounded-lg text-xs font-medium border ${resConfig.bg} ${resConfig.text}`}>
                        {resConfig.label}
                      </span>
                    )}
                    {payConfig && (
                      <span className={`px-2 py-0.5 rounded-lg text-xs font-medium border ${payConfig.bg} ${payConfig.text}`}>
                        {payConfig.label}
                      </span>
                    )}
                  </div>

                  <div className="text-slate-500 flex-shrink-0">
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="border-t border-slate-800/50 p-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: 'Faculty',   value: student.faculty },
                      { label: 'Gender',    value: student.gender === 'male' ? 'Male' : 'Female' },
                      { label: 'Phone',     value: student.profiles?.phone ?? '—' },
                      { label: 'Session',   value: student.session ?? '—' },
                      { label: 'Payment',   value: payConfig?.label ?? '—' },
                      { label: 'Hostel',    value: student.hostels?.name ?? '—' },
                      { label: 'Room',      value: student.bed_spaces?.rooms?.room_number ? `Room ${student.bed_spaces.rooms.room_number}` : '—' },
                      { label: 'Bed Space', value: student.bed_spaces?.label ?? '—' },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <p className="text-slate-500 text-xs">{label}</p>
                        <p className="text-white text-sm font-medium mt-0.5">{value}</p>
                      </div>
                    ))}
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