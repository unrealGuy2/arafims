'use client'

import { Bell } from 'lucide-react'

interface Props {
  profile: {
    full_name: string
    avatar_url: string | null
    hostel_id: string | null
  }
}

export default function ManagerTopbar({ profile }: Props) {
  const initials = profile.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'MG'

  return (
    <header className="h-16 border-b border-slate-800/50 bg-slate-900/30 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-10">
      <div>
        <p className="text-white font-semibold text-sm">Manager Portal</p>
        <p className="text-slate-500 text-xs">{profile.full_name}</p>
      </div>
      <div className="flex items-center gap-3">
        <button className="relative w-9 h-9 rounded-xl bg-slate-800/60 border border-slate-700/40 flex items-center justify-center text-slate-400 hover:text-white transition-all">
          <Bell size={16} />
        </button>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <span className="text-white text-xs font-bold">{initials}</span>
        </div>
      </div>
    </header>
  )
}