import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ReportsClient from './reports-client'

export default async function OwnerReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'owner') redirect('/login')

  const { data: hostels } = await supabase
    .from('hostels')
    .select('id, name')
    .eq('is_active', true)
    .order('name')

  const { data: students } = await supabase
    .from('student_profiles')
    .select('id, matric_number, department, faculty, level, gender, session, is_flagged, reservation_status, payment_status, hostel_id')
    .order('created_at', { ascending: false })

  const studentIds  = (students ?? []).map(s => s.id)
  const hostelIds   = [...new Set((students ?? []).map(s => s.hostel_id).filter(Boolean))]

  const [
    { data: profileNames },
    { data: bedSpaces },
    { data: cautionFees },
  ] = await Promise.all([
    studentIds.length > 0
      ? supabase.from('profiles').select('id, full_name, phone').in('id', studentIds)
      : Promise.resolve({ data: [] }),
    studentIds.length > 0
      ? supabase.from('student_profiles').select('id, bed_space_id').in('id', studentIds)
      : Promise.resolve({ data: [] }),
    studentIds.length > 0
      ? supabase.from('caution_fees').select('student_id, original_amount, remaining_balance').in('student_id', studentIds)
      : Promise.resolve({ data: [] }),
  ])

  // Get bed + room info
  const bedSpaceIds = (bedSpaces ?? []).map(b => b.bed_space_id).filter(Boolean)
  const { data: beds } = bedSpaceIds.length > 0
    ? await supabase.from('bed_spaces').select('id, label, room_id').in('id', bedSpaceIds)
    : { data: [] }

  const roomIds = [...new Set((beds ?? []).map(b => b.room_id).filter(Boolean))]
  const { data: rooms } = roomIds.length > 0
    ? await supabase.from('rooms').select('id, room_number').in('id', roomIds)
    : { data: [] }

  const enriched = (students ?? []).map(s => {
    const bedInfo  = bedSpaces?.find(b => b.id === s.id)
    const bed      = beds?.find(b => b.id === bedInfo?.bed_space_id)
    const room     = rooms?.find(r => r.id === bed?.room_id)
    const hostel   = hostels?.find(h => h.id === s.hostel_id)
    const fee      = cautionFees?.find(f => f.student_id === s.id)
    const profile  = profileNames?.find(p => p.id === s.id)

    return {
      id:                 s.id,
      full_name:          profile?.full_name ?? '',
      phone:              profile?.phone ?? '',
      matric_number:      s.matric_number,
      department:         s.department,
      faculty:            s.faculty,
      level:              s.level,
      gender:             s.gender,
      session:            s.session ?? '',
      is_flagged:         s.is_flagged,
      reservation_status: s.reservation_status ?? '',
      payment_status:     s.payment_status,
      hostel_name:        hostel?.name ?? '',
      room_number:        room?.room_number ?? '',
      bed_label:          bed?.label ?? '',
      caution_original:   fee?.original_amount ?? 0,
      caution_remaining:  fee?.remaining_balance ?? 0,
    }
  })

  return <ReportsClient students={enriched} hostels={hostels ?? []} />
}