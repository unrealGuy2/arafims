import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LandingPage from '@/components/landing/landing-page'

const ROLE_HOME: Record<string, string> = {
  owner:        '/owner',
  manager:      '/manager',
  receptionist: '/receptionist',
  student:      '/student',
}

export default async function RootPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!profile) {
      await supabase.auth.signOut()
      return <LandingPage />
    }

    redirect(ROLE_HOME[profile.role] ?? '/student')
  }

  return <LandingPage />
}