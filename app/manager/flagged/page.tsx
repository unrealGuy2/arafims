import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import FlaggedClient from './flagged-client'

export default async function ManagerFlaggedPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hostel_id')
    .eq('id', user.id)
    .single()

  if (!profile?.hostel_id) redirect('/manager')

  const { data: reports } = await supabase
    .from('misconduct_reports')
    .select(`
      id, category, description, status, created_at,
      profiles!misconduct_reports_student_id_fkey ( full_name ),
      reporter:profiles!misconduct_reports_reported_by_fkey ( full_name )
    `)
    .eq('hostel_id', profile.hostel_id)
    .order('created_at', { ascending: false })

  const { data: flags } = await supabase
    .from('disciplinary_flags')
    .select(`
      id, reason, is_active, created_at,
      profiles!disciplinary_flags_student_id_fkey ( full_name )
    `)
    .eq('hostel_id', profile.hostel_id)
    .order('created_at', { ascending: false })

  return (
    <FlaggedClient
      reports={reports ?? []}
      flags={flags ?? []}
      managerId={user.id}
      hostelId={profile.hostel_id}
    />
  )
}