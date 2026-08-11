import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CautionFeeClient from './caution-fee-client'

export default async function ManagerCautionFeePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hostel_id')
    .eq('id', user.id)
    .single()

  if (!profile?.hostel_id) redirect('/manager')

  // Get all students in this hostel
  const { data: students } = await supabase
    .from('student_profiles')
    .select('id, matric_number')
    .eq('hostel_id', profile.hostel_id)

  const studentIds = (students ?? []).map(s => s.id)

  const { data: studentNames } = studentIds.length > 0
    ? await supabase.from('profiles').select('id, full_name').in('id', studentIds)
    : { data: [] }

  // Get all caution fees for this hostel
  const { data: cautionFees } = await supabase
    .from('caution_fees')
    .select('id, student_id, original_amount, remaining_balance, created_at')
    .eq('hostel_id', profile.hostel_id)
    .order('created_at', { ascending: false })

  const feeIds = (cautionFees ?? []).map(f => f.id)

  const { data: deductions } = feeIds.length > 0
    ? await supabase
        .from('caution_fee_deductions')
        .select('id, caution_fee_id, student_id, amount, item_damaged, description, created_at')
        .in('caution_fee_id', feeIds)
        .order('created_at', { ascending: false })
    : { data: [] }

  const studentList = (students ?? []).map(s => ({
    id:            s.id,
    matric_number: s.matric_number,
    full_name:     studentNames?.find(p => p.id === s.id)?.full_name ?? 'Unknown',
    caution_fee:   cautionFees?.find(f => f.student_id === s.id) ?? null,
  }))

  return (
    <CautionFeeClient
      students={studentList}
      deductions={deductions ?? []}
      hostelId={profile.hostel_id}
      managerId={user.id}
    />
  )
}