'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Building2,
  BedDouble,
  ClipboardCheck,
  MessageSquareWarning,
  ShieldAlert,
  Users,
  ArrowRight,
  Menu,
  X,
  LayoutDashboard,
} from 'lucide-react'

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-[#09090B] text-white overflow-x-hidden">

      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[10%] w-[700px] h-[700px] bg-emerald-600/15 rounded-full blur-[140px]" />
        <div className="absolute top-[40%] right-[-10%] w-[500px] h-[500px] bg-emerald-800/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[5%] left-[30%] w-[400px] h-[400px] bg-yellow-900/10 rounded-full blur-[120px]" />
      </div>

      {/* ── NAV ── */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#09090B]/90 backdrop-blur-xl border-b border-zinc-800/80'
            : ''
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">

          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-600/40">
              <span className="text-white text-xs font-black">A</span>
            </div>
            <span className="text-white font-bold text-sm tracking-tight">
              Arafims
            </span>
          </div>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-8">
            {[
              { label: 'Overview', href: '#overview' },
              { label: 'How it works', href: '#how-it-works' },
              { label: 'About Arafims', href: '#about' },
            ].map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className="text-zinc-400 hover:text-white text-sm transition-colors duration-150"
              >
                {label}
              </a>
            ))}
          </div>

          {/* CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/login"
              className="text-zinc-400 hover:text-white text-sm transition-colors px-4 py-2 rounded-lg hover:bg-zinc-900"
            >
              Sign in
            </Link>

            <Link
              href="/register"
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-all shadow-lg shadow-emerald-600/25"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden text-zinc-400 hover:text-white transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#09090B]/98 backdrop-blur-xl border-b border-zinc-800 px-6 py-5 space-y-1">
            {[
              { label: 'Overview', href: '#overview' },
              { label: 'How it works', href: '#how-it-works' },
              { label: 'About Arafims', href: '#about' },
            ].map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className="block text-zinc-400 hover:text-white text-sm py-2 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {label}
              </a>
            ))}

            <div className="flex flex-col gap-2 pt-4 border-t border-zinc-800 mt-4">
              <Link
                href="/login"
                className="text-center text-zinc-400 hover:text-white text-sm py-2.5 transition-colors rounded-lg hover:bg-zinc-900"
              >
                Sign in
              </Link>

              <Link
                href="/register"
                className="text-center bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium py-2.5 rounded-lg transition-all"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* ── HERO ── */}
      <section className="relative pt-36 pb-24 px-6">
        <div className="max-w-4xl mx-auto text-center">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-emerald-950/70 border border-emerald-800/40 rounded-full px-4 py-1.5 mb-10">
            <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse" />
            <span className="text-emerald-300 text-xs font-medium tracking-wide">
              The Arafims digital experience
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-[72px] font-bold tracking-tight leading-[1.06] mb-6">
            Welcome to
            <br />
            <span className="bg-gradient-to-r from-emerald-400 via-yellow-300 to-yellow-300 bg-clip-text text-transparent">
              Arafims.
            </span>
          </h1>

          {/* Sub */}
          <p className="text-zinc-400 text-lg sm:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
            Arafims replaces paper forms and manual processes with one clean platform — reservations, complaints, caution fees, and more.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
            <Link
              href="/register"
              className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-8 py-3.5 rounded-xl transition-all duration-150 shadow-xl shadow-emerald-600/30 w-full sm:w-auto group"
            >
              Get started
              <ArrowRight
                size={16}
                className="group-hover:translate-x-0.5 transition-transform duration-150"
              />
            </Link>

            <Link
              href="/login"
              className="flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white font-medium px-8 py-3.5 rounded-xl transition-all duration-150 w-full sm:w-auto"
            >
              Sign in
            </Link>
          </div>

          {/* Dashboard mockup */}
          <div className="relative mx-auto max-w-4xl">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl shadow-black/70">

              {/* Browser chrome */}
              <div className="bg-zinc-950 border-b border-zinc-800 px-4 py-3 flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-zinc-700" />
                  <div className="w-3 h-3 rounded-full bg-zinc-700" />
                  <div className="w-3 h-3 rounded-full bg-zinc-700" />
                </div>

                <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-md h-6 flex items-center justify-center">
                  <span className="text-zinc-600 text-[11px]">
                    arafims-hostel.app
                  </span>
                </div>
              </div>

              {/* UI preview */}
              <div className="flex" style={{ height: 380 }}>

                {/* Sidebar */}
                <div className="w-48 bg-[#0D0D10] border-r border-zinc-800/60 p-4 flex flex-col gap-1 flex-shrink-0">
                  <div className="flex items-center gap-2 mb-5">
                    <div className="w-6 h-6 bg-emerald-600 rounded-md flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-[9px] font-black">A</span>
                    </div>

                    <span className="text-white text-[11px] font-bold">
                      Arafims
                    </span>
                  </div>

                  <div className="bg-emerald-600/15 border border-emerald-600/20 rounded-md px-2 py-1 mb-3">
                    <span className="text-emerald-400 text-[9px] font-medium">
                      Master Admin
                    </span>
                  </div>

                  {[
                    {
                      label: 'Dashboard',
                      icon: LayoutDashboard,
                      active: true,
                    },
                    {
                      label: 'Students',
                      icon: Users,
                      active: false,
                    },
                    {
                      label: 'Rooms',
                      icon: BedDouble,
                      active: false,
                    },
                    {
                      label: 'Approvals',
                      icon: ClipboardCheck,
                      active: false,
                    },
                    {
                      label: 'Reports',
                      icon: ShieldAlert,
                      active: false,
                    },
                  ].map(({ label, icon: Icon, active }) => (
                    <div
                      key={label}
                      className={`flex items-center gap-2 px-2 py-1.5 rounded-md ${
                        active
                          ? 'bg-emerald-600/15 text-emerald-400'
                          : 'text-zinc-600'
                      }`}
                    >
                      <Icon size={11} />
                      <span className="text-[10px] font-medium">
                        {label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Content */}
                <div className="flex-1 p-5 overflow-hidden bg-[#09090B]">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <div className="text-white text-[13px] font-bold">
                        Dashboard
                      </div>
                      <div className="text-zinc-500 text-[10px] mt-0.5">
                        Overview of all hostels
                      </div>
                    </div>

                    <div className="w-7 h-7 bg-emerald-600 rounded-lg flex items-center justify-center">
                      <span className="text-white text-[9px] font-bold">
                        AO
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {[
                      {
                        label: 'Students',
                        value: '142',
                        color: 'text-emerald-400',
                        bg: 'bg-emerald-500/10 border-emerald-500/20',
                      },
                      {
                        label: 'Occupied',
                        value: '89',
                        color: 'text-emerald-400',
                        bg: 'bg-emerald-500/10 border-emerald-500/20',
                      },
                      {
                        label: 'Pending',
                        value: '7',
                        color: 'text-amber-400',
                        bg: 'bg-amber-500/10 border-amber-500/20',
                      },
                    ].map(({ label, value, color, bg }) => (
                      <div
                        key={label}
                        className={`${bg} border rounded-xl p-3`}
                      >
                        <div className={`text-xl font-bold ${color}`}>
                          {value}
                        </div>
                        <div className="text-zinc-500 text-[9px] mt-0.5">
                          {label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="text-zinc-600 text-[9px] font-medium uppercase tracking-wider mb-2">
                    Hostels
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {['Arafims 1', 'Arafims 2', 'Zamfara'].map((name) => (
                      <div
                        key={name}
                        className="bg-zinc-900 border border-zinc-800/60 rounded-xl p-3"
                      >
                        <div className="w-6 h-6 bg-emerald-600/15 border border-emerald-600/20 rounded-lg flex items-center justify-center mb-2">
                          <Building2
                            size={11}
                            className="text-emerald-400"
                          />
                        </div>

                        <div className="text-white text-[10px] font-semibold">
                          {name}
                        </div>

                        <div className="text-zinc-600 text-[9px] mt-0.5">
                          Active
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Glow below mockup */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-2/3 h-10 bg-emerald-600/20 blur-2xl rounded-full" />
          </div>
        </div>
      </section>

      {/* ── HOSTEL SELECTION ── */}
      <section id="hostels" className="relative py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-full px-4 py-1.5 mb-6">
              <span className="text-zinc-400 text-xs font-medium">
                Arafims Hostels
              </span>
            </div>

            <h2 className="text-4xl font-bold tracking-tight mb-4">
              Select your hostel
            </h2>

            <p className="text-zinc-400 text-lg">
              Choose your hostel to continue.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: 'Arafims 1', href: '/hostels/arafims-1' },
              { name: 'Arafims 2', href: '/hostels/arafims-2' },
              { name: 'Zamfara Hostel', href: '/hostels/zamfara' },
            ].map(({ name, href }) => (
              <Link
                key={name}
                href={href}
                className="group relative bg-zinc-900/60 border border-zinc-800/70 rounded-2xl p-7 min-h-[180px] flex flex-col justify-between overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500/50 hover:bg-zinc-900"
              >
                <div className="absolute -top-16 -right-16 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <h3 className="relative text-white text-xl font-semibold tracking-tight">
                  {name}
                </h3>

                <div className="relative flex items-center gap-2 text-emerald-400 text-sm font-medium">
                  Continue
                  <ArrowRight
                    size={16}
                    className="group-hover:translate-x-1 transition-transform duration-150"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="overview" className="relative py-24 px-6">
        <div className="max-w-6xl mx-auto">

          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-full px-4 py-1.5 mb-6">
              <span className="text-zinc-400 text-xs font-medium">
                Inside Arafims
              </span>
            </div>

            <h2 className="text-4xl font-bold tracking-tight mb-4">
              Everything comes together here.
            </h2>

            <p className="text-zinc-400 text-lg max-w-xl mx-auto leading-relaxed">
              Arafims brings the important parts of your hostel experience together without making things complicated.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: BedDouble,
                title: 'Find your space',
                desc: 'See available spaces, choose what works for you, and send your application without the usual back and forth.',
                color: 'text-emerald-400',
                bg: 'bg-emerald-500/10',
                border: 'border-emerald-500/20',
              },
              {
                icon: ClipboardCheck,
                title: 'Know where things stand',
                desc: 'From an application to its final confirmation, the important updates stay connected to your account.',
                color: 'text-blue-400',
                bg: 'bg-blue-500/10',
                border: 'border-blue-500/20',
              },
              {
                icon: MessageSquareWarning,
                title: 'Speak up when something is wrong',
                desc: 'Send a complaint or report an issue through Arafims and keep track of what happens next.',
                color: 'text-orange-400',
                bg: 'bg-orange-500/10',
                border: 'border-orange-500/20',
              },
              {
                icon: ShieldAlert,
                title: 'Keep your records close',
                desc: 'Important payment information, caution fee records and other details stay tied to your Arafims account.',
                color: 'text-amber-400',
                bg: 'bg-amber-500/10',
                border: 'border-amber-500/20',
              },
              {
                icon: Users,
                title: 'Stay in the loop',
                desc: 'Get the information that matters to you without having to chase it through different channels.',
                color: 'text-emerald-400',
                bg: 'bg-emerald-500/10',
                border: 'border-emerald-500/20',
              },
              {
                icon: Building2,
                title: 'Arafims, wherever you are',
                desc: 'The same platform connects the different parts of the Arafims experience in one place.',
                color: 'text-pink-400',
                bg: 'bg-pink-500/10',
                border: 'border-pink-500/20',
              },
            ].map(({ icon: Icon, title, desc, color, bg, border }) => (
              <div
                key={title}
                className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-6 hover:border-zinc-700/60 transition-all duration-200"
              >
                <div
                  className={`w-10 h-10 ${bg} border ${border} rounded-xl flex items-center justify-center mb-4`}
                >
                  <Icon size={18} className={color} />
                </div>

                <h3 className="text-white font-semibold text-base mb-2">
                  {title}
                </h3>

                <p className="text-zinc-400 text-sm leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="relative py-24 px-6">
        <div className="max-w-3xl mx-auto">

          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-full px-4 py-1.5 mb-6">
              <span className="text-zinc-400 text-xs font-medium">
                Getting started
              </span>
            </div>

            <h2 className="text-4xl font-bold tracking-tight mb-4">
              It starts here.
            </h2>

            <p className="text-zinc-400 text-lg max-w-xl mx-auto leading-relaxed">
              A straightforward way to get your Arafims experience up and running.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                step: '01',
                title: 'Create your account',
                desc: 'Set up your Arafims account and get access to the platform.',
              },
              {
                step: '02',
                title: 'Find your space',
                desc: 'Explore the available spaces and choose the option that suits you.',
              },
              {
                step: '03',
                title: 'Send your application',
                desc: 'Submit your details and follow the progress of your application from your account.',
              },
              {
                step: '04',
                title: 'Settle in',
                desc: 'Once everything is confirmed, the rest of your Arafims experience stays right here.',
              },
            ].map(({ step, title, desc }, index) => (
              <div key={step} className="flex gap-5 items-start group">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 bg-emerald-600/15 border border-emerald-600/30 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-600/25 transition-all duration-200">
                    <span className="text-emerald-400 text-xs font-bold">
                      {step}
                    </span>
                  </div>

                  {index < 3 && (
                    <div className="w-px h-8 bg-gradient-to-b from-emerald-600/30 to-transparent mt-2" />
                  )}
                </div>

                <div className="flex-1 pb-4">
                  <h3 className="text-white font-semibold text-base mb-1.5">
                    {title}
                  </h3>

                  <p className="text-zinc-400 text-sm leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT ARAFIMS ── */}
      <section id="about" className="relative py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-full px-4 py-1.5 mb-6">
              <span className="text-zinc-400 text-xs font-medium">
                About Arafims
              </span>
            </div>

            <h2 className="text-4xl font-bold tracking-tight mb-6">
              More than a place to stay.
            </h2>

            <p className="text-zinc-400 text-lg leading-relaxed mb-6">
              Arafims is built around the experience that comes with living, staying and keeping up with things at Arafims.
            </p>

            <p className="text-zinc-500 text-base leading-relaxed">
              Important information stays together, so there is one place to come back to whenever you need it.
            </p>
          </div>
        </div>
      </section>

      {/* ── BRAND STATEMENT ── */}
      <section className="relative py-16 px-6 border-y border-zinc-800/60">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-zinc-500 text-sm uppercase tracking-[0.2em] mb-4">
            Arafims
          </p>
          <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            One place for the things that matter.
          </h3>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="relative bg-gradient-to-b from-emerald-950/50 to-zinc-900/40 border border-emerald-800/25 rounded-3xl p-14 overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-32 bg-emerald-600/15 blur-3xl rounded-full pointer-events-none" />

            <div className="relative">
              <h2 className="text-4xl font-bold tracking-tight mb-4">
                Welcome to Arafims.
              </h2>

              <p className="text-zinc-400 text-lg mb-10 leading-relaxed">
                Your Arafims experience starts here.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/register"
                  className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-8 py-3.5 rounded-xl transition-all duration-150 shadow-xl shadow-emerald-600/30 group"
                >
                  Get started
                  <ArrowRight
                    size={16}
                    className="group-hover:translate-x-0.5 transition-transform duration-150"
                  />
                </Link>

                <Link
                  href="/login"
                  className="flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white font-medium px-8 py-3.5 rounded-xl transition-all duration-150"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-zinc-800/60 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 bg-emerald-600 rounded-md flex items-center justify-center flex-shrink-0">
              <span className="text-white text-[9px] font-black">A</span>
            </div>

            <span className="text-zinc-500 text-sm">
              Arafims
            </span>
          </div>

          <p className="text-zinc-700 text-xs">
            The Arafims digital experience
          </p>
        </div>
      </footer>

    </div>
  )
}