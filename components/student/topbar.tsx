'use client'

import { Menu } from 'lucide-react'
import NotificationBell from '@/components/shared/notification-bell'

interface Props {
  profile: { full_name: string; avatar_url: string | null }
  userId: string
  onMenuClick: () => void
}

export default function StudentTopbar({ profile, userId, onMenuClick }: Props) {
  const initials = profile.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'ST'

  return (
    <header className="h-14 border-b border-zinc-800/60 bg-zinc-950/80 backdrop-blur-xl flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="md:hidden w-8 h-8 flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"
        >
          <Menu size={18} />
        </button>
        <div>
          <p className="text-white font-semibold text-sm leading-none">Welcome back</p>
          <p className="text-zinc-500 text-xs mt-0.5 hidden sm:block">{profile.full_name}</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <NotificationBell userId={userId} />
        <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-600/20">
          <span className="text-white text-xs font-bold">{initials}</span>
        </div>
      </div>
    </header>
  )
}
