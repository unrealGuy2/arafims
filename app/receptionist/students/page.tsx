import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Users, AlertTriangle } from 'lucide-react'

export default async function ReceptionistStudentsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hostel_id')
    .eq('id', user.id)
    .single()

  if (!profile?.hostel_id) redirect('/receptionist')

  const { data: students } = await supabase
    .from('student_profiles')
    .select('id, matric_number, department, level, gender, is_flagged, reservation_status, payment_status')
    .eq('hostel_id', profile.hostel_id)

  const studentIds = (students ?? []).map(s => s.id)
  const { data: profileNames } = studentIds.length > 0
    ? await supabase.from('profiles').select('id, full_name, phone').in('id', studentIds)
    : { data: [] }

  const enriched = (students ?? []).map(s => ({
    ...s,
    profile: profileNames?.find(p => p.id === s.id) ?? null,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">Students</h1>
        <p className="text-slate-400 text-sm mt-1">{enriched.length} students in your hostel</p>
      </div>

      {enriched.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <Users size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No students yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {enriched.map(s => {
            const initials = s.profile?.full_name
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
                  <p className="text-white font-semibold text-sm">{s.profile?.full_name ?? 'Unknown'}</p>
                  <p className="text-slate-500 text-xs mt-0.5">
                    {s.matric_number} · {s.department} · {s.level} Level
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
                  {s.is_flagged && (
                    <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg font-medium">
                      Flagged
                    </span>
                  )}
                  <span className={`px-2 py-0.5 rounded-lg text-xs font-medium border ${
                    s.payment_status === 'paid'
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                      : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                  }`}>
                    {s.payment_status}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}