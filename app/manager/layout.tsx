import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ManagerSidebar from '@/components/manager/sidebar'
import ManagerTopbar from '@/components/manager/topbar'

export default async function ManagerLayout({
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

  if (profile?.role !== 'manager') redirect('/login')

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <ManagerSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ManagerTopbar profile={profile} />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}