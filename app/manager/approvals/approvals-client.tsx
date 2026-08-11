'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  ClipboardCheck, CheckCircle, XCircle,
  Clock, ChevronDown, ChevronUp, Loader2, Eye, FileCheck,
} from 'lucide-react'

interface Reservation {
  id: string
  status: string
  session: string
  notes: string | null
  submitted_at: string
  reviewed_at: string | null
  student_id: string
  room_id: string
  bed_space_id: string
  receipt_url?: string | null
  profiles: { full_name: string; phone: string | null } | null
  student_profiles: { matric_number: string; department: string; level: string; gender: string } | null
  rooms: { room_number: string; floor: number; price_per_session: number } | null
  bed_spaces: { label: string } | null
}

interface Props {
  reservations: Reservation[]
  managerId: string
}

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  pending:   { label: 'Pending',   bg: 'bg-amber-500/10',   text: 'text-amber-400',   border: 'border-amber-500/20'   },
  approved:  { label: 'Approved',  bg: 'bg-yellow-500/10',    text: 'text-yellow-400',    border: 'border-yellow-500/20'    },
  rejected:  { label: 'Rejected',  bg: 'bg-red-500/10',     text: 'text-red-400',     border: 'border-red-500/20'     },
  paid:      { label: 'Paid',      bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  occupied:  { label: 'Occupied',  bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  cancelled: { label: 'Cancelled', bg: 'bg-slate-500/10',   text: 'text-zinc-400',   border: 'border-slate-500/20'   },
}

export default function ApprovalsClient({ reservations: initial, managerId }: Props) {
  const [reservations, setReservations] = useState<Reservation[]>(initial)
  const [expandedId, setExpandedId]     = useState<string | null>(null)
  const [actionId, setActionId]         = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [notes, setNotes]               = useState('')

  const filtered = filterStatus === 'all'
    ? reservations
    : reservations.filter(r => r.status === filterStatus)

  const handleAction = async (reservationId: string, action: 'approved' | 'rejected') => {
    setActionId(reservationId)
    const supabase = createClient()

    await supabase
      .from('reservations')
      .update({
        status:      action,
        reviewed_by: managerId,
        reviewed_at: new Date().toISOString(),
        notes:       notes || null,
      })
      .eq('id', reservationId)

    const { data: res } = await supabase
      .from('reservations')
      .select('student_id, bed_space_id')
      .eq('id', reservationId)
      .single()

    if (res) {
      await supabase
        .from('student_profiles')
        .update({ reservation_status: action })
        .eq('id', res.student_id)

      await supabase
        .from('bed_spaces')
        .update({ is_occupied: action === 'approved' })
        .eq('id', res.bed_space_id)
    }

    setReservations(prev =>
      prev.map(r => r.id === reservationId
        ? { ...r, status: action, reviewed_at: new Date().toISOString() }
        : r
      )
    )
    setExpandedId(null)
    setNotes('')
    setActionId(null)
  }

  const handleConfirmPayment = async (reservationId: string) => {
    setActionId(reservationId)
    const supabase = createClient()

    const { data: res } = await supabase
      .from('reservations')
      .select('student_id, room_id')
      .eq('id', reservationId)
      .single()

    if (!res) { setActionId(null); return }

    const { data: room } = await supabase
      .from('rooms')
      .select('price_per_session')
      .eq('id', res.room_id)
      .single()

    await supabase
      .from('reservations')
      .update({
        status:               'paid',
        payment_confirmed_by: managerId,
        paid_at:              new Date().toISOString(),
      })
      .eq('id', reservationId)

    await supabase
      .from('payments')
      .insert({
        reservation_id: reservationId,
        student_id:     res.student_id,
        amount:         room?.price_per_session ?? 0,
        confirmed_by:   managerId,
        confirmed_at:   new Date().toISOString(),
      })

    await supabase
      .from('student_profiles')
      .update({ payment_status: 'paid' })
      .eq('id', res.student_id)

    setReservations(prev =>
      prev.map(r => r.id === reservationId ? { ...r, status: 'paid' } : r)
    )
    setActionId(null)
  }

  const handleConfirmOccupancy = async (reservationId: string) => {
    setActionId(reservationId)
    const supabase = createClient()

    const { data: res } = await supabase
      .from('reservations')
      .select('student_id, bed_space_id')
      .eq('id', reservationId)
      .single()

    if (!res) { setActionId(null); return }

    await supabase
      .from('reservations')
      .update({
        status:      'occupied',
        occupied_at: new Date().toISOString(),
      })
      .eq('id', reservationId)

    await supabase
      .from('student_profiles')
      .update({
        reservation_status: 'occupied',
        bed_space_id:       res.bed_space_id,
      })
      .eq('id', res.student_id)

    setReservations(prev =>
      prev.map(r => r.id === reservationId ? { ...r, status: 'occupied' } : r)
    )
    setActionId(null)
  }

  return (
    <div className="space-y-7">

      <div>
        <div className="flex items-center gap-3">\n          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">\n            <ClipboardCheck size={17} className="text-emerald-400" />\n          </div>\n          <h1 className="text-white text-2xl font-semibold tracking-tight">Reservations</h1>\n        </div>
        <p className="text-zinc-400 text-sm mt-1">{reservations.length} total reservations</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'pending', 'approved', 'paid', 'occupied', 'rejected'].map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all border capitalize ${
              filterStatus === s
                ? 'bg-emerald-500/10 text-yellow-400 border-emerald-500/30'
                : 'bg-zinc-900/70 text-zinc-400 border-zinc-800/80 hover:text-white hover:border-zinc-700'
            }`}
          >
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">
          <ClipboardCheck size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No reservations found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(res => {
            const config     = STATUS_CONFIG[res.status]
            const isExpanded = expandedId === res.id
            const isLoading  = actionId === res.id
            const hasReceipt = !!res.receipt_url
            const initials   = res.profiles?.full_name
              ?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) ?? 'ST'

            return (
              <div key={res.id} className="group bg-zinc-900/70 border border-zinc-800/70 rounded-2xl overflow-hidden shadow-[0_10px_35px_rgba(0,0,0,0.16)] hover:border-zinc-700 transition-all duration-200">

                {/* Row header */}
                <div
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-zinc-800/40 transition-all"
                  onClick={() => setExpandedId(isExpanded ? null : res.id)}
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-emerald-300 text-xs font-bold">{initials}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-white font-semibold text-sm">
                        {res.profiles?.full_name ?? 'Unknown'}
                      </p>
                      {hasReceipt && res.status === 'approved' && (
                        <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg font-medium flex items-center gap-1">
                          <FileCheck size={10} />
                          Receipt uploaded
                        </span>
                      )}
                    </div>
                    <p className="text-zinc-500 text-xs mt-0.5">
                      {res.student_profiles?.matric_number ?? '—'} · Room {res.rooms?.room_number ?? '—'} · Bed {res.bed_spaces?.label ?? '—'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${config?.bg} ${config?.text} ${config?.border}`}>
                      {config?.label}
                    </span>
                    {isExpanded
                      ? <ChevronUp size={16} className="text-zinc-500" />
                      : <ChevronDown size={16} className="text-zinc-500" />
                    }
                  </div>
                </div>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="border-t border-zinc-800/70 bg-zinc-950/25 p-5 space-y-5">

                    {/* Detail grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        { label: 'Department', value: res.student_profiles?.department ?? '—' },
                        { label: 'Level',      value: res.student_profiles?.level ? `${res.student_profiles.level} Level` : '—' },
                        { label: 'Gender',     value: res.student_profiles?.gender ?? '—' },
                        { label: 'Phone',      value: res.profiles?.phone ?? '—' },
                        { label: 'Room',       value: res.rooms?.room_number ? `Room ${res.rooms.room_number}` : '—' },
                        { label: 'Floor',      value: res.rooms?.floor ? `Floor ${res.rooms.floor}` : '—' },
                        { label: 'Price',      value: res.rooms?.price_per_session ? `₦${Number(res.rooms.price_per_session).toLocaleString()}` : '—' },
                        { label: 'Session',    value: res.session },
                        { label: 'Submitted',  value: new Date(res.submitted_at).toLocaleDateString() },
                        { label: 'Reviewed',   value: res.reviewed_at ? new Date(res.reviewed_at).toLocaleDateString() : 'Not yet' },
                      ].map(({ label, value }) => (
                        <div key={label}>
                          <p className="text-zinc-500 text-[11px] uppercase tracking-wide">{label}</p>
                          <p className="text-white text-sm font-medium mt-0.5 capitalize">{value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Receipt preview */}
                    {hasReceipt && (
                      <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3">
                        <FileCheck size={16} className="text-emerald-400 flex-shrink-0" />
                        <p className="text-emerald-400 text-sm font-medium flex-1">
                          Payment receipt uploaded by student
                        </p>
                        <a
                          href={res.receipt_url!}
                          target="_blank"
                          rel="noreferrer"
                          onClick={e => e.stopPropagation()}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 rounded-lg text-xs font-medium transition-all flex-shrink-0"
                        >
                          <Eye size={12} />
                          View Receipt
                        </a>
                      </div>
                    )}

                    {/* Notes input for pending */}
                    {res.status === 'pending' && (
                      <div className="space-y-1.5">
                        <label className="text-zinc-400 text-xs font-medium">
                          Notes (optional — shown to student on rejection)
                        </label>
                        <input
                          value={notes}
                          onChange={e => setNotes(e.target.value)}
                          placeholder="Reason for rejection…"
                          className="w-full bg-zinc-950/70 border border-zinc-800 rounded-xl px-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm"
                        />
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex gap-3 flex-wrap">

                      {res.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleAction(res.id, 'rejected')}
                            disabled={isLoading}
                            className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 border border-red-500/20 text-red-300 hover:bg-red-500/20 rounded-lg text-sm font-medium transition-all disabled:opacity-50"
                          >
                            {isLoading ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                            Reject
                          </button>
                          <button
                            onClick={() => handleAction(res.id, 'approved')}
                            disabled={isLoading}
                            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 hover:bg-emerald-500/20 rounded-lg text-sm font-medium transition-all disabled:opacity-50"
                          >
                            {isLoading ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                            Approve
                          </button>
                        </>
                      )}

                      {res.status === 'approved' && (
                        <div className="flex flex-col gap-2 w-full">
                          {!hasReceipt && (
                            <p className="text-amber-400 text-xs">
                              Waiting for student to upload payment receipt.
                            </p>
                          )}
                          <button
                            onClick={() => handleConfirmPayment(res.id)}
                            disabled={isLoading}
                            className="flex items-center gap-2 px-4 py-2.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 hover:bg-blue-500/20 rounded-xl text-sm font-medium transition-all disabled:opacity-50 w-fit"
                          >
                            {isLoading ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                            Confirm Payment
                          </button>
                        </div>
                      )}

                      {res.status === 'paid' && (
                        <button
                          onClick={() => handleConfirmOccupancy(res.id)}
                          disabled={isLoading}
                          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 hover:bg-emerald-500/20 rounded-lg text-sm font-medium transition-all disabled:opacity-50"
                        >
                          {isLoading ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                          Confirm Occupancy
                        </button>
                      )}

                      {['occupied', 'rejected', 'cancelled'].includes(res.status) && (
                        <p className="text-zinc-500 text-sm py-2">
                          {res.status === 'occupied'
                            ? 'Student is currently occupying this room.'
                            : 'This reservation is closed.'}
                        </p>
                      )}
                    </div>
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