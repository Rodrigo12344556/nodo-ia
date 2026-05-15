/**
 * NexFlow AI — Landing page completa
 * Un solo archivo React con todas las secciones, hooks y lógica del chatbot.
 */
import { useState, useEffect, useRef, useCallback } from 'react';

// ─── Constantes de marca ───────────────────────────────────────────────────
const AGENCY_NAME = 'NexFlow AI';
const COLORS = { bg: '#0a0a0f', green: '#00ff88', blue: '#0066ff' };

const CHAT_QUESTIONS = [
  '¡Hola! ¿Cuál es tu nombre y a qué se dedica tu negocio?',
  '¿Cuál es el proceso que más tiempo te consume cada día? (atención al cliente, agendamiento, ventas, facturación, otro)',
  '¿Cuántas horas a la semana dedicas a ese proceso aproximadamente?',
  '¿Tienes equipo que también hace esa tarea o lo haces tú solo?',
  '¿Cuál es tu correo electrónico para enviarte una propuesta personalizada?',
];

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    badge: 'Para empezar',
    monthly: 197,
    features: [
      '1 bot de WhatsApp',
      'Hasta 500 conversaciones/mes',
      'Respuestas automáticas con IA',
      'Soporte por email',
      '1 integración (CRM o Calendar)',
    ],
    cta: 'Comenzar ahora',
    popular: false,
  },
  {
    id: 'professional',
    name: 'Profesional',
    badge: 'Más popular',
    monthly: 397,
    features: [
      'Todo lo del Starter',
      '3 bots (WhatsApp + Web + Email)',
      'Hasta 2000 conversaciones/mes',
      'Agendamiento automático',
      'Dashboard de métricas',
      '3 integraciones',
      'Soporte prioritario',
    ],
    cta: 'Comenzar ahora',
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    badge: 'Para escalar',
    monthly: 797,
    features: [
      'Bots ilimitados',
      'Conversaciones ilimitadas',
      'IA personalizada entrenada con tu negocio',
      'Integraciones ilimitadas',
      'Manager dedicado',
      'SLA garantizado',
    ],
    cta: 'Hablar con ventas',
    popular: false,
  },
];

const SUCCESS_CASES = [
  {
    name: 'Dra. María González',
    business: 'Clínica Dental Sonrisa',
    quote:
      'Pasamos de responder WhatsApp 4 horas diarias a cero. El bot agenda, confirma y recuerda citas solo.',
    metric: '120 horas/mes ahorradas',
    avatar: 'https://i.pravatar.cc/150?img=5',
  },
  {
    name: 'Carlos Ruiz',
    business: 'ModaStyle Online',
    quote:
      'Las ventas aumentaron 3x porque el bot responde en segundos a las 2am.',
    metric: '+180% conversiones',
    avatar: 'https://i.pravatar.cc/150?img=12',
  },
  {
    name: 'Abog. Laura Méndez',
    business: 'Consultora Legal Méndez',
    quote:
      'El bot califica a los clientes antes de que yo hable con ellos. Solo atiendo los casos que valen la pena.',
    metric: '70% menos tiempo en consultas innecesarias',
    avatar: 'https://i.pravatar.cc/150?img=9',
  },
];

// ─── Utilidades ────────────────────────────────────────────────────────────
function getRecommendation(processText) {
  const t = (processText || '').toLowerCase();
  if (t.includes('atención') || t.includes('atencion') || t.includes('whatsapp') || t.includes('cliente'))
    return { title: 'Bot de WhatsApp con IA', desc: 'Responde, califica y convierte leads automáticamente 24/7.' };
  if (t.includes('agendamiento') || t.includes('citas') || t.includes('cita'))
    return { title: 'Bot de Agendamiento Automático', desc: 'Agenda, confirma y envía recordatorios sin intervención humana.' };
  if (t.includes('ventas') || t.includes('venta'))
    return { title: 'Bot de Ventas y Seguimiento', desc: 'Nutre leads, responde objeciones y cierra ventas mientras duermes.' };
  if (t.includes('facturación') || t.includes('facturacion') || t.includes('factura'))
    return { title: 'Bot de Facturación Automática', desc: 'Genera, envía y hace seguimiento de facturas sin errores.' };
  return { title: 'Plan Personalizado', desc: 'Diseñamos una automatización a medida para tu flujo único de trabajo.' };
}

function parseCounterTarget(text) {
  const prefix = text.startsWith('+') ? '+' : '';
  const num = parseFloat(text.replace(/[^0-9.]/g, ''));
  const suffix = text.replace(/[+0-9.]/g, '').trim();
  return { num: isNaN(num) ? 0 : num, prefix, suffix, raw: text };
}

// ─── Hook: Intersection Observer para animaciones al scroll ────────────────
function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return [ref, visible];
}

// ─── Hook: Contador animado ────────────────────────────────────────────────
function useAnimatedCounter(targetText, active, duration = 2000) {
  const [display, setDisplay] = useState('0');
  const { num, prefix, suffix, raw } = parseCounterTarget(targetText);

  useEffect(() => {
    if (!active) return;
    if (raw.includes('x') || raw.includes('%') || raw.includes('días')) {
      setDisplay(raw);
      return;
    }
    const startTime = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * num);
      setDisplay(`${prefix}${current}${suffix}`);
      if (progress < 1) requestAnimationFrame(tick);
      else setDisplay(raw);
    };
    requestAnimationFrame(tick);
  }, [active, num, prefix, suffix, raw, duration]);

  return display;
}

// ─── Cursor personalizado con rastro de partículas ─────────────────────────
function CustomCursor() {
  const cursorRef = useRef(null);
  const [particles, setParticles] = useState([]);
  const idRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(max-width: 768px)').matches) return;

    const move = (e) => {
      if (cursorRef.current) {
        cursorRef.current.style.left = `${e.clientX}px`;
        cursorRef.current.style.top = `${e.clientY}px`;
      }
      const id = idRef.current++;
      setParticles((p) => [
        ...p.slice(-20),
        { id, x: e.clientX, y: e.clientY },
      ]);
    };

    const hoverIn = () => cursorRef.current?.classList.add('hover');
    const hoverOut = () => cursorRef.current?.classList.remove('hover');

    window.addEventListener('mousemove', move);
    document.querySelectorAll('a, button, [role="button"]').forEach((el) => {
      el.addEventListener('mouseenter', hoverIn);
      el.addEventListener('mouseleave', hoverOut);
    });

    return () => {
      window.removeEventListener('mousemove', move);
    };
  }, []);

  if (typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches) return null;

  return (
    <>
      <div ref={cursorRef} className="custom-cursor hidden md:block" />
      {particles.map((p) => (
        <div
          key={p.id}
          className="cursor-particle hidden md:block"
          style={{ left: p.x, top: p.y }}
        />
      ))}
    </>
  );
}

// ─── Canvas: partículas cuadradas cayendo en el hero ───────────────────────
function ParticleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let particles = [];

    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const init = () => {
      particles = Array.from({ length: 80 }, () => ({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        size: 2 + Math.random() * 6,
        speed: 0.5 + Math.random() * 2,
        opacity: 0.1 + Math.random() * 0.5,
        color: Math.random() > 0.5 ? COLORS.green : COLORS.blue,
      }));
    };

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        p.y += p.speed;
        if (p.y > h) {
          p.y = -p.size;
          p.x = Math.random() * w;
        }
      });
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(draw);
    };

    resize();
    init();
    draw();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden />;
}

// ─── SECCIÓN: Navbar sticky ──────────────────────────────────────────────────
function Navbar({ onPortalOpen, onChatClick }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '#inicio', label: 'Inicio' },
    { href: '#como-funciona', label: 'Cómo funciona' },
    { href: '#planes', label: 'Planes' },
    { href: '#casos', label: 'Casos de éxito' },
    { href: '#nosotros', label: 'Nosotros' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass py-3 shadow-lg shadow-black/20' : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        <a href="#inicio" className="font-display text-xl font-bold gradient-text">
          {AGENCY_NAME}
        </a>

        <div className="hidden lg:flex items-center gap-8">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-gray-300 hover:text-[#00ff88] transition-colors">
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-3">
          <button
            type="button"
            onClick={onPortalOpen}
            className="px-4 py-2 text-sm text-gray-300 hover:text-white transition-colors"
          >
            Mi Portal
          </button>
          <button
            type="button"
            onClick={onChatClick}
            className="btn-border-anim px-5 py-2.5 rounded-full text-sm font-medium text-white relative"
          >
            <span className="relative z-10 px-2">Hablar con bot</span>
          </button>
        </div>

        <button
          type="button"
          className={`lg:hidden hamburger flex flex-col gap-1.5 p-2 ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menú"
        >
          <span className="hamburger-line w-6 h-0.5 bg-white block" />
          <span className="hamburger-line w-6 h-0.5 bg-white block" />
          <span className="hamburger-line w-6 h-0.5 bg-white block" />
        </button>
      </div>

      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 glass mx-4 rounded-xl ${
          menuOpen ? 'max-h-96 mt-2 py-4' : 'max-h-0'
        }`}
      >
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            onClick={() => setMenuOpen(false)}
            className="block px-6 py-3 text-gray-300 hover:text-[#00ff88]"
          >
            {l.label}
          </a>
        ))}
        <div className="px-6 pt-2 flex flex-col gap-2">
          <button type="button" onClick={() => { onPortalOpen(); setMenuOpen(false); }} className="text-left py-2">
            Mi Portal
          </button>
          <button type="button" onClick={() => { onChatClick(); setMenuOpen(false); }} className="py-2 text-[#00ff88]">
            Hablar con bot
          </button>
        </div>
      </div>
    </nav>
  );
}

// ─── SECCIÓN 1: Hero ───────────────────────────────────────────────────────
function Hero({ parallaxY }) {
  return (
    <section id="inicio" className="relative min-h-screen flex items-center overflow-hidden pt-24">
      <ParticleCanvas />
      <div className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(90deg, ${COLORS.bg}ee 0%, transparent 50%, ${COLORS.blue}18 100%)` }} />
      <div className="absolute inset-0 opacity-25 pointer-events-none hidden md:block">
        <div className="absolute right-8 top-1/3 w-[45%] aspect-video rounded-2xl overflow-hidden border border-white/10 bg-[#12121a]/80">
          <div className="p-4 h-full flex flex-col gap-2">
            <div className="flex gap-2"><span className="w-3 h-3 rounded-full bg-red-500/70" /><span className="w-3 h-3 rounded-full bg-yellow-500/70" /><span className="w-3 h-3 rounded-full bg-green-500/70" /></div>
            <div className="flex-1 space-y-2"><div className="ml-auto w-3/4 h-3 rounded bg-[#00ff88]/40" /><div className="w-2/3 h-3 rounded bg-white/10" /><div className="ml-auto w-1/2 h-3 rounded bg-[#0066ff]/40" /></div>
          </div>
        </div>
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-20 w-full" style={{ transform: `translateY(${parallaxY * 0.35}px)` }}>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight max-w-4xl">
          Automatiza tu negocio. <span className="gradient-text">Multiplica tus resultados.</span>
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-gray-400 max-w-2xl">Construimos bots inteligentes con IA que trabajan 24/7 por ti — sin que tengas que hacer nada.</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <a href="#chatbot" className="px-8 py-4 rounded-full bg-[#00ff88] text-[#0a0a0f] font-semibold hover:shadow-[0_0_30px_rgba(0,255,136,0.4)] transition-shadow">Descubre tu automatización</a>
          <a href="#planes" className="px-8 py-4 rounded-full border border-white/20 hover:border-[#0066ff] transition-colors">Ver planes</a>
        </div>
      </div>
      <a href="#problema" className="absolute bottom-8 left-1/2 -translate-x-1/2 scroll-indicator flex flex-col items-center gap-2 text-gray-500 text-xs"><span>Scroll</span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12l7 7 7-7" /></svg></a>
    </section>
  );
}

// ─── SECCIÓN 2: El problema ────────────────────────────────────────────────
function ProblemSection() {
  const [ref, visible] = useInView();
  const cards = [
    {
      icon: (
        <svg className="w-8 h-8 text-[#00ff88]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: 'Respondiendo WhatsApp manualmente',
      counter: '40 horas/mes perdidas',
    },
    {
      icon: (
        <svg className="w-8 h-8 text-[#0066ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0" />
        </svg>
      ),
      title: 'Tu equipo haciendo tareas repetitivas',
      counter: '60% del tiempo laboral desperdiciado',
    },
    {
      icon: (
        <svg className="w-8 h-8 text-[#00ff88]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
        </svg>
      ),
      title: 'Perdiendo clientes por responder tarde',
      counter: '3x más conversiones con respuesta inmediata',
    },
  ];

  return (
    <section id="problema" ref={ref} className="py-24 px-4 sm:px-6">
      <div className={`max-w-7xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-center max-w-3xl mx-auto">
          ¿Cuánto tiempo estás perdiendo cada día?
        </h2>
        <p className="mt-4 text-gray-400 text-center max-w-2xl mx-auto">
          Cada hora en WhatsApp manual es una hora que no inviertes en hacer crecer tu negocio.
        </p>
        <div className="mt-16 grid md:grid-cols-3 gap-6">
          {cards.map((card, i) => (
            <ProblemCard key={i} {...card} visible={visible} delay={`delay-${i + 1}`} />
          ))}
        </div>
        <div className={`mt-12 text-center reveal delay-3 ${visible ? 'visible' : ''}`}>
          <p className="text-xl sm:text-2xl font-display font-semibold gradient-text">
            Cada hora perdida es dinero que se va. Nosotros lo recuperamos.
          </p>
        </div>
      </div>
    </section>
  );
}

function ProblemCard({ icon, title, counter, visible, delay }) {
  const display = useAnimatedCounter(counter, visible);
  return (
    <div className={`glass glass-hover rounded-2xl p-8 reveal ${delay} ${visible ? 'visible' : ''}`}>
      <div className="w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center mb-6">{icon}</div>
      <h3 className="font-display text-lg font-semibold mb-3">{title}</h3>
      <p className="font-display text-2xl sm:text-3xl font-bold text-[#00ff88]">{display}</p>
    </div>
  );
}

// ─── SECCIÓN 3: Nosotros ───────────────────────────────────────────────────
function AboutSection() {
  const [ref, visible] = useInView();
  const team = [
    { name: 'Andrés Vega', role: 'CEO & Fundador', desc: '10 años automatizando negocios en LATAM.', img: 'https://i.pravatar.cc/150?img=11' },
    { name: 'Sofía Ramírez', role: 'CTO & IA Lead', desc: 'Ex-Google. Especialista en NLP y bots conversacionales.', img: 'https://i.pravatar.cc/150?img=32' },
  ];
  const timeline = [
    { year: '2023', text: 'Fundación' },
    { year: '2024', text: 'Primer bot deployado' },
    { year: '2025', text: '+50 clientes automatizados' },
  ];

  return (
    <section id="nosotros" ref={ref} className="py-24 px-4 sm:px-6 bg-[#0a0a0f]">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div className={`reveal-left ${visible ? 'visible' : ''}`}>
          <div
            className="relative aspect-video rounded-2xl overflow-hidden border border-white/10 bg-[#12121a] group cursor-pointer"
            style={{ boxShadow: '0 0 60px rgba(0, 255, 136, 0.25)' }}
          >
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/30 transition-colors">
              <div className="w-16 h-16 rounded-full bg-[#00ff88] flex items-center justify-center shadow-[0_0_30px_rgba(0,255,136,0.6)]">
                <svg className="w-7 h-7 text-[#0a0a0f] ml-1" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
            <div className="absolute bottom-4 left-4 right-4 bot-ui-mock rounded-lg p-3 border border-white/10">
              <p className="text-xs text-gray-400">Demo: Bot de agendamiento en acción</p>
            </div>
          </div>
        </div>

        <div className={`reveal-right ${visible ? 'visible' : ''}`}>
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-medium bg-[#00ff88]/10 text-[#00ff88] border border-[#00ff88]/30">
            El equipo detrás de la magia
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mt-4">
            Somos especialistas en hacer que la <span className="gradient-text">IA trabaje por tu negocio</span>
          </h2>
          <p className="mt-4 text-gray-400 leading-relaxed">
            En {AGENCY_NAME} combinamos IA de última generación con conocimiento profundo de negocios latinoamericanos.
            No vendemos software genérico: construimos bots que entienden tu industria y hablan como tú.
          </p>

          <div className="mt-8 flex flex-wrap gap-8">
            {team.map((m) => (
              <div key={m.name} className="flex items-start gap-4 max-w-xs">
                <img src={m.img} alt={m.name} loading="lazy" className="w-14 h-14 rounded-full border-2 border-[#00ff88]/50 object-cover shrink-0" />
                <div>
                  <p className="font-semibold">{m.name}</p>
                  <p className="text-sm text-[#00ff88]">{m.role}</p>
                  <p className="text-xs text-gray-500 mt-1">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <div className={`h-0.5 bg-gradient-to-r from-[#00ff88] to-[#0066ff] timeline-line mb-6 ${visible ? 'visible' : ''}`} />
            <div className="space-y-4">
              {timeline.map((t) => (
                <div key={t.year} className="flex gap-4">
                  <span className="font-display font-bold text-[#00ff88] w-14 shrink-0">{t.year}</span>
                  <p className="text-gray-400 text-sm">{t.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex gap-4">
            {['linkedin', 'twitter', 'instagram'].map((s) => (
              <a
                key={s}
                href="#"
                className="w-10 h-10 rounded-full glass flex items-center justify-center text-gray-400 hover:text-[#00ff88] transition-colors"
                aria-label={s}
              >
                <span className="text-xs uppercase">{s[0]}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── SECCIÓN 4: Cómo funciona ──────────────────────────────────────────────
function HowItWorks() {
  const [ref, visible] = useInView();
  const steps = [
    {
      icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
      ),
      title: 'Diagnóstico',
      desc: 'Analizamos tu negocio y encontramos los procesos que más tiempo te consumen',
    },
    {
      icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      title: 'Configuración',
      desc: 'Construimos tu automatización personalizada con IA en menos de 7 días',
    },
    {
      icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m-2.24 2.39a48.108 48.108 0 00-3.478 3.478M9.75 9.75l4.5 4.5" />
        </svg>
      ),
      title: 'Automatización',
      desc: 'Tu bot trabaja 24/7. Tú te enfocas en crecer',
    },
  ];

  return (
    <section id="como-funciona" ref={ref} className="py-24 px-4 sm:px-6">
      <div className={`max-w-7xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-center">De la idea a la automatización en 3 pasos</h2>

        <div className="mt-16 relative hidden md:block">
          <div className={`step-connector absolute top-8 left-[16%] right-[16%] ${visible ? 'visible' : ''}`} />
        </div>

        <div className="mt-8 grid md:grid-cols-3 gap-8">
          {steps.map((step, i) => (
            <div
              key={step.title}
              className={`text-center reveal delay-${i + 1} ${visible ? 'visible' : ''}`}
            >
              <div className="w-16 h-16 mx-auto rounded-2xl glass flex items-center justify-center text-[#00ff88]">
                {step.icon}
              </div>
              <h3 className="mt-6 font-display text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-gray-400 text-sm">{step.desc}</p>
            </div>
          ))}
        </div>

        <div className={`mt-16 rounded-2xl p-8 sm:p-12 text-center reveal delay-3 ${visible ? 'visible' : ''}`}
          style={{ background: 'linear-gradient(135deg, rgba(0,255,136,0.15) 0%, rgba(0,102,255,0.15) 100%)', border: '1px solid rgba(0,255,136,0.2)' }}
        >
          <p className="font-display text-xl sm:text-2xl font-semibold">¿Listo para recuperar tu tiempo? Habla con nuestro bot ahora</p>
          <a href="#chatbot" className="inline-block mt-6 px-8 py-3 rounded-full bg-[#00ff88] text-[#0a0a0f] font-semibold hover:shadow-[0_0_30px_rgba(0,255,136,0.4)] transition-shadow">
            Hablar con el chatbot ahora
          </a>
        </div>
      </div>
    </section>
  );
}

// ─── SECCIÓN 5: Chatbot interactivo ────────────────────────────────────────
function ChatbotSection() {
  const [messages, setMessages] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  const [finished, setFinished] = useState(false);
  const [recommendation, setRecommendation] = useState(null);
  const [userEmail, setUserEmail] = useState('');
  const chatEndRef = useRef(null);
  const answersRef = useRef([]);

  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (messages.length === 0 && currentStep === 0) {
      setTyping(true);
      const t = setTimeout(() => {
        setTyping(false);
        setMessages([{ role: 'bot', text: CHAT_QUESTIONS[0] }]);
      }, 1200);
      return () => clearTimeout(t);
    }
  }, [messages.length, currentStep]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, typing, scrollToBottom]);

  const processAnswer = (answer) => {
    const userMsg = { role: 'user', text: answer };
    setMessages((m) => [...m, userMsg]);
    answersRef.current.push(answer);
    setInput('');
    setTyping(true);

    const nextStep = currentStep + 1;
    setTimeout(() => {
      setTyping(false);
      if (nextStep >= CHAT_QUESTIONS.length) {
        const rec = getRecommendation(answersRef.current[1] || '');
        setRecommendation(rec);
        setUserEmail(answersRef.current[4] || '');
        setFinished(true);
        setMessages((m) => [
          ...m,
          {
            role: 'bot',
            text: `¡Perfecto! Basado en lo que nos contaste, te recomendamos: **${rec.title}** — ${rec.desc} Te enviaremos una propuesta a ${answersRef.current[4] || 'tu correo'}.`,
          },
        ]);
        return;
      }
      setCurrentStep(nextStep);
      setMessages((m) => [...m, { role: 'bot', text: CHAT_QUESTIONS[nextStep] }]);
    }, 1500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || typing || finished) return;
    processAnswer(input.trim());
  };

  return (
    <section id="chatbot" className="py-24 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-center">Descubre qué automatización necesita tu negocio</h2>
        <p className="mt-4 text-gray-400 text-center max-w-xl mx-auto">
          Nuestro bot te hace 5 preguntas clave y te muestra exactamente cómo podemos ayudarte
        </p>

        <div className="mt-10 glass rounded-2xl overflow-hidden border border-white/10 flex flex-col h-[480px]">
          <div className="px-4 py-3 border-b border-white/10 flex items-center gap-3 bg-[#12121a]/80">
            <div className="w-10 h-10 rounded-full bg-[#00ff88]/20 flex items-center justify-center bot-avatar">
              <span className="text-lg">🤖</span>
            </div>
            <div>
              <p className="font-semibold text-sm">{AGENCY_NAME} Bot</p>
              <p className="text-xs text-[#00ff88]">En línea</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm ${
                    msg.role === 'bot'
                      ? 'bg-[#00ff88]/15 text-gray-100 rounded-bl-md border border-[#00ff88]/20'
                      : 'bg-[#0066ff]/30 text-white rounded-br-md border border-[#0066ff]/30'
                  }`}
                >
                  {msg.text.replace(/\*\*(.*?)\*\*/g, '$1')}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="px-4 py-3 rounded-2xl bg-[#00ff88]/15 border border-[#00ff88]/20 typing-dots">
                  <span /><span /><span />
                </div>
              </div>
            )}
            {finished && recommendation && (
              <div className="text-center py-4 reveal visible">
                <div className="success-check w-12 h-12 mx-auto rounded-full bg-[#00ff88]/20 flex items-center justify-center text-[#00ff88] text-2xl">✓</div>
                <p className="mt-3 font-display font-semibold text-[#00ff88]">{recommendation.title}</p>
                <p className="mt-2 text-sm text-gray-400">
                  Te enviamos tu propuesta personalizada a{' '}
                  <span className="text-white">{userEmail || 'tu correo'}</span>
                </p>
                <a href="#planes" className="inline-block mt-4 px-6 py-2 rounded-full bg-[#0066ff] text-white text-sm font-medium hover:opacity-90">
                  Ver el plan recomendado para ti
                </a>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {!finished && (
            <form onSubmit={handleSubmit} className="p-4 border-t border-white/10 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escribe tu respuesta..."
                className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:border-[#00ff88]/50"
                disabled={typing || messages.length === 0}
              />
              <button
                type="submit"
                disabled={typing || !input.trim() || messages.length === 0}
                className="px-5 py-2.5 rounded-full bg-[#00ff88] text-[#0a0a0f] font-medium text-sm disabled:opacity-40"
              >
                Enviar
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

// ─── SECCIÓN 6: Planes y precios ───────────────────────────────────────────
function PricingSection() {
  const [ref, visible] = useInView();
  const [annual, setAnnual] = useState(false);

  const price = (monthly) => {
    if (annual) return Math.round(monthly * 12 * 0.8);
    return monthly;
  };

  const period = annual ? '/año' : '/mes';

  return (
    <section id="planes" ref={ref} className="py-24 px-4 sm:px-6">
      <div className={`max-w-7xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-center">Elige el plan que tu negocio necesita</h2>
        <p className="mt-4 text-gray-400 text-center">Sin contratos largos. Cancela cuando quieras.</p>

        <div className="mt-8 flex items-center justify-center gap-4">
          <span className={`text-sm ${!annual ? 'text-white' : 'text-gray-500'}`}>Mensual</span>
          <button
            type="button"
            onClick={() => setAnnual(!annual)}
            className={`relative w-14 h-7 rounded-full transition-colors ${annual ? 'bg-[#00ff88]' : 'bg-white/20'}`}
            aria-label="Alternar facturación anual"
          >
            <span className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all ${annual ? 'left-8' : 'left-1'}`} />
          </button>
          <span className={`text-sm ${annual ? 'text-white' : 'text-gray-500'}`}>
            Anual <span className="text-[#00ff88]">(-20%)</span>
          </span>
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {PLANS.map((plan, i) => (
            <div
              key={plan.id}
              className={`glass rounded-2xl p-8 flex flex-col reveal delay-${i + 1} ${visible ? 'visible' : ''} ${
                plan.popular
                  ? 'md:scale-105 border-2 border-[#00ff88]/60 shadow-[0_0_40px_rgba(0,255,136,0.2)] relative z-10'
                  : 'glass-hover'
              }`}
            >
              {plan.popular && (
                <span className="badge-shine absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold bg-[#00ff88] text-[#0a0a0f]">
                  {plan.badge}
                </span>
              )}
              {!plan.popular && (
                <span className="text-xs text-gray-500 uppercase tracking-wider">{plan.badge}</span>
              )}
              <h3 className="mt-4 font-display text-2xl font-bold">{plan.name}</h3>
              <p className="mt-4">
                <span className="text-4xl font-bold">${price(plan.monthly)}</span>
                <span className="text-gray-500 text-sm">{period}</span>
              </p>
              <ul className="mt-6 space-y-3 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2 text-sm text-gray-400">
                    <span className="text-[#00ff88]">✓</span> {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className={`mt-8 w-full py-3 rounded-full font-semibold text-sm transition-shadow ${
                  plan.popular
                    ? 'bg-[#00ff88] text-[#0a0a0f] hover:shadow-[0_0_30px_rgba(0,255,136,0.4)]'
                    : 'border border-white/20 hover:border-[#0066ff]'
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── SECCIÓN 7: Casos de éxito ─────────────────────────────────────────────
function SuccessCases() {
  const [ref, visible] = useInView();
  const [index, setIndex] = useState(0);
  const c = SUCCESS_CASES[index];

  const prev = () => setIndex((i) => (i === 0 ? SUCCESS_CASES.length - 1 : i - 1));
  const next = () => setIndex((i) => (i === SUCCESS_CASES.length - 1 ? 0 : i + 1));

  return (
    <section id="casos" ref={ref} className="py-24 px-4 sm:px-6 bg-[#0a0a0f]">
      <div className={`max-w-4xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-center">Negocios que ya trabajan menos y ganan más</h2>

        <div className="mt-12 glass rounded-2xl p-8 sm:p-12 relative">
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            <img src={c.avatar} alt={c.name} className="w-20 h-20 rounded-full border-2 border-[#00ff88]/40 object-cover" />
            <div className="flex-1">
              <p className="text-lg italic text-gray-300">&ldquo;{c.quote}&rdquo;</p>
              <p className="mt-4 font-semibold">{c.name}</p>
              <p className="text-sm text-gray-500">{c.business}</p>
              <p className="mt-2 text-[#00ff88] font-display font-bold">{c.metric}</p>
            </div>
          </div>

          <div className="flex items-center justify-between mt-8">
            <button type="button" onClick={prev} className="w-10 h-10 rounded-full glass hover:text-[#00ff88] transition-colors" aria-label="Anterior">←</button>
            <div className="flex gap-2">
              {SUCCESS_CASES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all ${i === index ? 'bg-[#00ff88] w-6' : 'bg-white/30'}`}
                  aria-label={`Caso ${i + 1}`}
                />
              ))}
            </div>
            <button type="button" onClick={next} className="w-10 h-10 rounded-full glass hover:text-[#00ff88] transition-colors" aria-label="Siguiente">→</button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── SECCIÓN 8: Métricas ───────────────────────────────────────────────────
function MetricsSection() {
  const [ref, visible] = useInView();
  const metrics = [
    { value: '+50', label: 'negocios automatizados' },
    { value: '+2000', label: 'horas ahorradas/mes' },
    { value: '98%', label: 'satisfacción de clientes' },
    { value: '7 días', label: 'promedio de implementación' },
  ];

  return (
    <section ref={ref} className="py-24 px-4 sm:px-6" style={{ background: 'linear-gradient(180deg, #0a0a0f 0%, #12121f 50%, #0a0a0f 100%)' }}>
      <div className={`max-w-7xl mx-auto reveal ${visible ? 'visible' : ''}`}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {metrics.map((m, i) => (
            <MetricCard key={m.label} {...m} visible={visible} delay={`delay-${i + 1}`} />
          ))}
        </div>
        <div className={`mt-16 text-center reveal delay-4 ${visible ? 'visible' : ''}`}>
          <h3 className="font-display text-2xl sm:text-3xl font-bold">Tu competencia ya está automatizando. ¿Cuándo empiezas tú?</h3>
          <a href="#chatbot" className="inline-block mt-6 px-8 py-4 rounded-full bg-[#00ff88] text-[#0a0a0f] font-semibold hover:shadow-[0_0_30px_rgba(0,255,136,0.4)] transition-shadow">
            Quiero automatizar mi negocio
          </a>
        </div>
      </div>
    </section>
  );
}

function MetricCard({ value, label, visible, delay }) {
  const display = useAnimatedCounter(value, visible);
  return (
    <div className={`text-center reveal ${delay} ${visible ? 'visible' : ''}`}>
      <p className="font-display text-4xl sm:text-5xl font-bold gradient-text">{display}</p>
      <p className="mt-2 text-gray-400 text-sm">{label}</p>
    </div>
  );
}

// ─── SECCIÓN 9: Portal de clientes ─────────────────────────────────────────
function ClientPortal({ open, onClose }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('bot');

  if (!open) return null;

  const sidebar = [
    { id: 'bot', label: 'Mi bot', icon: '🤖' },
    { id: 'metrics', label: 'Métricas', icon: '📊' },
    { id: 'support', label: 'Soporte', icon: '💬' },
    { id: 'plan', label: 'Mi plan', icon: '⭐' },
  ];

  const handleLogin = (e) => {
    e.preventDefault();
    setLoggedIn(true);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        className="glass rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <span className="font-display font-bold gradient-text">{AGENCY_NAME} — Mi Portal</span>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-white text-xl" aria-label="Cerrar">×</button>
        </div>

        {!loggedIn ? (
          <form onSubmit={handleLogin} className="p-8 max-w-md mx-auto">
            <p className="font-display text-2xl font-bold gradient-text text-center mb-2">{AGENCY_NAME}</p>
            <h3 className="font-display text-xl font-bold mb-6 text-center">Iniciar sesión</h3>
            <label className="block text-sm text-gray-400 mb-1">Correo electrónico</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full mb-4 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#00ff88]/50"
            />
            <label className="block text-sm text-gray-400 mb-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full mb-6 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#00ff88]/50"
            />
            <button type="submit" className="w-full py-3 rounded-full bg-[#00ff88] text-[#0a0a0f] font-semibold">
              Entrar
            </button>
            <button
              type="button"
              className="w-full mt-3 py-3 rounded-full border border-white/20 text-sm flex items-center justify-center gap-2 hover:border-[#0066ff] transition-colors"
            >
              <span>G</span> Continuar con Google
            </button>
          </form>
        ) : (
          <div className="flex flex-col md:flex-row min-h-[400px]">
            <aside className="md:w-48 border-b md:border-b-0 md:border-r border-white/10 p-4 flex md:flex-col gap-1 overflow-x-auto">
              {sidebar.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm whitespace-nowrap transition-colors ${
                    activeTab === item.id ? 'bg-[#00ff88]/15 text-[#00ff88]' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <span>{item.icon}</span> {item.label}
                </button>
              ))}
            </aside>
            <main className="flex-1 p-6 overflow-y-auto">
              {activeTab === 'bot' && (
                <div>
                  <h4 className="font-display text-lg font-semibold">Mi bot</h4>
                  <p className="mt-2 text-gray-400 text-sm">Estado: <span className="text-[#00ff88]">Activo 24/7</span></p>
                  <div className="mt-4 glass rounded-xl p-4 text-sm text-gray-400">Últimas 24h: 127 conversaciones · 94% resueltas sin humano</div>
                </div>
              )}
              {activeTab === 'metrics' && (
                <div>
                  <h4 className="font-display text-lg font-semibold">Métricas</h4>
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    {['Conversaciones', 'Leads', 'Citas', 'Ahorro hrs'].map((l, i) => (
                      <div key={l} className="glass rounded-xl p-4">
                        <p className="text-2xl font-bold text-[#00ff88]">{[127, 34, 18, 12][i]}</p>
                        <p className="text-xs text-gray-500">{l}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {activeTab === 'support' && (
                <div>
                  <h4 className="font-display text-lg font-semibold">Soporte</h4>
                  <p className="mt-2 text-gray-400 text-sm">Respuesta prioritaria en menos de 2 horas.</p>
                  <button type="button" className="mt-4 px-4 py-2 rounded-full border border-[#00ff88]/40 text-[#00ff88] text-sm">Abrir ticket</button>
                </div>
              )}
              {activeTab === 'plan' && (
                <div>
                  <h4 className="font-display text-lg font-semibold">Mi plan</h4>
                  <p className="mt-2 text-gray-400 text-sm">Plan actual: <span className="text-white font-medium">Profesional</span></p>
                  <a href="#planes" onClick={onClose} className="inline-block mt-4 text-[#0066ff] text-sm hover:underline">Ver otros planes</a>
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── SECCIÓN 10: Footer ────────────────────────────────────────────────────
function Footer() {
  const links = [
    { href: '#inicio', label: 'Inicio' },
    { href: '#como-funciona', label: 'Cómo funciona' },
    { href: '#planes', label: 'Planes' },
    { href: '#casos', label: 'Casos' },
    { href: '#nosotros', label: 'Nosotros' },
    { href: '#chatbot', label: 'Chatbot' },
  ];

  return (
    <footer className="pt-16 pb-8 px-4 sm:px-6 border-t border-white/5">
      <div className="max-w-7xl mx-auto">
        <div className="h-px mb-12 bg-gradient-to-r from-transparent via-[#00ff88] to-transparent opacity-50" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <p className="font-display text-xl font-bold gradient-text">{AGENCY_NAME}</p>
            <p className="mt-3 text-sm text-gray-500">Automatización inteligente para negocios que quieren crecer sin trabajar más horas.</p>
          </div>
          <div>
            <p className="font-semibold text-sm mb-3">Enlaces</p>
            <ul className="space-y-2">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-sm text-gray-500 hover:text-[#00ff88] transition-colors">{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-sm mb-3">Contacto</p>
            <p className="text-sm text-gray-500">hola@nexflow.ai</p>
            <p className="text-sm text-gray-500 mt-1">+52 55 1234 5678</p>
          </div>
          <div>
            <p className="font-semibold text-sm mb-3">Síguenos</p>
            <div className="flex gap-3">
              {['LinkedIn', 'X', 'Instagram'].map((s) => (
                <a key={s} href="#" className="text-sm text-gray-500 hover:text-[#00ff88] transition-colors">{s}</a>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-8 text-center text-sm text-gray-500 italic">Construido con IA. Pensado para humanos.</p>
        <p className="mt-4 text-center text-xs text-gray-600">
          © {new Date().getFullYear()} {AGENCY_NAME}.{' '}
          <a href="#" className="hover:text-[#00ff88] transition-colors">Política de privacidad</a>
        </p>
      </div>
    </footer>
  );
}

// ─── App principal ─────────────────────────────────────────────────────────
export default function App() {
  const [parallaxY, setParallaxY] = useState(0);
  const [portalOpen, setPortalOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setParallaxY(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToChat = () => {
    document.getElementById('chatbot')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.bg }}>
      <CustomCursor />
      <Navbar onPortalOpen={() => setPortalOpen(true)} onChatClick={scrollToChat} />
      <Hero parallaxY={parallaxY} />
      <ProblemSection />
      <AboutSection />
      <HowItWorks />
      <ChatbotSection />
      <PricingSection />
      <SuccessCases />
      <MetricsSection />
      <ClientPortal open={portalOpen} onClose={() => setPortalOpen(false)} />
      <Footer />
    </div>
  );
}
