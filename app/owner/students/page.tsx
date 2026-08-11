import { createClient } from '@/lib/supabase/server'
import StudentsClient from './students-client'

export default async function OwnerStudentsPage() {
  const supabase = await createClient()

  const { data: hostels } = await supabase
    .from('hostels')
    .select('id, name')
    .eq('is_active', true)
    .order('name')

  const { data: students } = await supabase
    .from('student_profiles')
    .select(`
      id, matric_number, department, faculty,
      level, gender, is_flagged, session,
      reservation_status, payment_status,
      profiles ( full_name, phone, created_at ),
      hostels ( id, name ),
      bed_spaces (
        label,
        rooms ( room_number )
      )
    `)
    .order('created_at', { referencedTable: 'profiles', ascending: false })

  return <StudentsClient hostels={hostels ?? []} students={students ?? []} />
}