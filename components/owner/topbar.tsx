'use client'

import NotificationBell from '@/components/shared/notification-bell'

interface Props {
  profile: { full_name: string; avatar_url: string | null }
  userId: string
}

export default function OwnerTopbar({ profile, userId }: Props) {
  const initials = profile.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'OW'

  return (
    <header className="h-16 border-b border-slate-800/50 bg-slate-900/30 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-10">
      <div>
        <p className="text-white font-semibold text-sm">Good day</p>
        <p className="text-slate-500 text-xs">{profile.full_name || 'Owner'}</p>
      </div>
      <div className="flex items-center gap-3">
        <NotificationBell userId={userId} />
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <span className="text-white text-xs font-bold">{initials}</span>
        </div>
      </div>
    </header>
  )
}