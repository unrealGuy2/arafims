'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  Clock, CheckCircle, XCircle, BedDouble,
  Upload, Loader2, FileCheck, Eye,
} from 'lucide-react'

interface Reservation {
  id: string
  status: string
  session: string
  notes: string | null
  submitted_at: string
  reviewed_at: string | null
  paid_at: string | null
  occupied_at: string | null
  receipt_url: string | null
  rooms: { room_number: string; floor: number; price_per_session: number } | null
  hostels: { name: string } | null
  bed_spaces: { label: string } | null
}

interface Props {
  reservation: Reservation
  userId: string
}

const STATUS_CONFIG: Record<string, {
  label: string; icon: any; bg: string; text: string
  border: string; description: string
}> = {
  pending: {
    label: 'Pending Review', icon: Clock,
    bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20',
    description: 'Your reservation is waiting for manager review.',
  },
  approved: {
    label: 'Approved — Payment Required', icon: CheckCircle,
    bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20',
    description: 'Your reservation is approved. Make payment and upload your receipt below.',
  },
  rejected: {
    label: 'Rejected', icon: XCircle,
    bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20',
    description: 'Your reservation was rejected. You may submit a new one.',
  },
  paid: {
    label: 'Payment Confirmed', icon: CheckCircle,
    bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20',
    description: 'Your payment has been confirmed by management.',
  },
  occupied: {
    label: 'Occupied', icon: BedDouble,
    bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20',
    description: 'You are currently occupying this room.',
  },
  cancelled: {
    label: 'Cancelled', icon: XCircle,
    bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/20',
    description: 'This reservation has been cancelled.',
  },
}

export default function ReservationDetail({ reservation: initial, userId }: Props) {
  const [reservation, setReservation] = useState<Reservation>(initial)
  const [uploading, setUploading]     = useState(false)
  const [uploadError, setUploadError] = useState('')
  const fileInputRef                  = useRef<HTMLInputElement>(null)

  const config = STATUS_CONFIG[reservation.status]
  const Icon   = config?.icon ?? Clock
  const room   = reservation.rooms as any
  const hostel = reservation.hostels as any
  const bed    = reservation.bed_spaces as any

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    if (!allowed.includes(file.type)) {
      setUploadError('Only JPG, PNG, WEBP, or PDF files are allowed.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File must be under 5MB.')
      return
    }

    setUploading(true)
    setUploadError('')

    const supabase = createClient()
    const ext      = file.name.split('.').pop()
    const filePath = `${userId}/${reservation.id}.${ext}`

    const { error: uploadErr } = await supabase.storage
      .from('receipts')
      .upload(filePath, file, { upsert: true })

    if (uploadErr) {
      setUploadError(uploadErr.message)
      setUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('receipts')
      .getPublicUrl(filePath)

    const { error: updateErr } = await supabase
      .from('reservations')
      .update({ receipt_url: publicUrl })
      .eq('id', reservation.id)

    if (updateErr) {
      setUploadError(updateErr.message)
      setUploading(false)
      return
    }

    setReservation(prev => ({ ...prev, receipt_url: publicUrl }))
    setUploading(false)
  }

  return (
    <div className={`${config?.bg} border ${config?.border} rounded-2xl p-5 space-y-4`}>

      {/* Status header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 ${config?.bg} border ${config?.border} rounded-xl flex items-center justify-center`}>
            <Icon size={18} className={config?.text} />
          </div>
          <div>
            <p className={`font-semibold text-sm ${config?.text}`}>{config?.label}</p>
            <p className="text-slate-400 text-xs mt-0.5">{config?.description}</p>
          </div>
        </div>
        <p className="text-slate-500 text-xs">
          {new Date(reservation.submitted_at).toLocaleDateString()}
        </p>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-white/5">
        {[
          { label: 'Hostel',    value: hostel?.name ?? '—' },
          { label: 'Room',      value: room ? `Room ${room.room_number}` : '—' },
          { label: 'Bed',       value: bed?.label ?? '—' },
          { label: 'Session',   value: reservation.session },
          { label: 'Price',     value: room ? `\u20a6${Number(room.price_per_session).toLocaleString()}` : '—' },
          { label: 'Submitted', value: new Date(reservation.submitted_at).toLocaleDateString() },
          { label: 'Reviewed',  value: reservation.reviewed_at ? new Date(reservation.reviewed_at).toLocaleDateString() : 'Not yet' },
          { label: 'Notes',     value: reservation.notes ?? 'None' },
        ].map(({ label, value }) => (
          <div key={label}>
            <p className="text-slate-500 text-xs">{label}</p>
            <p className="text-white text-sm font-medium mt-0.5">{value}</p>
          </div>
        ))}
      </div>

      {/* Payment section — only shown when approved */}
      {reservation.status === 'approved' && (
        <div className="border-t border-white/5 pt-4 space-y-4">

          {/* Bank details */}
          <div className="bg-slate-900/60 border border-slate-700/40 rounded-xl p-4">
            <p className="text-white font-semibold text-sm mb-3">Payment Details</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'Bank',           value: 'First Bank Nigeria'        },
                { label: 'Account Number', value: '3012345678'                },
                { label: 'Account Name',   value: 'Arafims Hostel Management' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-slate-500 text-xs">{label}</p>
                  <p className="text-white text-sm font-semibold mt-0.5">{value}</p>
                </div>
              ))}
            </div>
            <p className="text-slate-500 text-xs mt-3">
              Amount:{' '}
              <span className="text-white font-bold">
                {'\u20a6'}{Number(room?.price_per_session ?? 0).toLocaleString()}
              </span>
            </p>
          </div>

          {/* Receipt upload */}
          {reservation.receipt_url ? (
            <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
              <FileCheck size={18} className="text-emerald-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-emerald-400 font-medium text-sm">Receipt uploaded</p>
                <p className="text-slate-400 text-xs mt-0.5">
                  Awaiting payment confirmation from management.
                </p>
              </div>
              <a
                href={reservation.receipt_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 rounded-lg text-xs font-medium transition-all flex-shrink-0"
              >
                <Eye size={12} />
                View
              </a>
            </div>
          ) : (
            <div>
              {uploadError && (
                <p className="text-red-400 text-xs mb-2">{uploadError}</p>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={handleReceiptUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-all w-full justify-center"
              >
                {uploading
                  ? <><Loader2 size={15} className="animate-spin" /> Uploading receipt...</>
                  : <><Upload size={15} /> Upload Payment Receipt</>
                }
              </button>
              <p className="text-slate-500 text-xs mt-2 text-center">
                Accepted: JPG, PNG, WEBP, PDF · Max 5MB
              </p>
            </div>
          )}
        </div>
      )}

      {/* Receipt view for paid/occupied */}
      {['paid', 'occupied'].includes(reservation.status) && reservation.receipt_url && (
        <div className="border-t border-white/5 pt-4">
          <a
            href={reservation.receipt_url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-emerald-400 text-sm hover:text-emerald-300 transition-colors"
          >
            <FileCheck size={15} />
            View uploaded receipt
          </a>
        </div>
      )}
    </div>
  )
}
