'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

const ROLE_HOME: Record<string, string> = {
  owner:        '/owner',
  manager:      '/manager',
  receptionist: '/receptionist',
  student:      '/student',
}

export default function LoginPage() {
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
  if (!email || !password) {
    setError('Please enter your email and password.')
    return
  }

  setLoading(true)
  setError('')

  const supabase = createClient()

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (authError || !authData.user) {
    setError(authError?.message ?? 'Login failed. Please try again.')
    setLoading(false)
    return
  }

  // Wait briefly for session to settle
  await new Promise(resolve => setTimeout(resolve, 500))

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', authData.user.id)
    .single()

  if (!profile) {
    setError('Account setup incomplete. Please register again or contact management.')
    await supabase.auth.signOut()
    setLoading(false)
    return
  }

  window.location.href = ROLE_HOME[profile.role] ?? '/student'
}

  const inputClass =
    'w-full bg-zinc-950/70 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/60 transition-all text-sm'

  return (
    <div className="min-h-screen bg-[#09090B] text-white flex items-center justify-center p-6 relative overflow-hidden">
      {/* Ambient brand glow */}
      <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-emerald-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-48 -left-32 w-[550px] h-[550px] bg-emerald-900/15 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-yellow-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative w-full max-w-[440px]">
        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="group">
            <div className="relative w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-600/25 transition-transform duration-200 group-hover:-translate-y-0.5">
              <span className="text-white text-lg font-black">A</span>
              <span className="absolute -right-1 -top-1 w-2.5 h-2.5 rounded-full bg-yellow-400 shadow-sm shadow-yellow-400/40" />
            </div>
          </Link>

          <h1 className="text-2xl font-bold tracking-tight mt-5">
            Welcome back
          </h1>

          <p className="text-zinc-500 text-sm mt-1.5">
            Sign in to your Arafims account
          </p>
        </div>

        {/* Login card */}
        <div className="bg-zinc-900/70 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-7 sm:p-8 shadow-2xl shadow-black/50">
          {error && (
            <div className="mb-5 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">
                Email address
              </label>

              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                placeholder="you@unilorin.edu.ng"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>

            <button
              onClick={handleLogin}
              disabled={loading}
              className="relative overflow-hidden w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-600/20 mt-1 text-sm group"
            >
              <span className="relative z-10">
                {loading ? 'Signing in…' : 'Sign in'}
              </span>

              <span className="absolute inset-y-0 right-0 w-1/3 bg-yellow-400/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
            </button>
          </div>

          <div className="flex items-center gap-3 my-6">
            <div className="h-px flex-1 bg-zinc-800" />
            <span className="text-zinc-600 text-xs">Arafims</span>
            <div className="h-px flex-1 bg-zinc-800" />
          </div>

          <p className="text-center text-zinc-500 text-sm">
            Don&apos;t have an account?{' '}
            <Link
              href="/register"
              className="text-emerald-400 hover:text-yellow-300 font-medium transition-colors"
            >
              Create account
            </Link>
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 mt-6">
          <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
          <p className="text-zinc-600 text-xs">
            Arafims • University of Ilorin
          </p>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        </div>
      </div>
    </div>
  )
}