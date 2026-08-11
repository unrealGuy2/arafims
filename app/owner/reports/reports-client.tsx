'use client'

import { useState } from 'react'
import {
  FileBarChart2, Download, Search, Users,
  AlertTriangle, CheckCircle,
} from 'lucide-react'

interface Student {
  id: string
  full_name: string
  phone: string
  matric_number: string
  department: string
  faculty: string
  level: string
  gender: string
  session: string
  is_flagged: boolean
  reservation_status: string
  payment_status: string
  hostel_name: string
  room_number: string
  bed_label: string
  caution_original: number
  caution_remaining: number
}

interface Hostel {
  id: string
  name: string
}

interface Props {
  students: Student[]
  hostels: Hostel[]
}

export default function ReportsClient({ students, hostels }: Props) {
  const [search, setSearch]           = useState('')
  const [filterHostel, setFilterHostel] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPayment, setFilterPayment] = useState('all')
  const [exporting, setExporting]     = useState(false)

  const filtered = students.filter(s => {
    const q            = search.toLowerCase()
    const matchSearch  = !search ||
      s.full_name.toLowerCase().includes(q) ||
      s.matric_number.toLowerCase().includes(q) ||
      s.department.toLowerCase().includes(q)
    const matchHostel  = filterHostel === 'all' || s.hostel_name === filterHostel
    const matchStatus  = filterStatus === 'all' || s.reservation_status === filterStatus
    const matchPayment = filterPayment === 'all' || s.payment_status === filterPayment
    return matchSearch && matchHostel && matchStatus && matchPayment
  })

  const handleExport = async () => {
    setExporting(true)

    try {
      const ExcelJS = (await import('exceljs')).default
      const wb      = new ExcelJS.Workbook()
      const ws      = wb.addWorksheet('Students')

      // Header style
      ws.columns = [
        { header: 'Full Name',          key: 'full_name',          width: 25 },
        { header: 'Matric Number',      key: 'matric_number',      width: 18 },
        { header: 'Phone',              key: 'phone',              width: 16 },
        { header: 'Department',         key: 'department',         width: 28 },
        { header: 'Faculty',            key: 'faculty',            width: 28 },
        { header: 'Level',              key: 'level',              width: 10 },
        { header: 'Gender',             key: 'gender',             width: 10 },
        { header: 'Session',            key: 'session',            width: 14 },
        { header: 'Hostel',             key: 'hostel_name',        width: 16 },
        { header: 'Room',               key: 'room_number',        width: 10 },
        { header: 'Bed',                key: 'bed_label',          width: 8  },
        { header: 'Reservation Status', key: 'reservation_status', width: 20 },
        { header: 'Payment Status',     key: 'payment_status',     width: 16 },
        { header: 'Caution Fee (₦)',    key: 'caution_original',   width: 16 },
        { header: 'Balance (₦)',        key: 'caution_remaining',  width: 16 },
        { header: 'Flagged',            key: 'is_flagged',         width: 10 },
      ]

      // Style header row
      const headerRow = ws.getRow(1)
      headerRow.font      = { bold: true, color: { argb: 'FFFFFFFF' } }
      headerRow.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A5F' } }
      headerRow.alignment = { vertical: 'middle', horizontal: 'center' }
      headerRow.height    = 20

      // Add data
      filtered.forEach(s => {
        ws.addRow({
          full_name:          s.full_name,
          matric_number:      s.matric_number,
          phone:              s.phone,
          department:         s.department,
          faculty:            s.faculty,
          level:              `${s.level} Level`,
          gender:             s.gender.charAt(0).toUpperCase() + s.gender.slice(1),
          session:            s.session,
          hostel_name:        s.hostel_name,
          room_number:        s.room_number ? `Room ${s.room_number}` : '—',
          bed_label:          s.bed_label || '—',
          reservation_status: s.reservation_status || '—',
          payment_status:     s.payment_status,
          caution_original:   s.caution_original,
          caution_remaining:  s.caution_remaining,
          is_flagged:         s.is_flagged ? 'Yes' : 'No',
        })
      })

      // Zebra stripe rows
      ws.eachRow((row, rowNumber) => {
        if (rowNumber > 1) {
          row.eachCell(cell => {
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: rowNumber % 2 === 0 ? 'FFF0F4F8' : 'FFFFFFFF' },
            }
            cell.border = {
              bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            }
          })
        }
      })

      // Download
      const buffer   = await wb.xlsx.writeBuffer()
      const blob     = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url      = URL.createObjectURL(blob)
      const a        = document.createElement('a')
      a.href         = url
      a.download     = `arafims-students-${new Date().toISOString().slice(0, 10)}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Export failed:', err)
    }

    setExporting(false)
  }

  const RESERVATION_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
    pending:   { label: 'Pending',   bg: 'bg-amber-500/10',   text: 'text-amber-400',   border: 'border-amber-500/20'   },
    approved:  { label: 'Approved',  bg: 'bg-blue-500/10',    text: 'text-blue-400',    border: 'border-blue-500/20'    },
    rejected:  { label: 'Rejected',  bg: 'bg-red-500/10',     text: 'text-red-400',     border: 'border-red-500/20'     },
    paid:      { label: 'Paid',      bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
    occupied:  { label: 'Occupied',  bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
    cancelled: { label: 'Cancelled', bg: 'bg-slate-500/10',   text: 'text-slate-400',   border: 'border-slate-500/20'   },
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-white text-2xl font-bold">Reports & Export</h1>
          <p className="text-slate-400 text-sm mt-1">
            {students.length} total students · {filtered.length} showing
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={exporting || filtered.length === 0}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all"
        >
          <Download size={15} />
          {exporting ? 'Exporting...' : `Export ${filtered.length} to Excel`}
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total',    value: students.length,                                                  color: 'text-white',        icon: Users         },
          { label: 'Occupied', value: students.filter(s => s.reservation_status === 'occupied').length, color: 'text-emerald-400',  icon: CheckCircle   },
          { label: 'Unpaid',   value: students.filter(s => s.payment_status === 'unpaid').length,       color: 'text-amber-400',    icon: FileBarChart2 },
          { label: 'Flagged',  value: students.filter(s => s.is_flagged).length,                        color: 'text-red-400',      icon: AlertTriangle },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4 flex items-center gap-3">
            <Icon size={18} className={color} />
            <div>
              <p className={`text-xl font-bold ${color}`}>{value}</p>
              <p className="text-slate-500 text-xs">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, matric, department..."
            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all text-sm"
          />
        </div>

        <select
          value={filterHostel}
          onChange={e => setFilterHostel(e.target.value)}
          className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
        >
          <option value="all">All Hostels</option>
          {hostels.map(h => (
            <option key={h.id} value={h.name}>{h.name}</option>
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

        <select
          value={filterPayment}
          onChange={e => setFilterPayment(e.target.value)}
          className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
        >
          <option value="all">All Payments</option>
          <option value="unpaid">Unpaid</option>
          <option value="paid">Paid</option>
        </select>
      </div>

      {/* Student table */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <FileBarChart2 size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No students match your filters.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(s => {
            const resConfig = RESERVATION_CONFIG[s.reservation_status]
            const initials  = s.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

            return (
              <div
                key={s.id}
                className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-4 flex items-center gap-4"
              >
                {/* Avatar */}
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center flex-shrink-0 relative">
                  <span className="text-slate-300 text-xs font-bold">{initials}</span>
                  {s.is_flagged && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                      <AlertTriangle size={9} className="text-white" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm">{s.full_name}</p>
                  <p className="text-slate-500 text-xs mt-0.5">
                    {s.matric_number} · {s.department} · {s.level} Level
                  </p>
                </div>

                {/* Hostel + room */}
                <div className="hidden sm:block text-right flex-shrink-0">
                  <p className="text-slate-300 text-xs font-medium">{s.hostel_name || '—'}</p>
                  <p className="text-slate-500 text-xs mt-0.5">
                    {s.room_number ? `Room ${s.room_number} · Bed ${s.bed_label}` : 'No room assigned'}
                  </p>
                </div>

                {/* Statuses */}
                <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
                  {resConfig && (
                    <span className={`px-2 py-0.5 rounded-lg text-xs font-medium border ${resConfig.bg} ${resConfig.text} ${resConfig.border}`}>
                      {resConfig.label}
                    </span>
                  )}
                  <span className={`px-2 py-0.5 rounded-lg text-xs font-medium border ${
                    s.payment_status === 'paid'
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                      : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                  }`}>
                    {s.payment_status}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}