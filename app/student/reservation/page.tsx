import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ClipboardList } from 'lucide-react'
import ReservationDetail from './reservation-detail'
import Link from 'next/link'

export default async function StudentReservationPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: reservations } = await supabase
    .from('reservations')
    .select(`
      id, status, session, notes, submitted_at,
      reviewed_at, paid_at, occupied_at, receipt_url,
      rooms ( room_number, floor, price_per_session ),
      hostels ( name ),
      bed_spaces ( label )
    `)
    .eq('student_id', user.id)
    .order('submitted_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">My Reservations</h1>
        <p className="text-slate-400 text-sm mt-1">
          {reservations?.length ?? 0} total reservations
        </p>
      </div>

      {!reservations || reservations.length === 0 ? (
        <div className="text-center py-20">
          <ClipboardList size={40} className="mx-auto mb-3 text-slate-700" />
          <p className="text-slate-400 text-sm">No reservations yet.</p>
          <Link
            href="/student/rooms"
            className="text-blue-400 text-xs mt-2 inline-block hover:text-blue-300 transition-colors"
          >
            Browse rooms →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map(res => (
            <ReservationDetail
              key={res.id}
              reservation={res}
              userId={user.id}
            />
          ))}
        </div>
      )}
    </div>
  )
}