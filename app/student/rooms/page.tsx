import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import RoomBrowserClient from './room-browser-client'

export default async function StudentRoomsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Get student's hostel
  const { data: studentProfile } = await supabase
    .from('student_profiles')
    .select('hostel_id, reservation_status, hostels ( name )')
    .eq('id', user.id)
    .single()

  if (!studentProfile?.hostel_id) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-400 text-sm">No hostel assigned to your account. Contact management.</p>
      </div>
    )
  }

  // Get rooms for this hostel
  const { data: rooms } = await supabase
    .from('rooms')
    .select(`
      id, room_number, floor, total_beds,
      occupied_beds, availability, price_per_session,
      bed_spaces ( id, label, is_occupied )
    `)
    .eq('hostel_id', studentProfile.hostel_id)
    .eq('is_active', true)
    .order('room_number')

  return (
    <RoomBrowserClient
      rooms={rooms ?? []}
      hostelName={(studentProfile.hostels as any)?.name ?? ''}
      hostelId={studentProfile.hostel_id}
      userId={user.id}
      reservationStatus={studentProfile.reservation_status}
    />
  )
}