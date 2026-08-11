import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import OwnerSidebar from '@/components/owner/sidebar'
import OwnerTopbar from '@/components/owner/topbar'

export default async function OwnerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, avatar_url, role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'owner') redirect('/login')

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <OwnerSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <OwnerTopbar profile={profile} userId={user.id} />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}