import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ComplaintsClient from './complaints-client'

export default async function StudentComplaintsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: studentProfile } = await supabase
    .from('student_profiles')
    .select(`
      hostel_id,
      bed_spaces ( rooms ( id, room_number ) )
    `)
    .eq('id', user.id)
    .single()

  // If no bed space assigned yet, try to get room from their reservation
  let roomId     = (studentProfile?.bed_spaces as any)?.rooms?.id ?? ''
  let roomNumber = (studentProfile?.bed_spaces as any)?.rooms?.room_number ?? ''

  if (!roomId) {
    const { data: reservation } = await supabase
      .from('reservations')
      .select('room_id, rooms ( room_number )')
      .eq('student_id', user.id)
      .in('status', ['pending', 'approved', 'paid', 'occupied'])
      .order('submitted_at', { ascending: false })
      .limit(1)
      .single()

    if (reservation) {
      roomId     = reservation.room_id
      roomNumber = (reservation.rooms as any)?.room_number ?? ''
    }
  }

  const { data: complaints } = await supabase
    .from('complaints')
    .select('id, title, description, status, submitted_at, updated_at')
    .eq('student_id', user.id)
    .order('submitted_at', { ascending: false })

  return (
    <ComplaintsClient
      complaints={complaints ?? []}
      userId={user.id}
      hostelId={studentProfile?.hostel_id ?? ''}
      roomId={roomId}
      roomNumber={roomNumber}
    />
  )
}