import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import MisconductClient from './misconduct-client'

export default async function ReceptionistMisconductPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hostel_id')
    .eq('id', user.id)
    .single()

  if (!profile?.hostel_id) redirect('/receptionist')

  const { data: students } = await supabase
    .from('student_profiles')
    .select('id, matric_number')
    .eq('hostel_id', profile.hostel_id)

  const studentIds = (students ?? []).map(s => s.id)
  const { data: studentNames } = studentIds.length > 0
    ? await supabase.from('profiles').select('id, full_name').in('id', studentIds)
    : { data: [] }

  const studentList = (students ?? []).map(s => ({
    id:            s.id,
    matric_number: s.matric_number,
    full_name:     studentNames?.find(p => p.id === s.id)?.full_name ?? 'Unknown',
  }))

  const { data: reports } = await supabase
    .from('misconduct_reports')
    .select('id, category, description, status, created_at, student_id')
    .eq('hostel_id', profile.hostel_id)
    .eq('reported_by', user.id)
    .order('created_at', { ascending: false })

  const reportStudentIds = [...new Set((reports ?? []).map(r => r.student_id))]
  const { data: reportNames } = reportStudentIds.length > 0
    ? await supabase.from('profiles').select('id, full_name').in('id', reportStudentIds)
    : { data: [] }

  const enrichedReports = (reports ?? []).map(r => ({
    ...r,
    student_name: reportNames?.find(p => p.id === r.student_id)?.full_name ?? 'Unknown',
  }))

  return (
    <MisconductClient
      students={studentList}
      reports={enrichedReports}
      hostelId={profile.hostel_id}
      reportedBy={user.id}
    />
  )
}