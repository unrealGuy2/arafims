'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { BedDouble, Loader2, CheckCircle } from 'lucide-react'

interface BedSpace {
  id: string
  label: string
  is_occupied: boolean
}

interface Room {
  id: string
  room_number: string
  floor: number
  total_beds: number
  occupied_beds: number
  availability: string
  price_per_session: number
  bed_spaces: BedSpace[]
}

interface Props {
  rooms: Room[]
  hostelName: string
  hostelId: string
  userId: string
  reservationStatus: string | null
}

const AVAILABILITY = {
  available: { label: 'Available', dot: 'bg-emerald-400', badge: 'bg-emerald-400/10 border-emerald-400/20 text-emerald-400' },
  partial:   { label: 'Partial',   dot: 'bg-amber-400',   badge: 'bg-amber-400/10 border-amber-400/20 text-amber-400'       },
  full:      { label: 'Full',      dot: 'bg-slate-500',   badge: 'bg-slate-500/10 border-slate-500/20 text-slate-400'       },
}

export default function RoomBrowserClient({
  rooms, hostelName, hostelId, userId, reservationStatus,
}: Props) {
  const [selected, setSelected]         = useState<Room | null>(null)
  const [selectedBed, setSelectedBed]   = useState<BedSpace | null>(null)
  const [submitting, setSubmitting]     = useState(false)
  const [success, setSuccess]           = useState(false)
  const [error, setError]               = useState('')
  const [filterFloor, setFilterFloor]   = useState('all')

  const hasActiveReservation = reservationStatus &&
    ['pending', 'approved', 'paid', 'occupied'].includes(reservationStatus)

  const floors = [...new Set(rooms.map(r => r.floor))].sort()

  const filtered = filterFloor === 'all'
    ? rooms
    : rooms.filter(r => r.floor === parseInt(filterFloor))

  const handleSelectRoom = (room: Room) => {
    if (room.availability === 'full') return
    setSelected(room)
    setSelectedBed(null)
    setError('')
  }

  const handleSubmitReservation = async () => {
    if (!selected || !selectedBed) {
      setError('Please select a bed space.')
      return
    }

    setSubmitting(true)
    setError('')

    const supabase = createClient()

    const { error: resError } = await supabase
      .from('reservations')
      .insert({
        student_id:   userId,
        hostel_id:    hostelId,
        room_id:      selected.id,
        bed_space_id: selectedBed.id,
        status:       'pending',
        session:      '2024/2025',
      })

    if (resError) {
      setError(resError.message)
      setSubmitting(false)
      return
    }

    // Update student profile reservation status
    await supabase
      .from('student_profiles')
      .update({ reservation_status: 'pending' })
      .eq('id', userId)

    setSuccess(true)
    setSubmitting(false)
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center space-y-4">
        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center">
          <CheckCircle size={32} className="text-emerald-400" />
        </div>
        <div>
          <h2 className="text-white font-bold text-xl">Reservation Submitted</h2>
          <p className="text-slate-400 text-sm mt-2">
            Your reservation for Room {selected?.room_number} · Bed {selectedBed?.label} is now pending review.
          </p>
          <p className="text-slate-500 text-xs mt-1">
            You will be notified once the manager approves it.
          </p>
        </div>
        <a href="/student" className="text-blue-400 text-sm hover:text-blue-300 transition-colors">
          Back to dashboard →
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-white text-2xl font-bold">Browse Rooms</h1>
        <p className="text-slate-400 text-sm mt-1">{hostelName} · {rooms.length} rooms</p>
      </div>

      {/* Already has reservation */}
      {hasActiveReservation && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4">
          <p className="text-amber-400 text-sm font-medium">
            You already have an active reservation ({reservationStatus}).
          </p>
          <p className="text-amber-400/70 text-xs mt-1">
            You cannot submit a new reservation until your current one is resolved.
          </p>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 flex-wrap">
        <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Availability</p>
        {Object.entries(AVAILABILITY).map(([key, val]) => (
          <div key={key} className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${val.dot}`} />
            <span className="text-slate-400 text-xs">{val.label}</span>
          </div>
        ))}
      </div>

      {/* Floor filter */}
      {floors.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilterFloor('all')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
              filterFloor === 'all'
                ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                : 'bg-slate-800/40 text-slate-400 border-slate-700/40 hover:text-white'
            }`}
          >
            All Floors
          </button>
          {floors.map(f => (
            <button
              key={f}
              onClick={() => setFilterFloor(String(f))}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                filterFloor === String(f)
                  ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                  : 'bg-slate-800/40 text-slate-400 border-slate-700/40 hover:text-white'
              }`}
            >
              Floor {f}
            </button>
          ))}
        </div>
      )}

      {/* Room grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(room => {
          const config  = AVAILABILITY[room.availability as keyof typeof AVAILABILITY]
          const isFull  = room.availability === 'full'
          const isSelected = selected?.id === room.id

          return (
            <div
              key={room.id}
              onClick={() => !hasActiveReservation && handleSelectRoom(room)}
              className={`rounded-2xl border p-5 transition-all duration-200 ${
                isFull || hasActiveReservation
                  ? 'opacity-60 cursor-not-allowed border-slate-800/50 bg-slate-900/30'
                  : isSelected
                  ? 'border-blue-500/50 bg-blue-500/5 cursor-pointer'
                  : 'border-slate-800/50 bg-slate-900/50 hover:border-slate-700/70 cursor-pointer'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-white font-bold text-lg">Room {room.room_number}</p>
                  <p className="text-slate-500 text-xs mt-0.5">Floor {room.floor}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex items-center gap-1.5 ${config.badge}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                  {config.label}
                </span>
              </div>

              {/* Bed grid */}
              <div className="flex gap-2 mb-4">
                {room.bed_spaces.map(bed => (
                  <div
                    key={bed.id}
                    className={`flex-1 h-10 rounded-xl border flex items-center justify-center text-xs font-bold transition-all ${
                      bed.is_occupied
                        ? 'bg-slate-800/50 border-slate-700/30 text-slate-600'
                        : isSelected && selectedBed?.id === bed.id
                        ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                    }`}
                    onClick={e => {
                      if (!isSelected || bed.is_occupied || hasActiveReservation) return
                      e.stopPropagation()
                      setSelectedBed(bed)
                    }}
                  >
                    {bed.label}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <p className="text-slate-400 text-xs">
                  {room.occupied_beds}/{room.total_beds} beds occupied
                </p>
                <p className="text-white text-sm font-semibold">
                  ₦{Number(room.price_per_session).toLocaleString()}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Reservation panel */}
      {selected && !hasActiveReservation && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-lg px-4 z-50">
          <div className="bg-slate-900 border border-slate-700/60 rounded-2xl p-4 shadow-2xl shadow-black/50 backdrop-blur-xl">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-white font-semibold text-sm">
                  Room {selected.room_number}
                  {selectedBed ? ` · Bed ${selectedBed.label}` : ' — Select a bed above'}
                </p>
                <p className="text-slate-400 text-xs mt-0.5">
                  ₦{Number(selected.price_per_session).toLocaleString()} per session
                </p>
              </div>
              <button
                onClick={() => { setSelected(null); setSelectedBed(null) }}
                className="text-slate-500 hover:text-white text-xs transition-colors"
              >
                Cancel
              </button>
            </div>

            {error && (
              <p className="text-red-400 text-xs mb-3">{error}</p>
            )}

            <button
              onClick={handleSubmitReservation}
              disabled={submitting || !selectedBed}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              {submitting
                ? <><Loader2 size={14} className="animate-spin" /> Submitting…</>
                : 'Submit Reservation Request'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}