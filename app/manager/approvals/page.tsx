import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ApprovalsClient from './approvals-client'

export default async function ManagerApprovalsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hostel_id')
    .eq('id', user.id)
    .single()

  if (!profile?.hostel_id) redirect('/manager')

  // Step 1 — reservations only, no joins
  const { data: reservations } = await supabase
    .from('reservations')
    .select('id, status, session, notes, submitted_at, reviewed_at, student_id, room_id, bed_space_id, receipt_url')
    .eq('hostel_id', profile.hostel_id)
    .order('submitted_at', { ascending: false })

  if (!reservations || reservations.length === 0) {
    return <ApprovalsClient reservations={[]} managerId={user.id} />
  }

  const studentIds = [...new Set(reservations.map(r => r.student_id))]
  const roomIds    = [...new Set(reservations.map(r => r.room_id))]
  const bedIds     = [...new Set(reservations.map(r => r.bed_space_id))]

  // Step 2 — fetch related data separately
  const [
    { data: profiles },
    { data: studentProfiles },
    { data: rooms },
    { data: bedSpaces },
  ] = await Promise.all([
    supabase.from('profiles').select('id, full_name, phone').in('id', studentIds),
    supabase.from('student_profiles').select('id, matric_number, department, level, gender').in('id', studentIds),
    supabase.from('rooms').select('id, room_number, floor, price_per_session').in('id', roomIds),
    supabase.from('bed_spaces').select('id, label').in('id', bedIds),
  ])

  // Step 3 — merge
  const enriched = reservations.map(r => ({
    ...r,
    profiles:         profiles?.find(p => p.id === r.student_id) ?? null,
    student_profiles: studentProfiles?.find(sp => sp.id === r.student_id) ?? null,
    rooms:            rooms?.find(rm => rm.id === r.room_id) ?? null,
    bed_spaces:       bedSpaces?.find(b => b.id === r.bed_space_id) ?? null,
  }))

  return <ApprovalsClient reservations={enriched} managerId={user.id} />
}