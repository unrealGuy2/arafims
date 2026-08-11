import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ShieldAlert } from 'lucide-react'

export default async function StudentCautionFeePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: cautionFee } = await supabase
    .from('caution_fees')
    .select('id, original_amount, remaining_balance, created_at')
    .eq('student_id', user.id)
    .single()

  const { data: deductions } = cautionFee
    ? await supabase
        .from('caution_fee_deductions')
        .select('id, amount, item_damaged, description, created_at')
        .eq('caution_fee_id', cautionFee.id)
        .order('created_at', { ascending: false })
    : { data: [] }

  if (!cautionFee) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-white text-2xl font-bold">Caution Fee</h1>
        </div>
        <div className="text-center py-20">
          <ShieldAlert size={40} className="mx-auto mb-3 text-slate-700" />
          <p className="text-slate-400 text-sm">No caution fee has been set up for your account yet.</p>
          <p className="text-slate-500 text-xs mt-1">Contact hostel management.</p>
        </div>
      </div>
    )
  }

  const spent    = cautionFee.original_amount - cautionFee.remaining_balance
  const percent  = Math.max(0, Math.min(100, (cautionFee.remaining_balance / cautionFee.original_amount) * 100))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">Caution Fee</h1>
        <p className="text-slate-400 text-sm mt-1">Your caution fee balance and deduction history</p>
      </div>

      {/* Balance card */}
      <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-6">
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div>
            <p className="text-slate-500 text-xs">Original Amount</p>
            <p className="text-white font-bold text-xl mt-1">
              ₦{Number(cautionFee.original_amount).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-slate-500 text-xs">Deducted</p>
            <p className="text-red-400 font-bold text-xl mt-1">
              ₦{Number(spent).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-slate-500 text-xs">Remaining</p>
            <p className="text-emerald-400 font-bold text-xl mt-1">
              ₦{Number(cautionFee.remaining_balance).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div>
          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
            <span>Balance remaining</span>
            <span>{percent.toFixed(0)}%</span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Deduction history */}
      <div>
        <h2 className="text-white font-semibold text-base mb-3">Deduction History</h2>

        {!deductions || deductions.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-8 text-center">
            <p className="text-slate-500 text-sm">No deductions made yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {deductions.map(d => (
              <div key={d.id} className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-4 flex items-start gap-4">
                <div className="w-10 h-10 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <ShieldAlert size={16} className="text-red-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-white font-semibold text-sm">{d.item_damaged}</p>
                    <p className="text-red-400 font-bold text-sm flex-shrink-0">
                      -₦{Number(d.amount).toLocaleString()}
                    </p>
                  </div>
                  <p className="text-slate-400 text-xs mt-1">{d.description}</p>
                  <p className="text-slate-600 text-xs mt-1">
                    {new Date(d.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}