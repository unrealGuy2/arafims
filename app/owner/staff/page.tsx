import { createClient } from '@/lib/supabase/server'
import StaffClient from './staff-client'

export default async function OwnerStaffPage() {
  const supabase = await createClient()

  const { data: hostels } = await supabase
    .from('hostels')
    .select('id, name')
    .eq('is_active', true)
    .order('name')

  const { data: staff } = await supabase
    .from('profiles')
    .select(`
      id, full_name, phone, role, is_active, created_at,
      hostels ( name )
    `)
    .in('role', ['manager', 'receptionist'])
    .order('created_at', { ascending: false })

  return <StaffClient hostels={hostels ?? []} staff={staff ?? []} />
}