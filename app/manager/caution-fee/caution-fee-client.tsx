'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ShieldAlert, Plus, Loader2, ChevronDown, ChevronUp } from 'lucide-react'

interface CautionFee {
  id: string
  student_id: string
  original_amount: number
  remaining_balance: number
  created_at: string
}

interface Student {
  id: string
  matric_number: string
  full_name: string
  caution_fee: CautionFee | null
}

interface Deduction {
  id: string
  caution_fee_id: string
  student_id: string
  amount: number
  item_damaged: string
  description: string
  created_at: string
}

interface Props {
  students: Student[]
  deductions: Deduction[]
  hostelId: string
  managerId: string
}

const inputClass = 'w-full bg-zinc-900/70 border border-zinc-800/70 rounded-xl px-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500/50 transition-all text-sm'

export default function CautionFeeClient({ students: initialStudents, deductions: initialDeductions, hostelId, managerId }: Props) {
  const [students, setStudents]       = useState<Student[]>(initialStudents)
  const [deductions, setDeductions]   = useState<Deduction[]>(initialDeductions)
  const [expandedId, setExpandedId]   = useState<string | null>(null)
  const [saving, setSaving]           = useState(false)
  const [error, setError]             = useState('')
  const [search, setSearch]           = useState('')

  // Setup form
  const [showSetup, setShowSetup]     = useState(false)
  const [setupForm, setSetupForm]     = useState({ student_id: '', amount: '' })

  // Deduction form
  const [showDeduct, setShowDeduct]   = useState<string | null>(null)
  const [deductForm, setDeductForm]   = useState({ item_damaged: '', description: '', amount: '' })

  const filtered = students.filter(s =>
    !search ||
    s.full_name.toLowerCase().includes(search.toLowerCase()) ||
    s.matric_number.toLowerCase().includes(search.toLowerCase())
  )

  const studentsWithoutFee = students.filter(s => !s.caution_fee)

  const handleSetup = async () => {
    if (!setupForm.student_id || !setupForm.amount) {
      setError('Please fill in all fields.')
      return
    }

    setSaving(true)
    setError('')
    const supabase = createClient()
    const amount   = parseFloat(setupForm.amount)

    const { data, error: err } = await supabase
      .from('caution_fees')
      .insert({
        student_id:        setupForm.student_id,
        hostel_id:         hostelId,
        original_amount:   amount,
        remaining_balance: amount,
      })
      .select('id, student_id, original_amount, remaining_balance, created_at')
      .single()

    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }

    setStudents(prev =>
      prev.map(s => s.id === setupForm.student_id ? { ...s, caution_fee: data } : s)
    )
    setSetupForm({ student_id: '', amount: '' })
    setShowSetup(false)
    setSaving(false)
  }

  const handleDeduction = async (studentId: string, cautionFeeId: string) => {
    if (!deductForm.item_damaged || !deductForm.description || !deductForm.amount) {
      setError('Please fill in all fields.')
      return
    }

    setSaving(true)
    setError('')
    const supabase = createClient()
    const amount   = parseFloat(deductForm.amount)

    const student = students.find(s => s.id === studentId)
    if (student?.caution_fee && amount > student.caution_fee.remaining_balance) {
      setError('Deduction amount exceeds remaining balance.')
      setSaving(false)
      return
    }

    const { data, error: err } = await supabase
      .from('caution_fee_deductions')
      .insert({
        caution_fee_id: cautionFeeId,
        student_id:     studentId,
        amount:         amount,
        item_damaged:   deductForm.item_damaged,
        description:    deductForm.description,
        recorded_by:    managerId,
      })
      .select('id, caution_fee_id, student_id, amount, item_damaged, description, created_at')
      .single()

    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }

    // Update local balance
    setStudents(prev =>
      prev.map(s => s.id === studentId && s.caution_fee
        ? { ...s, caution_fee: { ...s.caution_fee, remaining_balance: s.caution_fee.remaining_balance - amount } }
        : s
      )
    )

    setDeductions(prev => [data, ...prev])
    setDeductForm({ item_damaged: '', description: '', amount: '' })
    setShowDeduct(null)
    setSaving(false)
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <ShieldAlert size={18} className="text-yellow-400" />
            </div>
            <div>
              <h1 className="text-white text-2xl font-bold tracking-tight">Caution Fees</h1>
              <p className="text-zinc-400 text-sm mt-1">
                {students.filter(s => s.caution_fee).length} of {students.length} students set up
              </p>
            </div>
          </div>
        {studentsWithoutFee.length > 0 && (
          <button
            onClick={() => { setShowSetup(true); setError('') }}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all"
          >
            <Plus size={16} />
            Set Up Caution Fee
          </button>
        )}
      </div>

      {/* Search */}
      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search by name or matric number..."
        className={inputClass}
      />

      {/* Setup Modal */}
      {showSetup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800/70 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-white font-bold text-lg mb-5">Set Up Caution Fee</h2>

            {error && (
              <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm text-zinc-300 font-medium">Student *</label>
                <select
                  value={setupForm.student_id}
                  onChange={e => setSetupForm(prev => ({ ...prev, student_id: e.target.value }))}
                  className={inputClass}
                >
                  <option value="">Select student</option>
                  {studentsWithoutFee.map(s => (
                    <option key={s.id} value={s.id}>{s.full_name} ({s.matric_number})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-zinc-300 font-medium">Caution Fee Amount (₦) *</label>
                <input
                  type="number"
                  value={setupForm.amount}
                  onChange={e => setSetupForm(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="e.g. 10000"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setShowSetup(false); setError('') }}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm font-medium py-2.5 rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSetup}
                disabled={saving}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-medium py-2.5 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {saving ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : 'Set Up'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deduction Modal */}
      {showDeduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800/70 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-white font-bold text-lg mb-1">Record Deduction</h2>
            <p className="text-zinc-500 text-xs mb-5">
              {students.find(s => s.id === showDeduct)?.full_name}
            </p>

            {error && (
              <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm text-zinc-300 font-medium">Item Damaged *</label>
                <input
                  value={deductForm.item_damaged}
                  onChange={e => setDeductForm(prev => ({ ...prev, item_damaged: e.target.value }))}
                  placeholder="e.g. Window glass"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-zinc-300 font-medium">Description *</label>
                <textarea
                  value={deductForm.description}
                  onChange={e => setDeductForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the damage..."
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-zinc-300 font-medium">Amount to Deduct (₦) *</label>
                <input
                  type="number"
                  value={deductForm.amount}
                  onChange={e => setDeductForm(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="e.g. 2000"
                  className={inputClass}
                />
                <p className="text-zinc-500 text-xs">
                  Remaining balance: ₦{Number(
                    students.find(s => s.id === showDeduct)?.caution_fee?.remaining_balance ?? 0
                  ).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setShowDeduct(null); setError(''); setDeductForm({ item_damaged: '', description: '', amount: '' }) }}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm font-medium py-2.5 rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const student = students.find(s => s.id === showDeduct)
                  if (student?.caution_fee) handleDeduction(showDeduct, student.caution_fee.id)
                }}
                disabled={saving}
                className="flex-1 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-sm font-medium py-2.5 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {saving ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : 'Record Deduction'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student list */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">
          <ShieldAlert size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No students found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(student => {
            const fee        = student.caution_fee
            const isExpanded = expandedId === student.id
            const percent    = fee ? Math.max(0, Math.min(100, (fee.remaining_balance / fee.original_amount) * 100)) : 0
            const studentDeductions = deductions.filter(d => d.student_id === student.id)
            const initials   = student.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

            return (
              <div key={student.id} className="bg-zinc-900/70 border border-zinc-800/70 rounded-2xl overflow-hidden">

                {/* Row */}
                <div
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-zinc-800/30 transition-all"
                  onClick={() => setExpandedId(isExpanded ? null : student.id)}
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-zinc-700 to-zinc-600 flex items-center justify-center flex-shrink-0">
                    <span className="text-zinc-300 text-xs font-bold">{initials}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm">{student.full_name}</p>
                    <p className="text-zinc-500 text-xs mt-0.5">{student.matric_number}</p>
                  </div>

                  {fee ? (
                    <div className="hidden sm:block text-right flex-shrink-0">
                      <p className="text-white text-sm font-semibold">
                        ₦{Number(fee.remaining_balance).toLocaleString()}
                      </p>
                      <p className="text-zinc-500 text-xs mt-0.5">
                        of ₦{Number(fee.original_amount).toLocaleString()}
                      </p>
                    </div>
                  ) : (
                    <span className="px-2.5 py-1 rounded-lg text-xs font-medium border bg-zinc-800/50 border-zinc-700/40 text-zinc-400 flex-shrink-0">
                      Not set up
                    </span>
                  )}

                  <div className="text-zinc-500 flex-shrink-0">
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>

                {/* Expanded */}
                {isExpanded && (
                  <div className="border-t border-zinc-800/70 p-4 space-y-4">

                    {fee ? (
                      <>
                        {/* Balance bar */}
                        <div className="bg-zinc-900/70 rounded-xl p-4">
                          <div className="grid grid-cols-3 gap-4 mb-4">
                            {[
                              { label: 'Original',   value: `₦${Number(fee.original_amount).toLocaleString()}`,   color: 'text-white'        },
                              { label: 'Deducted',   value: `₦${Number(fee.original_amount - fee.remaining_balance).toLocaleString()}`, color: 'text-red-400'   },
                              { label: 'Remaining',  value: `₦${Number(fee.remaining_balance).toLocaleString()}`, color: 'text-emerald-400'  },
                            ].map(({ label, value, color }) => (
                              <div key={label}>
                                <p className="text-zinc-500 text-xs">{label}</p>
                                <p className={`text-sm font-bold mt-0.5 ${color}`}>{value}</p>
                              </div>
                            ))}
                          </div>
                          <div className="h-2 bg-zinc-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>

                        {/* Record deduction button */}
                        <button
                          onClick={() => { setShowDeduct(student.id); setError('') }}
                          className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 rounded-xl text-sm font-medium transition-all"
                        >
                          <Plus size={14} />
                          Record Deduction
                        </button>

                        {/* Deduction history */}
                        {studentDeductions.length > 0 && (
                          <div>
                            <p className="text-zinc-400 text-xs font-medium uppercase tracking-wider mb-2">Deduction History</p>
                            <div className="space-y-2">
                              {studentDeductions.map(d => (
                                <div key={d.id} className="flex items-start gap-3 bg-zinc-900/50 rounded-xl p-3">
                                  <div className="flex-1 min-w-0">
                                    <p className="text-white text-xs font-semibold">{d.item_damaged}</p>
                                    <p className="text-zinc-400 text-xs mt-0.5">{d.description}</p>
                                    <p className="text-zinc-600 text-xs mt-0.5">{new Date(d.created_at).toLocaleDateString()}</p>
                                  </div>
                                  <p className="text-red-400 text-sm font-bold flex-shrink-0">
                                    -₦{Number(d.amount).toLocaleString()}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-zinc-500 text-sm mb-3">No caution fee set up for this student.</p>
                        <button
                          onClick={() => {
                            setSetupForm(prev => ({ ...prev, student_id: student.id }))
                            setShowSetup(true)
                          }}
                          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-xl transition-all mx-auto shadow-lg shadow-emerald-950/30"
                        >
                          <Plus size={14} />
                          Set Up Now
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
} 