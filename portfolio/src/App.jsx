import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import {
  ArrowDown, ArrowRight, BriefcaseBusiness, Code2, Download, ExternalLink,
  GraduationCap, Mail, Menu, MessageSquareText, Send,   Sparkles, Sun, Moon, X,
} from 'lucide-react'
import { profile, projects, skillGroups } from './data'
import './App.css'

const navItems = [
  ['Home', 'home'], ['About', 'about'], ['Skills', 'skills'],
  ['Projects', 'projects'], ['Education', 'education'], ['Contact', 'contact'],
]

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.18 },
  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
}

function MagneticLink({ children, className = '', ...props }) {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  return (
    <motion.a
      {...props}
      className={className}
      animate={offset}
      transition={{ type: 'spring', stiffness: 180, damping: 16 }}
      onMouseMove={(event) => {
        if (window.matchMedia('(pointer: coarse)').matches) return
        const rect = event.currentTarget.getBoundingClientRect()
        setOffset({
          x: (event.clientX - (rect.left + rect.width / 2)) * 0.12,
          y: (event.clientY - (rect.top + rect.height / 2)) * 0.12,
        })
      }}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
    >
      {children}
    </motion.a>
  )
}

function Navbar({ activeSection, theme, onThemeChange }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="navbar">
      <a className="brand" href="#home" aria-label="Go to home"><span className="brand-mark">SB</span><span>Sriram Bathini</span></a>
      <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Primary navigation">
        {navItems.map(([label, id]) => (
          <a key={id} href={`#${id}`} className={activeSection === id ? 'active' : ''} onClick={() => setOpen(false)}>{label}</a>
        ))}
      </nav>
      <div className="nav-actions">
        <MagneticLink className="nav-resume" href={profile.resume} download><Download size={16} /> Resume</MagneticLink>
        <button className="theme-toggle" type="button" onClick={onThemeChange} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <button className="menu-toggle" type="button" aria-expanded={open} aria-label="Toggle navigation" onClick={() => setOpen((value) => !value)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}

function Hero() {
  const [roleIndex, setRoleIndex] = useState(0)
  const [portraitPosition, setPortraitPosition] = useState({ x: 50, y: 35 })
  useEffect(() => {
    const timer = window.setInterval(() => setRoleIndex((value) => (value + 1) % profile.roles.length), 2600)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <section className="hero section" id="home">
      <div className="hero-grid">
        <motion.div className="hero-copy" initial={{ opacity: 0, x: -35 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
          <div className="status-pill"><span /> Available for opportunities</div>
          <p className="hero-kicker">Hello, I&apos;m</p>
          <h1>Hi, I&apos;m <span>Sriram Bathini.</span></h1>
          <div className="role-line">
            <AnimatePresence mode="wait">
              <motion.span key={profile.roles[roleIndex]} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
                {profile.roles[roleIndex]}
              </motion.span>
            </AnimatePresence>
          </div>
          <h2>Building Digital Experiences with Code &amp; AI.</h2>
          <p className="hero-description">B.Tech graduate focused on building thoughtful web experiences, scalable software, and practical AI-powered solutions.</p>
          <div className="hero-actions">
            <MagneticLink className="button button-primary" href="#projects">Explore My Work <ArrowDown size={17} /></MagneticLink>
            <MagneticLink className="button button-secondary" href={profile.resume} download><Download size={17} /> Download Resume</MagneticLink>
          </div>
          <div className="social-row">
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><BriefcaseBusiness size={20} /></a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Code2 size={20} /></a>
          </div>
        </motion.div>
        <motion.div className="hero-visual" initial={{ opacity: 0, scale: 0.92, y: 25 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}>
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <motion.div
            className="profile-card"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            onMouseMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect()
              setPortraitPosition({
                x: ((event.clientX - rect.left) / rect.width) * 100,
                y: ((event.clientY - rect.top) / rect.height) * 100,
              })
            }}
            style={{ '--spot-x': `${portraitPosition.x}%`, '--spot-y': `${portraitPosition.y}%` }}
          >
            <div className="profile-glow" />
            <div className="avatar" aria-label="Sriram Bathini profile">
              <img src="/sriram-bathini.png" alt="Sriram Bathini" />
            </div>
            <div className="portrait-copy" aria-hidden="true">
              <span>Building end-to-end products</span>
              <strong>Full Stack Developer</strong>
            </div>
            <div className="code-chip chip-one"><Code2 size={15} /> .tsx</div>
            <div className="code-chip chip-two"><Sparkles size={15} /> AI</div>
            <div className="profile-card-footer"><span>Currently building</span><strong>Digital products</strong></div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

function About() {
  return (
    <section className="section" id="about">
      <motion.div {...reveal} className="section-heading"><p className="eyebrow">01 / About</p><h2>Engineer by curiosity.<br /><span>Builder by mindset.</span></h2></motion.div>
      <div className="about-grid">
        <motion.div {...reveal} className="about-copy glass-card">
          <p>I&apos;m Sriram Bathini, a B.Tech graduate with a strong interest in creating reliable software experiences across the frontend and backend.</p>
          <p>I enjoy turning complex requirements into intuitive interfaces, learning how systems work end to end, and exploring how AI can make products more useful.</p>
          <MagneticLink className="text-link" href="#contact">Let&apos;s build together <ArrowRight size={17} /></MagneticLink>
        </motion.div>
        <motion.div {...reveal} className="stats-grid" transition={{ ...reveal.transition, delay: 0.12 }}>
          <div className="stat-card"><GraduationCap /><strong>B.Tech</strong><span>Graduate</span></div>
          <div className="stat-card"><Code2 /><strong>Full Stack</strong><span>Development</span></div>
          <div className="stat-card"><Sparkles /><strong>AI</strong><span>Curious Explorer</span></div>
          <div className="stat-card"><BriefcaseBusiness /><strong>Fresher</strong><span>Ready to contribute</span></div>
        </motion.div>
      </div>
    </section>
  )
}

function Skills() {
  return (
    <section className="section" id="skills">
      <motion.div {...reveal} className="section-heading"><p className="eyebrow">02 / Skills</p><h2>Tools I use to build,<br /><span>test, and improve.</span></h2></motion.div>
      <div className="skills-grid">
        {skillGroups.map((group, index) => (
          <motion.article key={group.category} {...reveal} transition={{ ...reveal.transition, delay: index * 0.07 }} className={`skill-card accent-${group.accent}`}>
            <div className="skill-card-top"><span>{String(index + 1).padStart(2, '0')}</span><Code2 size={18} /></div>
            <h3>{group.category}</h3>
            <div className="tag-list">{group.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
          </motion.article>
        ))}
      </div>
    </section>
  )
}

function ProjectCard({ project, index }) {
  const isGitHubProject = project.github.startsWith('https://github.com/')
  return (
    <motion.article {...reveal} transition={{ ...reveal.transition, delay: index * 0.09 }} className="project-card">
      <div className="project-preview">
        <div className={`preview-art preview-${index + 1}`}><div className="preview-window"><div className="window-bar"><span /><span /><span /></div><div className="window-content"><div className="window-sidebar" /><div className="window-main"><span /><span /><span /></div></div></div></div>
        {isGitHubProject && <span className="placeholder-badge">Live project</span>}
      </div>
      <div className="project-copy">
        <div className="project-number">0{index + 1}</div><h3>{project.title}</h3><p>{project.description}</p>
        <div className="project-tech">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
        <div className="project-actions">
          <a href={project.github} target="_blank" rel="noopener noreferrer"><Code2 size={16} /> GitHub</a>
          {project.demo ? (
            <a href={project.demo} target="_blank" rel="noopener noreferrer">Live Demo <ExternalLink size={16} /></a>
          ) : (
            <span className="deployment-pending">Live demo pending</span>
          )}
        </div>
      </div>
    </motion.article>
  )
}

function Projects() {
  return (
    <section className="section" id="projects">
      <motion.div {...reveal} className="section-heading project-heading"><div><p className="eyebrow">03 / Projects</p><h2>Selected work,<br /><span>built with intent.</span></h2></div><p>Practical applications focused on usability, functionality, and real-world workflows.</p></motion.div>
      <div className="projects-grid">{projects.map((project, index) => <ProjectCard key={project.title} project={project} index={index} />)}</div>
    </section>
  )
}

function Education() {
  const timeline = [
    { year: 'Now', title: 'Technical learning journey', text: 'Expanding expertise across React, backend systems, databases, and practical AI concepts.', icon: Sparkles },
    { year: 'B.Tech', title: 'Bachelor of Technology', text: 'Graduated with a strong foundation in software engineering and continuous problem-solving.', icon: GraduationCap },
  ]
  return (
    <section className="section" id="education">
      <motion.div {...reveal} className="section-heading"><p className="eyebrow">04 / Journey</p><h2>Learning, building,<br /><span>and evolving.</span></h2></motion.div>
      <div className="timeline">
        {timeline.map((item, index) => {
          const Icon = item.icon
          return (
            <motion.article key={item.title} {...reveal} transition={{ ...reveal.transition, delay: index * 0.12 }} className="timeline-item">
              <div className="timeline-marker"><Icon size={20} /></div><div className="timeline-year">{item.year}</div><div><h3>{item.title}</h3><p>{item.text}</p></div>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}

function Contact() {
  const [sent, setSent] = useState(false)
  const handleSubmit = (event) => { event.preventDefault(); setSent(true); event.currentTarget.reset() }
  return (
    <section className="section" id="contact">
      <motion.div {...reveal} className="contact-card">
        <div className="contact-copy">
          <p className="eyebrow">05 / Contact</p><h2>Have an opportunity or an interesting project?</h2><p>Let&apos;s connect and build something amazing.</p>
          <div className="contact-links">
            <a href={`mailto:${profile.email}`}><Mail size={18} /> {profile.email}</a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer"><BriefcaseBusiness size={18} /> LinkedIn</a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer"><Code2 size={18} /> GitHub</a>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="contact-form">
          <label>Name<input name="name" required placeholder="Your name" /></label>
          <label>Email<input name="email" type="email" required placeholder="you@example.com" /></label>
          <label>Message<textarea name="message" required rows="4" placeholder="Tell me about your project..." /></label>
          <motion.button whileTap={{ scale: 0.97 }} type="submit" className="button button-primary">{sent ? 'Message noted' : 'Send Message'} <Send size={17} /></motion.button>
        </form>
      </motion.div>
    </section>
  )
}

function PortfolioAssistant() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Hi! I’m Sriram AI Assistant. Ask me about Sriram’s skills, projects, education, or links.' }])
  const suggested = ['Who is Sriram?', 'What technologies does he know?', 'Show me his best projects.', 'What is his educational background?', 'How can I contact him?']

  const answerQuestion = (question) => {
    const text = question.toLowerCase()
    let answer
    if (text.includes('who') || text.includes('about')) answer = 'Sriram Bathini is a B.Tech graduate and aspiring full-stack developer with interests in software engineering and artificial intelligence.'
    else if (text.includes('technolog') || text.includes('skills') || text.includes('know')) answer = 'His core stack includes HTML, CSS, JavaScript, React.js, Java, Node.js, Express.js, MongoDB, MySQL, Git, GitHub, Python, Power BI, and Generative AI.'
    else if (text.includes('project') || text.includes('best')) answer = 'His GitHub projects include ShopEasy, Food Ordering, Calculator, and Todo List. ShopEasy is the strongest full-stack project.'
    else if (text.includes('education') || text.includes('degree') || text.includes('b.tech')) answer = 'Sriram is a B.Tech graduate and continues to build practical software and AI knowledge through projects and learning.'
    else if (text.includes('contact') || text.includes('linkedin') || text.includes('github')) answer = `LinkedIn: ${profile.linkedin}\nGitHub: ${profile.github}\nEmail: ${profile.email}`
    else if (text.includes('resume')) answer = 'You can download Sriram’s resume from the navigation bar or the hero section.'
    else answer = 'I can help with Sriram’s profile, skills, projects, education, resume, and contact links. What would you like to know?'
    setMessages((current) => [...current, { role: 'assistant', text: answer }])
  }
  const send = (question) => {
    const trimmed = question.trim()
    if (!trimmed) return
    setMessages((current) => [...current, { role: 'user', text: trimmed }])
    setInput('')
    window.setTimeout(() => answerQuestion(trimmed), 250)
  }
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.aside className="chat-window" initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.96 }}>
            <div className="chat-header"><div className="agent-avatar">SG<span /></div><div><strong>Sriram AI Assistant</strong><span><i /> Knowledge-based assistant</span></div><button type="button" onClick={() => setOpen(false)} aria-label="Close assistant"><X size={18} /></button></div>
            <div className="chat-messages">
              {messages.map((message, index) => <div key={index} className={`chat-message ${message.role}`}>{message.text}</div>)}
              {messages.length === 1 && <div className="suggestions">{suggested.map((item) => <button type="button" key={item} onClick={() => send(item)}>{item}</button>)}</div>}
            </div>
            <form className="chat-input" onSubmit={(event) => { event.preventDefault(); send(input) }}><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about Sriram..." aria-label="Chat message" /><button type="submit" aria-label="Send message"><Send size={17} /></button></form>
          </motion.aside>
        )}
      </AnimatePresence>
      <motion.button className="chat-button" type="button" whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }} onClick={() => setOpen((value) => !value)} aria-label={open ? 'Close AI assistant' : 'Open AI assistant'}>
        {open ? <X /> : <MessageSquareText />}{!open && <span className="chat-pulse" />}
      </motion.button>
    </>
  )
}

function App() {
  const [activeSection, setActiveSection] = useState('home')
  const [loaded, setLoaded] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('portfolio-theme') || 'dark')
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 25 })
  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(true), 700)
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting)
      if (visible[0]) setActiveSection(visible[0].target.id)
    }, { rootMargin: '-35% 0px -55%', threshold: 0 })
    document.querySelectorAll('section[id]').forEach((section) => observer.observe(section))
    return () => { window.clearTimeout(timer); observer.disconnect() }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('portfolio-theme', theme)
  }, [theme])
  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} />
      <AnimatePresence>{!loaded && <motion.div className="loader" exit={{ opacity: 0 }} transition={{ duration: 0.45 }}><motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}><span>SG</span><i /></motion.div></motion.div>}</AnimatePresence>
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <Navbar activeSection={activeSection} theme={theme} onThemeChange={() => setTheme((value) => value === 'dark' ? 'light' : 'dark')} />
      <main><Hero /><About /><Skills /><Projects /><Education /><Contact /></main>
      <footer className="footer"><span>© 2026 Sriram Bathini</span><span>Built with React &amp; care</span></footer>
      <PortfolioAssistant />
    </>
  )
}

export default App
