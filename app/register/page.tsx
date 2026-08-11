'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

interface FormState {
  fullName: string
  email: string
  password: string
  phone: string
  matricNumber: string
  department: string
  faculty: string
  level: string
  gender: string
  guardianName: string
  guardianPhone: string
  hostelId: string
}

interface Hostel {
  id: string
  name: string
  address: string
}

const EMPTY_FORM: FormState = {
  fullName: '', email: '', password: '', phone: '',
  matricNumber: '', department: '', faculty: '', level: '', gender: '',
  guardianName: '', guardianPhone: '', hostelId: '',
}

const STEP_LABELS = ['Account Information', 'Academic Details', 'Hostel Selection']

const inputClass =
  'w-full bg-zinc-900/70 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/60 transition-all text-sm'

const labelClass = 'text-sm font-medium text-zinc-300'

export default function RegisterPage() {
  const [step, setStep]       = useState(1)
  const [form, setForm]       = useState<FormState>(EMPTY_FORM)
  const [hostels, setHostels] = useState<Hostel[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  useEffect(() => {
    const fetchHostels = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('hostels')
        .select('id, name')
        .eq('is_active', true)
      if (data) setHostels(data)
    }
    fetchHostels()
  }, [])

  const update =
    (field: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(prev => ({ ...prev, [field]: e.target.value }))

  const next = () => {
    setError('')
    if (step === 1) {
      if (!form.fullName || !form.email || !form.password || !form.phone) {
        setError('Please fill in all fields.')
        return
      }
      if (form.password.length < 6) {
        setError('Password must be at least 6 characters.')
        return
      }
    }
    if (step === 2) {
      if (!form.matricNumber || !form.department || !form.faculty || !form.level || !form.gender) {
        setError('Please fill in all fields.')
        return
      }
    }

    if (step === 3) {
      if (!form.guardianName || !form.guardianPhone) {
        setError('Please provide the guardian name and guardian phone number.')
        return
      }
    }
    setStep(s => s + 1)
  }

  const back = () => { setError(''); setStep(s => s - 1) }

  const handleSubmit = async () => {
  if (!form.hostelId) {
    setError('Please select a hostel.')
    return
  }

  if (!form.guardianName || !form.guardianPhone) {
    setError('Please provide the guardian name and guardian phone number.')
    return
  }

  setLoading(true)
  setError('')

  const supabase = createClient()

  // 1. Create auth account
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: form.email,
    password: form.password,
    options: {
      data: { full_name: form.fullName, role: 'student' },
    },
  })

  if (authError || !authData.user) {
    setError(authError?.message ?? 'Registration failed. Please try again.')
    setLoading(false)
    return
  }

  const uid = authData.user.id

  // 2. Upsert profile (handles both trigger-created and missing rows)
  const { error: profileError } = await supabase
    .from('profiles')
    .upsert({
      id:        uid,
      full_name: form.fullName,
      role:      'student',
      phone:     form.phone || null,
      hostel_id: form.hostelId,
    })

  if (profileError) {
    setError(profileError.message)
    setLoading(false)
    return
  }

  // 3. Insert student profile
  const { error: spError } = await supabase.from('student_profiles').insert({
    id:             uid,
    matric_number:  form.matricNumber,
    department:     form.department,
    faculty:        form.faculty,
    level:          form.level as '100' | '200' | '300' | '400' | '500',
    gender:         form.gender as 'male' | 'female',
    guardian_name:  form.guardianName  || null,
    guardian_phone: form.guardianPhone || null,
    hostel_id:      form.hostelId,
    session:        '2024/2025',
  })

  if (spError) {
    setError(spError.message)
    setLoading(false)
    return
  }

  window.location.href = '/'

  }

  return (
    <div className="min-h-screen bg-[#09090B] flex items-center justify-center p-4 relative overflow-hidden">

      {/* Background glow */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-yellow-400/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative w-full max-w-[480px]">
        <div className="bg-zinc-950/80 backdrop-blur-2xl border border-zinc-800 rounded-2xl p-8 shadow-[0_0_80px_rgba(0,0,0,0.6)]">

          {/* Header */}
          <div className="flex flex-col items-center mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-2xl flex items-center justify-center mb-3 shadow-lg shadow-emerald-500/20">
              <span className="text-white text-lg font-black">A</span>
            </div>
            <h1 className="text-white text-xl font-bold">Create your account</h1>
            <p className="text-zinc-500 text-sm mt-0.5">Arafims</p>
          </div>

          {/* Step bar */}
          <div className="flex gap-2 mb-2">
            {[1, 2, 3].map(n => (
              <div
                key={n}
                className={`flex-1 h-1.5 rounded-full transition-all duration-500 ${n <= step ? 'bg-emerald-500' : 'bg-slate-700'}`}
              />
            ))}
          </div>
          <p className="text-zinc-500 text-xs text-center mb-6">
            Step {step} of 3 — {STEP_LABELS[step - 1]}
          </p>

          {/* Error */}
          {error && (
            <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* ── Step 1: Account ── */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className={labelClass}>Full Name</label>
                <input type="text" value={form.fullName} onChange={update('fullName')}
                  placeholder="e.g. Arafat Ibrahim" className={inputClass} />
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Email address</label>
                <input type="email" value={form.email} onChange={update('email')}
                  placeholder="you@unilorin.edu.ng" className={inputClass} />
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Password</label>
                <input type="password" value={form.password} onChange={update('password')}
                  placeholder="Min. 6 characters" className={inputClass} />
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Phone Number</label>
                <input type="tel" value={form.phone} onChange={update('phone')}
                  placeholder="08012345678" className={inputClass} />
              </div>
            </div>
          )}

          {/* ── Step 2: Academic ── */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className={labelClass}>Matric Number</label>
                <input type="text" value={form.matricNumber} onChange={update('matricNumber')}
                  placeholder="e.g. 20/30CS/001" className={inputClass} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className={labelClass}>Level</label>
                  <select value={form.level} onChange={update('level')} className={inputClass}>
                    <option value="">Select level</option>
                    {['100','200','300','400','500'].map(l => (
                      <option key={l} value={l}>{l} Level</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Gender</label>
                  <select value={form.gender} onChange={update('gender')} className={inputClass}>
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Department</label>
                <input type="text" value={form.department} onChange={update('department')}
                  placeholder="e.g. Computer Science" className={inputClass} />
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Faculty</label>
                <input type="text" value={form.faculty} onChange={update('faculty')}
                  placeholder="e.g. Communication and Information Sciences" className={inputClass} />
              </div>
            </div>
          )}

          {/* ── Step 3: Hostel + Guardian ── */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className={`${labelClass} block mb-2`}>Select Hostel</label>
                {hostels.length === 0 ? (
                  <p className="text-zinc-500 text-sm py-4 text-center">Loading hostels...</p>
                ) : (
                  <div className="space-y-2">
                    {hostels.map(hostel => (
                      <button
                        key={hostel.id}
                        type="button"
                        onClick={() => setForm(prev => ({ ...prev, hostelId: hostel.id }))}
                        className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                          form.hostelId === hostel.id
                            ? 'border-emerald-500/60 bg-emerald-500/10 text-white'
                            : 'border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-emerald-700/50 hover:bg-zinc-900/70'
                        }`}
                      >
                        <p className="font-medium text-sm">{hostel.name}</p>
                        
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className={labelClass}>
                  Guardian Name <span className="text-yellow-400">*</span>
                </label>
                <input type="text" value={form.guardianName} onChange={update('guardianName')}
                  placeholder="Guardian's full name" className={inputClass} required />
              </div>
              <div className="space-y-2">
                <label className={labelClass}>
                  Guardian Phone <span className="text-yellow-400">*</span>
                </label>
                <input type="tel" value={form.guardianPhone} onChange={update('guardianPhone')}
                  placeholder="Guardian's phone number" className={inputClass} required />
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 mt-6">
            {step > 1 && (
              <button
                type="button"
                onClick={back}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium py-3 rounded-xl transition-all text-sm"
              >
                Back
              </button>
            )}
            {step < 3 ? (
              <button
                type="button"
                onClick={next}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-semibold py-3 rounded-xl transition-all duration-200 text-sm shadow-lg shadow-emerald-500/20"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all duration-200 text-sm shadow-lg shadow-emerald-500/20"
              >
                {loading ? 'Creating account…' : 'Create Account'}
              </button>
            )}
          </div>

          <p className="text-center text-zinc-400 text-sm mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>

        <p className="text-center text-zinc-600 text-xs mt-6">
          Arafims • University of Ilorin
        </p>
      </div>
    </div>
  )
}