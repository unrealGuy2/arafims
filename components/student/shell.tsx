'use client'

import { useState } from 'react'
import StudentSidebar from './sidebar'
import StudentTopbar from './topbar'

interface Props {
  profile: { full_name: string; avatar_url: string | null }
  userId: string
  children: React.ReactNode
}

export default function StudentShell({ profile, userId, children }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#09090B] flex">

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <StudentSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <StudentTopbar
          profile={profile}
          userId={userId}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
