import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BedDouble } from 'lucide-react'

const AVAILABILITY_CONFIG = {
  available: { label: 'Available', dot: 'bg-emerald-400', text: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20' },
  partial:   { label: 'Partial',   dot: 'bg-amber-400',   text: 'text-amber-400',   bg: 'bg-amber-400/10 border-amber-400/20'     },
  full:      { label: 'Full',      dot: 'bg-slate-500',   text: 'text-slate-400',   bg: 'bg-slate-500/10 border-slate-500/20'     },
}

export default async function ManagerRoomsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hostel_id')
    .eq('id', user.id)
    .single()

  if (!profile?.hostel_id) redirect('/manager')

  const { data: rooms } = await supabase
    .from('rooms')
    .select(`
      id, room_number, floor, total_beds, occupied_beds, availability, price_per_session,
      bed_spaces ( id, label, is_occupied )
    `)
    .eq('hostel_id', profile.hostel_id)
    .eq('is_active', true)
    .order('room_number')

  const total    = rooms?.length ?? 0
  const available = rooms?.filter(r => r.availability === 'available').length ?? 0
  const partial   = rooms?.filter(r => r.availability === 'partial').length ?? 0
  const full      = rooms?.filter(r => r.availability === 'full').length ?? 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">Room Occupancy</h1>
        <p className="text-slate-400 text-sm mt-1">{total} rooms total</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Available', value: available, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
          { label: 'Partial',   value: partial,   color: 'text-amber-400',   bg: 'bg-amber-500/10 border-amber-500/20'     },
          { label: 'Full',      value: full,      color: 'text-slate-400',   bg: 'bg-slate-500/10 border-slate-500/20'     },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`${bg} border rounded-2xl p-4 text-center`}>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-slate-500 text-xs mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Room grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {rooms?.map(room => {
          const config = AVAILABILITY_CONFIG[room.availability as keyof typeof AVAILABILITY_CONFIG]
          return (
            <div key={room.id} className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-white font-bold">Room {room.room_number}</p>
                  <p className="text-slate-500 text-xs mt-0.5">Floor {room.floor}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex items-center gap-1.5 ${config.bg} ${config.text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                  {config.label}
                </span>
              </div>
              <div className="flex gap-2 mb-3">
                {room.bed_spaces.map(bed => (
                  <div
                    key={bed.id}
                    className={`flex-1 h-10 rounded-xl border flex items-center justify-center text-xs font-bold ${
                      bed.is_occupied
                        ? 'bg-slate-700/50 border-slate-600/30 text-slate-500'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    }`}
                  >
                    {bed.label}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <p className="text-slate-500 text-xs">{room.occupied_beds}/{room.total_beds} occupied</p>
                <p className="text-white text-xs font-medium">₦{Number(room.price_per_session).toLocaleString()}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}