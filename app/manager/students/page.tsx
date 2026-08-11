import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Users, AlertTriangle } from 'lucide-react'

export default async function ManagerStudentsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hostel_id')
    .eq('id', user.id)
    .single()

  if (!profile?.hostel_id) redirect('/manager')

  const { data: students } = await supabase
    .from('student_profiles')
    .select(`
      id, matric_number, department, level, gender,
      is_flagged, reservation_status, payment_status,
      profiles ( full_name, phone )
      bed_spaces ( label, rooms ( room_number ) )
    `)
    .eq('hostel_id', profile.hostel_id)
    .order('created_at', { referencedTable: 'profiles', ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">Students</h1>
        <p className="text-slate-400 text-sm mt-1">{students?.length ?? 0} students in your hostel</p>
      </div>

      {!students || students.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <Users size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No students yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {students.map(s => {
            const initials = (s.profiles as any)?.full_name
              ?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) ?? 'ST'

            return (
              <div key={s.id} className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center flex-shrink-0 relative">
                  <span className="text-slate-300 text-xs font-bold">{initials}</span>
                  {s.is_flagged && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                      <AlertTriangle size={9} className="text-white" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm">{(s.profiles as any)?.full_name ?? 'Unknown'}</p>
                  <p className="text-slate-500 text-xs mt-0.5">
                    {s.matric_number} · {s.department} · {s.level} Level
                  </p>
                </div>
                <div className="hidden sm:block text-right flex-shrink-0">
                  <p className="text-slate-400 text-xs">
                    {(s.bed_spaces as any)?.rooms?.room_number
                      ? `Room ${(s.bed_spaces as any).rooms.room_number} · Bed ${(s.bed_spaces as any).label}`
                      : 'No room assigned'}
                  </p>
                  <p className={`text-xs mt-0.5 font-medium ${
                    s.payment_status === 'paid' ? 'text-emerald-400' : 'text-amber-400'
                  }`}>
                    {s.payment_status}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}