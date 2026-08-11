import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ComplaintsManagerClient from './complaints-manager-client'

export default async function ManagerComplaintsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hostel_id')
    .eq('id', user.id)
    .single()

  if (!profile?.hostel_id) redirect('/manager')

  // Step 1 — complaints with direct FK joins only
  const { data: complaints } = await supabase
    .from('complaints')
    .select(`
      id, title, description, status,
      submitted_at, updated_at, student_id,
      rooms ( room_number )
    `)
    .eq('hostel_id', profile.hostel_id)
    .order('submitted_at', { ascending: false })

  // Step 2 — get student names separately
  const studentIds = (complaints ?? []).map(c => c.student_id)

  const { data: studentProfiles } = studentIds.length > 0
    ? await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', studentIds)
    : { data: [] }

  // Step 3 — merge
  const enriched = (complaints ?? []).map(c => ({
    ...c,
    profiles: studentProfiles?.find(p => p.id === c.student_id) ?? null,
  }))

  return <ComplaintsManagerClient complaints={enriched} managerId={user.id} />
}