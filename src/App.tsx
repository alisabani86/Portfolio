import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import {
  Check,
  ChevronRight,
  Copy,
  Github,
  Linkedin,
  Mail,
  Menu,
  X,
} from 'lucide-react'
import {
  CASE_STUDIES,
  EDUCATION,
  ENDORSEMENTS,
  EXPERIENCES,
  PROFILE,
  STACK_GROUPS,
  WRITING,
} from './data/portfolio'

const PRINCIPLES = [
  {
    num: '01',
    title: 'Observable over clever',
    body: 'I bias toward clear, monitored production systems (Grafana, Zabbix, structured logs) over clever architectures that break silently.',
  },
  {
    num: '02',
    title: 'Automate before adding manual load',
    body: 'Before scaling repetitive ops by hand, I build deterministic Python and AI workflows that eliminate bottlenecks permanently.',
  },
  {
    num: '03',
    title: 'Async-first ownership',
    body: 'Proven across remote teams: concise written communication, proactive status updates, and end-to-end accountability from design to production.',
  },
]

const MAILTO_HREF = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
  'Remote Engineering Opportunity'
)}`

const NAV_LINKS = [
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'stack', label: 'Stack', href: '#stack' },
  { id: 'writing', label: 'Writing', href: '#writing' },
  { id: 'contact', label: 'Contact', href: '#contact' },
]

function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.unobserve(el)
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  )
}

function handleCardSpotlight(e: MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
}

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [activeSection, setActiveSection] = useState<string>('')

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0)

      let current = ''
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= 160) current = link.id
        }
      }
      setActiveSection(current)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2000)
    } catch {
      window.location.href = `mailto:${PROFILE.email}`
    }
  }

  return (
    <div className="min-h-screen bg-black text-[#F5F5F7]">
      {/* Apple Pro Frosted Dark Glass Nav + Scroll Progress Hairline */}
      <header className="apple-dark-nav sticky top-0 z-40 border-b border-white/[0.08]">
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 h-[1.5px] bg-gradient-to-r from-[#2997FF] via-sky-300 to-[#2997FF] transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />

        <div className="mx-auto flex h-12 max-w-[980px] items-center justify-between px-5 sm:px-6">
          <a
            href="#top"
            className="text-[13px] font-semibold tracking-[-0.01em] text-[#F5F5F7] hover:text-white transition-colors"
          >
            {PROFILE.name}
          </a>

          <nav className="hidden sm:flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`text-[12px] transition-colors duration-200 ${
                    isActive
                      ? 'text-white font-medium'
                      : 'text-[#A1A1A6] hover:text-[#F5F5F7]'
                  }`}
                >
                  {item.label}
                </a>
              )
            })}
          </nav>

          <a
            href={`mailto:${PROFILE.email}`}
            className="hidden sm:inline-flex items-center rounded-full bg-[#0071E3] px-3.5 py-1 text-[12px] font-medium text-white hover:bg-[#0077ED] active:scale-[0.97] transition-all"
          >
            Get in Touch
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="inline-flex sm:hidden items-center justify-center rounded-full p-1.5 text-[#F5F5F7] hover:bg-white/10 transition-colors"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="sm:hidden border-t border-white/[0.08] bg-black/95 px-5 py-3 space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-medium text-[#F5F5F7] hover:bg-white/[0.08] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main id="top">
        {/* ============================================================
            HERO — PURE BLACK PRO STAGE WITH AMBIENT GLOW & CHOREOGRAPHY
           ============================================================ */}
        <section className="relative bg-black pt-16 pb-20 sm:pt-24 sm:pb-24 overflow-hidden">
          {/* Subtle Apple Pro Ambient Backlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#2997FF]/[0.09] blur-[120px]"
          />

          <div className="relative z-10 mx-auto max-w-[980px] px-5 sm:px-6 text-center">
            <div
              className="hero-enter inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#161617] px-3.5 py-1.5 text-[12px] font-medium text-[#D2D2D7]"
              style={{ animationDelay: '30ms' }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{PROFILE.name}</span>
              <span className="text-white/25">·</span>
              <span className="text-[#2997FF]">{PROFILE.role}</span>
            </div>

            <h1
              className="hero-enter titanium-text mt-5 text-4xl sm:text-[3.55rem] font-semibold tracking-[-0.035em] leading-[1.07] max-w-4xl mx-auto"
              style={{ animationDelay: '110ms' }}
            >
              I turn fragile data workflows and manual ops into reliable, self-running systems.
            </h1>

            <p
              className="hero-enter mt-5 text-base sm:text-[18px] font-normal text-[#A1A1A6] leading-relaxed max-w-2xl mx-auto"
              style={{ animationDelay: '200ms' }}
            >
              {PROFILE.subheadline}
            </p>

            {/* Primary High-Conversion CTA + Copy Email */}
            <div
              className="hero-enter mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4"
              style={{ animationDelay: '290ms' }}
            >
              <a
                href={MAILTO_HREF}
                className="inline-flex items-center gap-2 rounded-full bg-[#0071E3] px-6 py-3 text-[15px] font-medium text-white hover:bg-[#0077ED] active:scale-[0.98] transition-all shadow-[0_0_28px_rgba(0,113,227,0.35)]"
              >
                <span>Start a Conversation</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#2997FF]/50 bg-[#2997FF]/[0.06] px-5 py-2.5 text-[15px] font-medium text-[#2997FF] hover:bg-[#2997FF]/15 active:scale-[0.98] transition-all"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied Email</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>{PROFILE.email}</span>
                  </>
                )}
              </button>
            </div>

            <div
              className="hero-enter mt-6 flex flex-wrap items-center justify-center gap-6 text-[14px] font-medium text-[#2997FF]"
              style={{ animationDelay: '360ms' }}
            >
              <a
                href={PROFILE.links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-0.5 hover:underline"
              >
                <span>LinkedIn</span>
                <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </a>
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-0.5 hover:underline"
              >
                <span>GitHub</span>
                <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </a>
              <a
                href="#work"
                className="group inline-flex items-center gap-0.5 hover:underline"
              >
                <span>Selected Work</span>
                <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </a>
            </div>

            {/* Trust / Proof Strip */}
            <div
              className="hero-enter mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] font-medium text-[#86868B]"
              style={{ animationDelay: '420ms' }}
            >
              <span>Built production systems for:</span>
              <span className="text-[#D2D2D7]">Bangunindo</span>
              <span className="text-white/20">·</span>
              <span className="text-[#D2D2D7]">RedAwning (US Platform)</span>
              <span className="text-white/20">·</span>
              <span className="text-[#D2D2D7]">Privy</span>
              <span className="text-white/20">·</span>
              <span className="text-[#D2D2D7]">Cum Laude (3.73)</span>
            </div>

            {/* Apple Pro Spec Strip — 3 Spotlight Cards */}
            <div
              className="hero-enter mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left"
              style={{ animationDelay: '460ms' }}
            >
              <div
                onMouseMove={handleCardSpotlight}
                className="spotlight-card rounded-[24px] border border-white/[0.08] bg-[#161617] p-6"
              >
                <p className="text-[12px] font-semibold uppercase tracking-wider text-[#86868B]">
                  Production Experience
                </p>
                <p className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#F5F5F7]">
                  3+ Years
                </p>
                <p className="mt-1 text-[13px] text-[#A1A1A6]">
                  Data Engineering, Automation, Go Backend, and Machine Learning.
                </p>
              </div>
              <div
                onMouseMove={handleCardSpotlight}
                className="spotlight-card rounded-[24px] border border-white/[0.08] bg-[#161617] p-6"
              >
                <p className="text-[12px] font-semibold uppercase tracking-wider text-[#86868B]">
                  Global Collaboration
                </p>
                <p className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#F5F5F7]">
                  Remote-Proven
                </p>
                <p className="mt-1 text-[13px] text-[#A1A1A6]">
                  US hospitality platform &amp; APAC engineering teams (UTC+7).
                </p>
              </div>
              <div
                onMouseMove={handleCardSpotlight}
                className="spotlight-card rounded-[24px] border border-white/[0.08] bg-[#161617] p-6"
              >
                <p className="text-[12px] font-semibold uppercase tracking-wider text-[#86868B]">
                  Core Architecture
                </p>
                <p className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#F5F5F7]">
                  Real-Time Data
                </p>
                <p className="mt-1 text-[13px] text-[#A1A1A6]">
                  Python, SQL, Apache NiFi, Kafka, ClickHouse, and Docker.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SELECTED WORK — DEEP GRAPHITE #111113 BAND + SPOTLIGHT BENTO
           ============================================================ */}
        <section id="work" className="bg-[#111113] border-t border-white/[0.06] py-20 sm:py-24">
          <div className="mx-auto max-w-[980px] px-5 sm:px-6">
            <Reveal className="mb-12">
              <p className="text-[13px] font-semibold text-[#2997FF]">Selected Work</p>
              <h2 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#F5F5F7]">
                Production systems &amp; indie products.
              </h2>
            </Reveal>

            <div className="grid gap-5 md:grid-cols-2">
              {CASE_STUDIES.map((item, idx) => (
                <Reveal key={item.title} delay={(idx % 2) * 90}>
                  <article
                    onMouseMove={handleCardSpotlight}
                    className="spotlight-card h-full flex flex-col justify-between rounded-[28px] border border-white/[0.08] bg-[#1D1D1F] p-7 sm:p-8"
                  >
                    <div>
                      <p className="text-[12px] font-semibold text-[#86868B]">{item.context}</p>
                      <h3 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-[#F5F5F7] leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-3 text-[14px] text-[#A1A1A6] leading-relaxed">
                        {item.summary}
                      </p>

                      {item.flow && (
                        <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/[0.06] bg-black/50 px-3 py-2.5 font-mono text-[11px]">
                          {item.flow.map((node, nodeIdx) => (
                            <span key={node} className="inline-flex items-center gap-1.5">
                              <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[#F5F5F7]">
                                {node}
                              </span>
                              {nodeIdx < item.flow!.length - 1 && (
                                <span className="text-[#2997FF]">→</span>
                              )}
                            </span>
                          ))}
                        </div>
                      )}

                      <ul className="mt-4 space-y-2">
                        {item.highlights.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2.5 text-[13px] text-[#D2D2D7] leading-relaxed"
                          >
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2997FF]" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {item.stack.slice(0, 6).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-[#D2D2D7]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {item.link && (
                        <a
                          href={item.link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="group inline-flex items-center gap-0.5 text-[13px] font-medium text-[#2997FF] hover:underline"
                        >
                          <span>{item.link.label}</span>
                          <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                        </a>
                      )}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
            {/* How I Build — Personal Engineering Philosophy */}
            <div className="mt-16 pt-14 border-t border-white/[0.08]">
              <Reveal className="mb-8">
                <p className="text-[13px] font-semibold text-[#2997FF]">Engineering Philosophy</p>
                <h3 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#F5F5F7]">
                  How I build production systems.
                </h3>
              </Reveal>
              <div className="grid gap-5 sm:grid-cols-3">
                {PRINCIPLES.map((p, idx) => (
                  <Reveal key={p.num} delay={idx * 80}>
                    <div
                      onMouseMove={handleCardSpotlight}
                      className="spotlight-card h-full rounded-[24px] border border-white/[0.08] bg-[#1D1D1F] p-6"
                    >
                      <span className="font-mono text-xs font-medium text-[#2997FF]">{p.num}</span>
                      <h4 className="mt-2 text-base font-semibold text-[#F5F5F7]">{p.title}</h4>
                      <p className="mt-2 text-[13px] text-[#A1A1A6] leading-relaxed">{p.body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            EXPERIENCE — PURE BLACK BAND, STAGGERED 2-COLUMN TIMELINE
           ============================================================ */}
        <section id="experience" className="bg-black border-t border-white/[0.06] py-20 sm:py-24">
          <div className="mx-auto max-w-[980px] px-5 sm:px-6">
            <Reveal className="mb-12">
              <p className="text-[13px] font-semibold text-[#2997FF]">Career Track</p>
              <h2 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#F5F5F7]">
                Experience &amp; credentials.
              </h2>
            </Reveal>

            <div className="divide-y divide-white/[0.08]">
              {EXPERIENCES.map((exp, idx) => (
                <Reveal key={`${exp.company}-${exp.role}`} delay={idx * 60}>
                  <div className="grid gap-3 py-8 first:pt-0 last:pb-0 sm:grid-cols-12 sm:gap-8">
                    <div className="sm:col-span-4">
                      <p className="text-[14px] font-semibold text-[#F5F5F7]">{exp.company}</p>
                      <p className="mt-0.5 text-[13px] text-[#A1A1A6]">{exp.period}</p>
                      <p className="mt-0.5 text-[12px] text-[#86868B]">{exp.location}</p>
                    </div>

                    <div className="sm:col-span-8">
                      <h3 className="text-lg font-semibold tracking-[-0.015em] text-[#F5F5F7]">
                        {exp.role}
                      </h3>
                      <ul className="mt-3 space-y-2">
                        {exp.bullets.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2.5 text-[14px] text-[#A1A1A6] leading-relaxed"
                          >
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/30" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            {/* Education & Certifications */}
            <div className="mt-14 grid gap-5 sm:grid-cols-2">
              <Reveal>
                <div
                  onMouseMove={handleCardSpotlight}
                  className="spotlight-card h-full rounded-[24px] border border-white/[0.08] bg-[#161617] p-7"
                >
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#86868B]">
                    Education
                  </p>
                  <h3 className="mt-2 text-lg font-semibold tracking-[-0.015em] text-[#F5F5F7]">
                    {EDUCATION.institution}
                  </h3>
                  <p className="mt-1 text-[14px] text-[#A1A1A6]">{EDUCATION.degree}</p>
                  <p className="mt-3 text-[13px] font-semibold text-[#2997FF]">
                    {EDUCATION.honors} · {EDUCATION.period}
                  </p>
                </div>
              </Reveal>

              <Reveal delay={90}>
                <div
                  onMouseMove={handleCardSpotlight}
                  className="spotlight-card h-full rounded-[24px] border border-white/[0.08] bg-[#161617] p-7"
                >
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#86868B]">
                    Certifications
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {EDUCATION.certifications.map((cert) => (
                      <li
                        key={cert.name}
                        className="flex items-baseline justify-between gap-3 text-[13px]"
                      >
                        <span className="font-medium text-[#F5F5F7]">
                          {cert.name}{' '}
                          <span className="font-normal text-[#86868B]">· {cert.issuer}</span>
                        </span>
                        <span className="text-[12px] text-[#86868B] shrink-0">{cert.year}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ============================================================
            CORE TECH STACK — #111113 BAND
           ============================================================ */}
        <section id="stack" className="bg-[#111113] border-t border-white/[0.06] py-20 sm:py-24">
          <div className="mx-auto max-w-[980px] px-5 sm:px-6">
            <Reveal className="mb-10">
              <p className="text-[13px] font-semibold text-[#2997FF]">Capabilities</p>
              <h2 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#F5F5F7]">
                Core tech stack.
              </h2>
            </Reveal>

            <Reveal>
              <div className="divide-y divide-white/[0.07] rounded-[28px] border border-white/[0.08] bg-[#1D1D1F]">
                {STACK_GROUPS.map((group) => (
                  <div
                    key={group.title}
                    className="grid gap-4 p-7 sm:grid-cols-12 sm:items-center sm:gap-8"
                  >
                    <div className="sm:col-span-4">
                      <h3 className="text-base font-semibold text-[#F5F5F7]">{group.title}</h3>
                      <p className="mt-1 text-[13px] text-[#86868B]">{group.description}</p>
                    </div>
                    <div className="sm:col-span-8 flex flex-wrap gap-2">
                      {group.items.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-white/[0.06] bg-white/[0.05] px-3.5 py-1.5 text-[13px] font-medium text-[#F5F5F7] hover:border-[#2997FF]/40 hover:bg-[#2997FF]/10 transition-colors"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ============================================================
            WRITING & ENDORSEMENTS — PURE BLACK BAND
           ============================================================ */}
        <section id="writing" className="bg-black border-t border-white/[0.06] py-20 sm:py-24">
          <div className="mx-auto max-w-[980px] px-5 sm:px-6">
            <Reveal className="mb-10">
              <p className="text-[13px] font-semibold text-[#2997FF]">Writing &amp; Proof</p>
              <h2 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#F5F5F7]">
                Articles &amp; endorsements.
              </h2>
            </Reveal>

            {WRITING.map((post) => (
              <Reveal key={post.title} className="mb-6">
                <a
                  href={post.href}
                  target="_blank"
                  rel="noreferrer"
                  onMouseMove={handleCardSpotlight}
                  className="spotlight-card group flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-[24px] border border-white/[0.08] bg-[#161617] p-7"
                >
                  <div>
                    <p className="text-[12px] font-semibold text-[#2997FF]">{post.platform}</p>
                    <h3 className="mt-1 text-lg font-semibold tracking-[-0.015em] text-[#F5F5F7] group-hover:text-white">
                      {post.title}
                    </h3>
                    <p className="mt-1.5 text-[14px] text-[#A1A1A6] max-w-2xl">{post.summary}</p>
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-[14px] font-medium text-[#2997FF] shrink-0">
                    <span>Read</span>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </a>
              </Reveal>
            ))}

            <div className="grid gap-5 sm:grid-cols-3">
              {ENDORSEMENTS.map((item, idx) => (
                <Reveal key={item.author} delay={idx * 80}>
                  <blockquote
                    onMouseMove={handleCardSpotlight}
                    className="spotlight-card h-full flex flex-col justify-between rounded-[24px] border border-white/[0.08] bg-[#161617] p-6"
                  >
                    <p className="text-[14px] text-[#D2D2D7] leading-relaxed">“{item.quote}”</p>
                    <footer className="mt-5 pt-4 border-t border-white/[0.07]">
                      <p className="text-[13px] font-semibold text-[#F5F5F7]">{item.author}</p>
                      <p className="text-[12px] text-[#86868B]">{item.role}</p>
                    </footer>
                  </blockquote>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            CONTACT CTA — #111113 FOOTER BAND
           ============================================================ */}
        <section id="contact" className="bg-[#111113] border-t border-white/[0.06] pt-20 pb-14">
          <Reveal className="mx-auto max-w-[980px] px-5 sm:px-6 text-center">
            <h2 className="titanium-text text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">
              Let&apos;s build something reliable.
            </h2>
            <p className="mt-3 text-base text-[#A1A1A6] max-w-xl mx-auto">
              Open to remote Data &amp; Automation Engineering roles with global tech startups.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#0071E3] px-6 py-3 text-[15px] font-medium text-white hover:bg-[#0077ED] active:scale-[0.98] transition-all shadow-[0_0_24px_rgba(0,113,227,0.3)]"
              >
                <Mail className="h-4 w-4" />
                <span>{PROFILE.email}</span>
              </a>
              <a
                href={PROFILE.links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-[#1D1D1F] px-5 py-3 text-[15px] font-medium text-[#F5F5F7] hover:border-white/25 hover:bg-white/[0.1] active:scale-[0.98] transition-all"
              >
                <Linkedin className="h-4 w-4 text-[#2997FF]" />
                <span>LinkedIn</span>
              </a>
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-[#1D1D1F] px-5 py-3 text-[15px] font-medium text-[#F5F5F7] hover:border-white/25 hover:bg-white/[0.1] active:scale-[0.98] transition-all"
              >
                <Github className="h-4 w-4 text-[#F5F5F7]" />
                <span>GitHub</span>
              </a>
            </div>
          </Reveal>

          <footer className="mx-auto mt-16 max-w-[980px] border-t border-white/[0.08] px-5 pt-6 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-[#86868B]">
            <p>Copyright © {new Date().getFullYear()} {PROFILE.name}. All rights reserved.</p>
            <p>Yogyakarta, Indonesia · Remote-Ready (UTC+7)</p>
          </footer>
        </section>
      </main>
    </div>
  )
}
