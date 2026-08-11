import { createClient } from '@/lib/supabase/server'
import RoomsClient from './rooms-client'

export default async function OwnerRoomsPage() {
  const supabase = await createClient()

  const { data: hostels } = await supabase
    .from('hostels')
    .select('id, name')
    .eq('is_active', true)
    .order('name')

  const { data: rooms } = await supabase
    .from('rooms')
    .select(`
      id, room_number, floor, total_beds,
      occupied_beds, availability, price_per_session,
      hostel_id,
      hostels ( name ),
      bed_spaces ( id, label, is_occupied )
    `)
    .eq('is_active', true)
    .order('room_number')

  return <RoomsClient hostels={hostels ?? []} rooms={rooms ?? []} />
}