'use client'

import { useState } from 'react'
import { UserCog, Plus, Loader2, Shield, UserCheck } from 'lucide-react'

interface StaffMember {
  id: string
  full_name: string
  phone: string | null
  role: string
  is_active: boolean
  created_at: string
  hostels: { name: string } | null
}

interface Hostel {
  id: string
  name: string
}

interface Props {
  hostels: Hostel[]
  staff: StaffMember[]
}

const inputClass = 'w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all text-sm'

const ROLE_CONFIG = {
  manager:      { label: 'Manager',      bg: 'bg-blue-500/10 border-blue-500/20',   text: 'text-blue-400',   icon: Shield },
  receptionist: { label: 'Receptionist', bg: 'bg-indigo-500/10 border-indigo-500/20', text: 'text-indigo-400', icon: UserCheck },
}

export default function StaffClient({ hostels, staff: initialStaff }: Props) {
  const [staff, setStaff]         = useState<StaffMember[]>(initialStaff)
  const [showAdd, setShowAdd]     = useState(false)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')
  const [filterRole, setFilterRole] = useState('all')

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    role: 'manager',
    hostel_id: '',
  })

  const update = (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(prev => ({ ...prev, [field]: e.target.value }))

  const handleAdd = async () => {
    if (!form.full_name || !form.email || !form.password || !form.hostel_id) {
      setError('Please fill in all required fields.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setSaving(true)
    setError('')

    const res = await fetch('/api/staff/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    const result = await res.json()

    if (!res.ok) {
      setError(result.error ?? 'Something went wrong.')
      setSaving(false)
      return
    }

    // Add to local list
    const hostel = hostels.find(h => h.id === form.hostel_id)
    setStaff(prev => [{
      id: result.id,
      full_name: form.full_name,
      phone: form.phone || null,
      role: form.role,
      is_active: true,
      created_at: new Date().toISOString(),
      hostels: hostel ? { name: hostel.name } : null,
    }, ...prev])

    setForm({ full_name: '', email: '', password: '', phone: '', role: 'manager', hostel_id: '' })
    setShowAdd(false)
    setSaving(false)
  }

  const filtered = filterRole === 'all'
    ? staff
    : staff.filter(s => s.role === filterRole)

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-2xl font-bold">Staff</h1>
          <p className="text-slate-400 text-sm mt-1">{staff.length} staff members across all hostels</p>
        </div>
        <button
          onClick={() => { setShowAdd(true); setError('') }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all"
        >
          <Plus size={16} />
          Add Staff
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {['all', 'manager', 'receptionist'].map(r => (
          <button
            key={r}
            onClick={() => setFilterRole(r)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border capitalize ${
              filterRole === r
                ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                : 'bg-slate-800/40 text-slate-400 border-slate-700/40 hover:text-white'
            }`}
          >
            {r === 'all' ? 'All Staff' : r + 's'}
          </button>
        ))}
      </div>

      {/* Add Staff Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-white font-bold text-lg mb-5">Add Staff Member</h2>

            {error && (
              <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm text-slate-300 font-medium">Full Name *</label>
                <input value={form.full_name} onChange={update('full_name')} placeholder="e.g. Amina Yusuf" className={inputClass} />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-slate-300 font-medium">Email *</label>
                <input type="email" value={form.email} onChange={update('email')} placeholder="staff@email.com" className={inputClass} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm text-slate-300 font-medium">Password *</label>
                  <input type="password" value={form.password} onChange={update('password')} placeholder="Min. 6 chars" className={inputClass} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm text-slate-300 font-medium">Phone</label>
                  <input type="tel" value={form.phone} onChange={update('phone')} placeholder="08012345678" className={inputClass} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm text-slate-300 font-medium">Role *</label>
                  <select value={form.role} onChange={update('role')} className={inputClass}>
                    <option value="manager">Manager</option>
                    <option value="receptionist">Receptionist</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm text-slate-300 font-medium">Assign Hostel *</label>
                  <select value={form.hostel_id} onChange={update('hostel_id')} className={inputClass}>
                    <option value="">Select hostel</option>
                    {hostels.map(h => (
                      <option key={h.id} value={h.id}>{h.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setShowAdd(false); setError('') }}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium py-2.5 rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                disabled={saving}
                className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium py-2.5 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {saving ? <><Loader2 size={14} className="animate-spin" /> Creating…</> : 'Create Staff'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Staff list */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <UserCog size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No staff yet. Add your first staff member.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(member => {
            const config = ROLE_CONFIG[member.role as keyof typeof ROLE_CONFIG]
            const Icon = config?.icon ?? UserCog
            const initials = member.full_name
              .split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

            return (
              <div
                key={member.id}
                className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-4 flex items-center gap-4"
              >
                {/* Avatar */}
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-400 text-xs font-bold">{initials}</span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white font-semibold text-sm">{member.full_name}</p>
                    <span className={`px-2 py-0.5 rounded-lg text-xs font-medium border ${config?.bg} ${config?.text} flex items-center gap-1`}>
                      <Icon size={10} />
                      {config?.label}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs mt-0.5">
                    {member.hostels?.name ?? 'No hostel assigned'}
                    {member.phone ? ` · ${member.phone}` : ''}
                  </p>
                </div>

                {/* Status */}
                <div className="flex-shrink-0">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                    member.is_active
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                      : 'bg-slate-700/30 border-slate-600/30 text-slate-500'
                  }`}>
                    {member.is_active ? 'Active' : 'Inactive'}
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