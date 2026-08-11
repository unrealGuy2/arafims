import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ReceptionistSidebar from '@/components/receptionist/sidebar'
import ReceptionistTopbar from '@/components/receptionist/topbar'

export default async function ReceptionistLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, avatar_url, role, hostel_id')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'receptionist') redirect('/login')

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <ReceptionistSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ReceptionistTopbar profile={profile} userId={user.id} />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}