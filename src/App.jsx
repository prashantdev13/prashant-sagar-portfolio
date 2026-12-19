import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useInView, animate, AnimatePresence } from 'motion/react'
import Portrait from './Portrait'
import { C } from './content'

const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
const Reveal = ({ children, d = 0, className }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: .7, delay: d }}>{children}</motion.div>
)
const Label = ({ n, l, r }) => <div className="label mono"><span><i className="dot" />{n} / {l}</span><span>{r}</span></div>
const Arrow = () => <span aria-hidden>↗</span>

function Nav() {
  const [act, setAct] = useState('top'), [open, setOpen] = useState(false)
  const ids = ['about', 'projects', 'skills', 'contact']
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setAct(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    ;['top', ...ids].forEach(i => { const el = document.getElementById(i); el && io.observe(el) })
    return () => io.disconnect()
  }, [])
  const nav = id => { setOpen(false); go(id) }
  return (<>
    <header className="nav">
      <b className="disp" style={{ fontSize: 22, cursor: 'pointer' }} onClick={() => nav('top')}>{C.initials}</b>
      <ul className="mono">{ids.map(i => <li key={i}><a href={'#' + i} className={act === i ? 'on' : ''} onClick={e => { e.preventDefault(); nav(i) }}>{i}</a></li>)}</ul>
      <button className="btn p hire" onClick={() => nav('contact')}>Hire me <Arrow /></button>
      <button className="btn menu" aria-label="Open menu" onClick={() => setOpen(true)}>Menu</button>
    </header>
    <AnimatePresence>{open && (
      <motion.div className="ov disp" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <button className="btn x" onClick={() => setOpen(false)}>Close ✕</button>
        {ids.map(i => <a key={i} href={'#' + i} onClick={e => { e.preventDefault(); nav(i) }}>{i}</a>)}
      </motion.div>)}
    </AnimatePresence>
  </>)
}

function Hero() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = () => setT(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: C.tz }).format(new Date()))
    f(); const i = setInterval(f, 30000); return () => clearInterval(i)
  }, [])
  return (
    <section id="top" className="hero">
      <div className="glow" />
      <div className="giant disp" aria-hidden>{[...C.giant].map((ch, i) => <motion.span key={i} initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ delay: .06 * i, duration: .9, ease: [.2, .8, .2, 1] }}>{ch}</motion.span>)}</div>
      <Portrait />
      <div className="corners mono"><span>{C.tags[0]}<br />{C.tags[1]}</span><span style={{ textAlign: 'right' }}>PORTFOLIO 2026 ✦<br />{C.city.toUpperCase()} · {t} {C.tzLabel}</span></div>
      <div className="wrap in">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .5, duration: .9 }}>
          <div className="script">Hello, I'm</div>
          <h1 className="disp name">{C.first}<br />{C.last}</h1>
          <p className="mono role">{C.role}</p>
          <p className="muted tag">{C.tagline}</p>
          <div className="btns"><button className="btn p" onClick={() => go('projects')}>View projects <Arrow /></button><button className="btn" onClick={() => go('contact')}>Hire me</button></div>
        </motion.div>
        <motion.div className="hstats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 1 }}>
          <p className="muted">Turning ideas into intelligent, useful products.</p>
          {C.heroStats.map(([v, l]) => <div key={l}><b className="disp">{v}</b><span className="mono muted">{l}</span></div>)}
        </motion.div>
      </div>
      <div className="scrollhint mono muted">SCROLL<motion.i animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>↓</motion.i></div>
    </section>
  )
}

const Marquee = ({ items, rev }) => (
  <div className={'mq' + (rev ? ' rev' : '')}><div>{[0, 1].map(k => <span key={k} className="disp">{items.map(x => <em key={x + k}>{x}<i>✦</i></em>)}</span>)}</div></div>
)

const Word = ({ w, p, s, e }) => {
  const hl = w.startsWith('*'), o = useTransform(p, [s, e], [.18, 1])
  return <motion.span style={{ opacity: o }} className={hl ? 'ser' : ''}>{w.replace(/\*/g, '')} </motion.span>
}
function About() {
  const r = useRef(), { scrollYProgress: p } = useScroll({ target: r, offset: ['start 0.85', 'end 0.5'] })
  const ws = C.about.split(' ')
  return (
    <section id="about"><div className="wrap" ref={r}>
      <Label n="01" l="About me" r="The person behind the work" />
      <h2 className="abt">{ws.map((w, i) => <Word key={i} w={w} p={p} s={i / ws.length * .9} e={(i + 1) / ws.length * .9} />)}</h2>
      <div className="two">
        <Reveal><p className="muted">{C.bio}</p>
          <div className="btns"><button className="btn p" onClick={() => go('contact')}>Let's talk <Arrow /></button><a className="btn" href={C.github} target="_blank" rel="noreferrer">GitHub</a><a className="btn" href="./resume.md" download="Prashant-Sagar-Resume.md">Download Resume ↓</a></div></Reveal>
        <Reveal d={.15} className="info">{C.info.map(([k, v]) => <div key={k}><div className="mono muted">{k}</div><div>{v}</div></div>)}</Reveal>
      </div>
    </div></section>
  )
}

function Count({ n, suf, dec }) {
  const r = useRef(), v = useInView(r, { once: true }), [x, setX] = useState(0)
  useEffect(() => { if (v) { const a = animate(0, n, { duration: 1.8, ease: 'easeOut', onUpdate: setX }); return () => a.stop() } }, [v])
  return <span ref={r}>{x.toFixed(dec)}{suf}</span>
}
function Numbers() {
  return (
    <section><div className="wrap">
      <Label n="02" l="The numbers" r="Real results" />
      <div className="nums">{C.numbers.map(([n, s, d, l], i) => (
        <Reveal key={l} d={i * .1}><div><span className="mono ac">0{i + 1}</span><div className="disp"><Count n={n} suf={s} dec={d} /></div><p className="muted">{l}</p></div></Reveal>))}
      </div>
    </div></section>
  )
}

function Projects() {
  return (
    <section id="projects"><div className="wrap">
      <Label n="03" l="Selected work" r="Scroll through the stack" />
      <Reveal><h2 className="disp big">Selected<br /><span className="ser">work.</span></h2></Reveal>
      <div className="stack">{C.projects.map((p, i) => (
        <article key={p.name} className="card" style={{ '--i': i }}>
          <div>
            <div className="mono"><span className="badge">{p.badge}</span> <span className="muted">0{i + 1} / 0{C.projects.length}</span></div>
            <h3 className="disp pname">{p.name}</h3>
            <p className="ser" style={{ fontSize: 22 }}>{p.sub}</p>
            <p className="muted">{p.desc}</p>
            <div className="chips">{p.tech.map(t => <span key={t} className="chip">{t}</span>)}</div>
            <div className="btns">{p.url ? <a className="btn p" href={p.url} target="_blank" rel="noreferrer">{p.linkLabel || "Open project"} <Arrow /></a> : <span className="btn dis">Link coming soon</span>}</div>
          </div>
          <div className="shot"><div className="bar"><b /><b /><b /><span className="mono">{p.name.toLowerCase()} · demo</span></div><div className="art" style={{ background: p.img ? `url(${p.img}) center/cover` : p.grad }} /></div>
        </article>))}
      </div>
    </div></section>
  )
}

function Skills() {
  const [o, setO] = useState(0)
  return (
    <section id="skills"><div className="wrap">
      <Label n="04" l="Skills" r="Languages · Web · Tools" />
      <Reveal><h2 className="disp big">What I<br /><span className="grad">can do.</span></h2></Reveal>
      <div style={{ marginTop: 50 }}>{C.skills.map(([n, d, tools], i) => (
        <div key={n} className={'row' + (o === i ? ' o' : '')} onClick={() => setO(o === i ? -1 : i)}>
          <h3 className="disp"><span className="mono muted">0{i + 1}</span>{n}<span className="chev">{o === i ? '−' : '+'}</span></h3>
          <AnimatePresence initial={false}>{o === i && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
              <div className="two" style={{ paddingTop: 18 }}><p className="muted">{d}</p><div className="chips">{tools.map(t => <span key={t} className="chip">{t}</span>)}</div></div>
            </motion.div>)}
          </AnimatePresence>
        </div>))}
      </div>
    </div></section>
  )
}

function Contact() {
  const [cp, setCp] = useState(false), [name, setName] = useState(''), [msg, setMsg] = useState(''), [err, setErr] = useState('')
  const copy = () => { navigator.clipboard?.writeText(C.email); setCp(true); setTimeout(() => setCp(false), 2000) }
  const send = e => {
    e.preventDefault()
    if (!name.trim() || !msg.trim()) return setErr('Please fill in both fields.')
    setErr(''); location.href = `mailto:${C.email}?subject=${encodeURIComponent('Portfolio enquiry from ' + name)}&body=${encodeURIComponent(msg)}`
  }
  return (
    <section id="contact"><div className="wrap">
      <Label n="05" l="Contact" r="Let's make it happen" />
      <span className="pill mono"><i className="pulse" />Open to projects · collaborations</span>
      <Reveal><h2 className="disp big">Let's build<br /><span className="ser">something.</span></h2></Reveal>
      <div className="two" style={{ marginTop: 50 }}>
        <div>
          <div className="mono muted">Email</div>
          <p style={{ fontSize: 20, margin: '6px 0 24px' }}>{C.email} <button className="btn copy mono" onClick={copy}>{cp ? 'Copied ✓' : 'Copy'}</button></p>
          <div className="mono muted">Location</div><p style={{ margin: '6px 0 24px' }}>{C.city}</p>
          <div className="mono muted">Connect</div>
          <div className="social-links">
            {C.socials.map(s => (
              <a
                className="social-link"
                key={s.name}
                href={s.url}
                target={s.url.startsWith('mailto:') ? undefined : '_blank'}
                rel={s.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                aria-label={`${s.name} profile`}
              >
                <span className="social-mark" aria-hidden="true">{s.mark}</span>
                <span>{s.name}</span>
                <span className="social-arrow" aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
        <form onSubmit={send}>
          <label className="mono muted">Your name</label><input value={name} onChange={e => setName(e.target.value)} />
          <label className="mono muted">Message</label><textarea rows="3" value={msg} onChange={e => setMsg(e.target.value)} />
          <p className="muted" style={{ fontSize: 13 }}>Opens your email app with the message ready to send.</p>
          {err && <p style={{ color: '#ff7a7a' }}>{err}</p>}
          <button className="btn p" type="submit">Send message <Arrow /></button>
        </form>
      </div>
    </div></section>
  )
}

const Footer = () => (
  <footer><div className="bigname disp" aria-hidden>{C.name}</div>
    <div className="wrap frow mono muted"><span>© 2026 {C.name} · Built with React + Three.js</span><button className="btn" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>Back to top ↑</button></div></footer>
)

export default function App() {
  return (<>
    <Nav /><Hero /><Marquee items={C.marquee} /><About /><Numbers /><Projects /><Skills />
    <Marquee items={C.skills.flatMap(s => s[2])} rev /><Contact /><Footer />
  </>)
}
