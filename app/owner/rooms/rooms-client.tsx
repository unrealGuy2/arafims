'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { BedDouble, Plus, ChevronDown, ChevronUp, Loader2 } from 'lucide-react'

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
  hostel_id: string
  hostels: { name: string } | null
  bed_spaces: BedSpace[]
}

interface Hostel {
  id: string
  name: string
}

interface Props {
  hostels: Hostel[]
  rooms: Room[]
}

const AVAILABILITY_CONFIG = {
  available: { label: 'Available',  dot: 'bg-emerald-400', text: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20' },
  partial:   { label: 'Partial',    dot: 'bg-amber-400',   text: 'text-amber-400',   bg: 'bg-amber-400/10 border-amber-400/20' },
  full:      { label: 'Full',       dot: 'bg-slate-500',   text: 'text-slate-400',   bg: 'bg-slate-500/10 border-slate-500/20' },
}

const inputClass = 'w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all text-sm'

export default function RoomsClient({ hostels, rooms: initialRooms }: Props) {
  const [rooms, setRooms]               = useState<Room[]>(initialRooms)
  const [filterHostel, setFilterHostel] = useState('all')
  const [expandedRoom, setExpandedRoom] = useState<string | null>(null)
  const [showAddRoom, setShowAddRoom]   = useState(false)
  const [saving, setSaving]             = useState(false)
  const [error, setError]               = useState('')

  // Add room form
  const [roomForm, setRoomForm] = useState({
    hostel_id: '',
    room_number: '',
    floor: '1',
    total_beds: '4',
    price_per_session: '',
  })

  const filtered = filterHostel === 'all'
    ? rooms
    : rooms.filter(r => r.hostel_id === filterHostel)

  const updateRoom = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setRoomForm(prev => ({ ...prev, [field]: e.target.value }))

  const handleAddRoom = async () => {
    if (!roomForm.hostel_id || !roomForm.room_number || !roomForm.price_per_session) {
      setError('Please fill in all required fields.')
      return
    }

    setSaving(true)
    setError('')
    const supabase = createClient()

    const totalBeds = parseInt(roomForm.total_beds)

    // Insert room
    const { data: newRoom, error: roomError } = await supabase
      .from('rooms')
      .insert({
        hostel_id:         roomForm.hostel_id,
        room_number:       roomForm.room_number.trim(),
        floor:             parseInt(roomForm.floor),
        total_beds:        totalBeds,
        price_per_session: parseFloat(roomForm.price_per_session),
      })
      .select(`
        id, room_number, floor, total_beds,
        occupied_beds, availability, price_per_session, hostel_id,
        hostels ( name )
      `)
      .single()

    if (roomError) {
      setError(roomError.message)
      setSaving(false)
      return
    }

    // Auto-create bed spaces (A, B, C, D...)
    const LABELS = ['A','B','C','D','E','F','G','H']
    const bedSpaces = LABELS.slice(0, totalBeds).map(label => ({
      room_id: newRoom.id,
      label,
    }))

    const { data: newBeds } = await supabase
      .from('bed_spaces')
      .insert(bedSpaces)
      .select('id, label, is_occupied')

    setRooms(prev => [...prev, { ...newRoom, hostels: newRoom.hostels, bed_spaces: newBeds ?? [] }])
    setRoomForm({ hostel_id: '', room_number: '', floor: '1', total_beds: '4', price_per_session: '' })
    setShowAddRoom(false)
    setSaving(false)
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-2xl font-bold">Rooms</h1>
          <p className="text-slate-400 text-sm mt-1">{rooms.length} rooms across all hostels</p>
        </div>
        <button
          onClick={() => { setShowAddRoom(true); setError('') }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all"
        >
          <Plus size={16} />
          Add Room
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilterHostel('all')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
            filterHostel === 'all'
              ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
              : 'bg-slate-800/40 text-slate-400 border-slate-700/40 hover:text-white'
          }`}
        >
          All Hostels
        </button>
        {hostels.map(h => (
          <button
            key={h.id}
            onClick={() => setFilterHostel(h.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
              filterHostel === h.id
                ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                : 'bg-slate-800/40 text-slate-400 border-slate-700/40 hover:text-white'
            }`}
          >
            {h.name}
          </button>
        ))}
      </div>

      {/* Add Room Modal */}
      {showAddRoom && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-white font-bold text-lg mb-5">Add New Room</h2>

            {error && (
              <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm text-slate-300 font-medium">Hostel *</label>
                <select value={roomForm.hostel_id} onChange={updateRoom('hostel_id')} className={inputClass}>
                  <option value="">Select hostel</option>
                  {hostels.map(h => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm text-slate-300 font-medium">Room Number *</label>
                  <input
                    value={roomForm.room_number}
                    onChange={updateRoom('room_number')}
                    placeholder="e.g. 101"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm text-slate-300 font-medium">Floor</label>
                  <input
                    type="number"
                    min="1"
                    value={roomForm.floor}
                    onChange={updateRoom('floor')}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm text-slate-300 font-medium">Number of Beds *</label>
                  <select value={roomForm.total_beds} onChange={updateRoom('total_beds')} className={inputClass}>
                    {[2,3,4,5,6,8].map(n => (
                      <option key={n} value={n}>{n} beds</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm text-slate-300 font-medium">Price / Session (₦) *</label>
                  <input
                    type="number"
                    value={roomForm.price_per_session}
                    onChange={updateRoom('price_per_session')}
                    placeholder="e.g. 150000"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setShowAddRoom(false); setError('') }}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium py-2.5 rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleAddRoom}
                disabled={saving}
                className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium py-2.5 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {saving ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : 'Add Room'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rooms list */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <BedDouble size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No rooms yet. Add your first room.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(room => {
            const config = AVAILABILITY_CONFIG[room.availability as keyof typeof AVAILABILITY_CONFIG]
            const isExpanded = expandedRoom === room.id

            return (
              <div key={room.id} className="bg-slate-900/50 border border-slate-800/50 rounded-2xl overflow-hidden">

                {/* Room row */}
                <div
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-slate-800/20 transition-all"
                  onClick={() => setExpandedRoom(isExpanded ? null : room.id)}
                >
                  <div className="w-10 h-10 bg-slate-800 border border-slate-700/50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <BedDouble size={16} className="text-slate-400" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-white font-semibold text-sm">Room {room.room_number}</p>
                      <span className={`px-2 py-0.5 rounded-lg text-xs font-medium border ${config.bg} ${config.text}`}>
                        <span className={`inline-block w-1.5 h-1.5 rounded-full ${config.dot} mr-1.5`} />
                        {config.label}
                      </span>
                    </div>
                    <p className="text-slate-500 text-xs mt-0.5">
                      {room.hostels?.name} · Floor {room.floor} · {room.occupied_beds}/{room.total_beds} beds occupied
                    </p>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <p className="text-white text-sm font-semibold">₦{Number(room.price_per_session).toLocaleString()}</p>
                    <p className="text-slate-500 text-xs">per session</p>
                  </div>

                  <div className="text-slate-500 flex-shrink-0">
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>

                {/* Bed spaces */}
                {isExpanded && (
                  <div className="border-t border-slate-800/50 p-4">
                    <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-3">Bed Spaces</p>
                    <div className="flex gap-2 flex-wrap">
                      {room.bed_spaces.map(bed => (
                        <div
                          key={bed.id}
                          className={`w-12 h-12 rounded-xl border flex items-center justify-center text-sm font-bold transition-all ${
                            bed.is_occupied
                              ? 'bg-slate-700/50 border-slate-600/50 text-slate-500'
                              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          }`}
                        >
                          {bed.label}
                        </div>
                      ))}
                    </div>
                    <p className="text-slate-600 text-xs mt-3">
                      Green = available · Grey = occupied
                    </p>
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