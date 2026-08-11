'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  BedDouble,
  ClipboardList,
  MessageSquareWarning,
  ShieldAlert,
  LogOut,
  X,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { href: '/student',             label: 'Dashboard',    icon: LayoutDashboard      },
  { href: '/student/rooms',       label: 'Browse Rooms', icon: BedDouble            },
  { href: '/student/reservation', label: 'Reservation',  icon: ClipboardList        },
  { href: '/student/complaints',  label: 'Complaints',   icon: MessageSquareWarning },
  { href: '/student/caution-fee', label: 'Caution Fee',  icon: ShieldAlert          },
]

interface Props {
  isOpen: boolean
  onClose: () => void
}

export default function StudentSidebar({ isOpen, onClose }: Props) {
  const pathname = usePathname()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  return (
    <aside
      className={`
        fixed md:sticky top-0 left-0 h-screen z-50
        w-64 flex-shrink-0
        bg-zinc-950 border-r border-zinc-800/60
        flex flex-col
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}
    >
      {/* Header */}
      <div className="p-5 border-b border-zinc-800/60 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-600/30 flex-shrink-0">
            <span className="text-white text-xs font-black">A</span>
          </div>
          <div>
            <p className="text-white text-sm font-bold leading-none">Arafims</p>
            <p className="text-zinc-600 text-[10px] mt-0.5">Hostel Hub</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="md:hidden w-7 h-7 flex items-center justify-center rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-all"
        >
          <X size={16} />
        </button>
      </div>

      {/* Role badge */}
      <div className="px-4 pt-4">
        <div className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
          <p className="text-emerald-400 text-xs font-medium">Student Portal</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                active
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              <Icon size={16} className="flex-shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-zinc-800/60">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150 w-full"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  )
}
