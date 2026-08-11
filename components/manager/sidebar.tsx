'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  ClipboardCheck,
  MessageSquareWarning,
  BedDouble,
  AlertTriangle,
  Users,
  ShieldAlert,
  LogOut,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { href: '/manager',             label: 'Dashboard',   icon: LayoutDashboard      },
  { href: '/manager/approvals',   label: 'Approvals',   icon: ClipboardCheck       },
  { href: '/manager/complaints',  label: 'Complaints',  icon: MessageSquareWarning },
  { href: '/manager/rooms',       label: 'Rooms',       icon: BedDouble            },
  { href: '/manager/students',    label: 'Students',    icon: Users                },
  { href: '/manager/caution-fee', label: 'Caution Fee', icon: ShieldAlert          },
  { href: '/manager/flagged',     label: 'Flagged',     icon: AlertTriangle        },
]

export default function ManagerSidebar() {
  const pathname = usePathname()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  return (
    <aside className="w-64 bg-slate-900/50 border-r border-slate-800/50 backdrop-blur-xl flex flex-col min-h-screen sticky top-0">

      <div className="p-6 border-b border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 flex-shrink-0">
            <span className="text-white text-sm font-black">A</span>
          </div>
          <div>
            <p className="text-white text-sm font-bold leading-none">Arafims</p>
            <p className="text-slate-500 text-xs mt-0.5">Hostel Hub</p>
          </div>
        </div>
      </div>

      <div className="px-4 pt-4">
        <div className="px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
          <p className="text-indigo-400 text-xs font-medium">Hostel Manager</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Icon size={17} className="flex-shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-slate-800/50">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 w-full"
        >
          <LogOut size={17} />
          Sign out
        </button>
      </div>
    </aside>
  )
}
