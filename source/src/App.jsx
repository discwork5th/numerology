import { useEffect, useMemo, useRef, useState } from "react";
import { calcMillionaire, calcWealth, parseQuick, validate, keptMask } from "./calc.js";

// ─── Routing (hash: работает без настройки сервера, кнопка «назад» тоже) ──────

function useHashRoute() {
  const get = () => (window.location.hash.replace(/^#\/?/, "") || "home");
  const [route, setRoute] = useState(get);
  useEffect(() => {
    const on = () => { setRoute(get()); window.scrollTo({ top: 0 }); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const go = (r) => { window.location.hash = r === "home" ? "/" : `/${r}`; };
  return [route, go];
}

// ─── Background ──────────────────────────────────────────────────────────────

function Starfield() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, ctx = c.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stars = [], raf, w, h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w * h) / 7000);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 1.1 + 0.2, p: Math.random() * Math.PI * 2,
        s: 0.4 + Math.random() * 1.4, gold: Math.random() < 0.18,
      }));
    }
    function frame(t) {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t / 1000 * s.s + s.p));
        ctx.globalAlpha = a * (s.gold ? 0.9 : 0.6);
        ctx.fillStyle = s.gold ? "#e8c987" : "#d9d4ff";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(frame);
    }
    resize(); frame(0);
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} />;
}

// Метатронов куб / цветок жизни — фоновая сакральная геометрия
function SacredGeometry({ className }) {
  const R = 60, cx = 250, cy = 250;
  const hex = [...Array(6)].map((_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return [cx + R * 2 * Math.cos(a), cy + R * 2 * Math.sin(a)];
  });
  const inner = [...Array(6)].map((_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  });
  const nodes = [[cx, cy], ...inner, ...hex];
  return (
    <svg className={className} viewBox="0 0 500 500" fill="none" stroke="#d9b46a" strokeWidth="0.6">
      <circle cx={cx} cy={cy} r={R * 3.4} />
      <circle cx={cx} cy={cy} r={R * 3.55} strokeDasharray="2 6" />
      {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={R} />)}
      {nodes.map(([x1, y1], i) => nodes.slice(i + 1).map(([x2, y2], j) => (
        <line key={`${i}-${j}`} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="0.35" />
      )))}
    </svg>
  );
}

function FloatingDigits() {
  const items = useMemo(() => Array.from({ length: 14 }, (_, i) => ({
    d: "123456789"[i % 9], left: Math.random() * 100, top: 20 + Math.random() * 75,
    size: 14 + Math.random() * 30, dur: 14 + Math.random() * 16, delay: -Math.random() * 30,
    o: 0.06 + Math.random() * 0.12,
  })), []);
  return items.map((it, i) => (
    <span key={i} className="floating-digit" style={{
      left: `${it.left}%`, top: `${it.top}%`, fontSize: it.size,
      animationDuration: `${it.dur}s`, animationDelay: `${it.delay}s`, "--o": it.o,
    }}>{it.d}</span>
  ));
}

function Cosmos() {
  return (
    <div className="cosmos" aria-hidden="true">
      <Starfield />
      <SacredGeometry className="geometry" />
      <SacredGeometry className="geometry inner" />
      <FloatingDigits />
    </div>
  );
}

// ─── Small pieces ────────────────────────────────────────────────────────────

function SigilStar(props) {
  const pts = starPoints(50, 52, 40, 16);
  return (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2" {...props}>
      <circle cx="50" cy="52" r="46" opacity="0.5" />
      <circle cx="50" cy="52" r="42" strokeDasharray="1 3" opacity="0.6" />
      <polygon points={pts.map(p => p.join(",")).join(" ")} />
      <circle cx="50" cy="52" r="5" fill="currentColor" stroke="none" opacity="0.8" />
    </svg>
  );
}

function SigilGem(props) {
  return (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2" {...props}>
      <circle cx="50" cy="50" r="46" opacity="0.5" />
      <polygon points="50,10 84,30 84,70 50,90 16,70 16,30" />
      <polygon points="50,24 72,37 72,63 50,76 28,63 28,37" opacity="0.7" />
      <path d="M50 10 L50 90 M16 30 L84 70 M84 30 L16 70" opacity="0.35" />
      <circle cx="50" cy="50" r="4" fill="currentColor" stroke="none" />
    </svg>
  );
}

function starPoints(cx, cy, R, r) {
  return [...Array(10)].map((_, i) => {
    const a = -Math.PI / 2 + (Math.PI / 5) * i;
    const rad = i % 2 === 0 ? R : r;
    return [+(cx + rad * Math.cos(a)).toFixed(2), +(cy + rad * Math.sin(a)).toFixed(2)];
  });
}

// Цифры «перебираются» и останавливаются на итоговом значении
function Scramble({ value, delay = 0, duration = 900 }) {
  const str = String(value);
  const [shown, setShown] = useState(str.replace(/\d/g, "·"));
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !/\d/.test(str)) { setShown(str); return; }
    let raf, start;
    const t0 = setTimeout(() => {
      const tick = (t) => {
        start ??= t;
        const k = Math.min((t - start) / duration, 1);
        const settled = Math.floor(k * str.length);
        setShown(str.split("").map((ch, i) =>
          i < settled || !/\d/.test(ch) ? ch : String(1 + Math.floor(Math.random() * 9))).join(""));
        if (k < 1) raf = requestAnimationFrame(tick); else setShown(str);
      };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => { clearTimeout(t0); cancelAnimationFrame(raf); };
  }, [str, delay, duration]);
  return <>{shown}</>;
}

function Back({ onClick }) {
  return <button className="back" onClick={onClick}><span>←</span> Все методы</button>;
}

function Field({ label, hint, ...rest }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input className="input" {...rest} />
      {hint && <small>{hint}</small>}
    </div>
  );
}

function Collapse({ open, children }) {
  return <div className={`collapse ${open ? "open" : ""}`}><div>{children}</div></div>;
}

// ─── Form (общая для всех методов) ───────────────────────────────────────────

const EMPTY = { surname: "", name: "", patronymic: "", day: "", month: "", year: "" };

function DataForm({ onSubmit, cta, example }) {
  const [form, setForm] = useState(EMPTY);
  const [quick, setQuick] = useState("");
  const [error, setError] = useState(null);
  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setError(null); };

  function applyQuick() {
    const r = parseQuick(quick);
    if (r.error) { setError(r.error); return; }
    setForm(r.form); setQuick(""); setError(null);
  }
  function submit() {
    const err = validate(form);
    if (err) { setError(err); return; }
    setError(null);
    onSubmit(form);
  }

  return (
    <div className="rise" style={{ "--i": 2 }}>
      <div className="panel">
        <span className="label">Быстрый ввод одной строкой</span>
        <div className="quick">
          <input className="input" value={quick} placeholder={example}
            onChange={(e) => { setQuick(e.target.value); setError(null); }}
            onKeyDown={(e) => e.key === "Enter" && applyQuick()} />
          <button className="btn-ghost" onClick={applyQuick}>Заполнить</button>
        </div>
        <div className="divider" style={{ margin: "22px 0 18px" }}>или вручную</div>
        <div className="grid3 names">
          <Field label="Фамилия *" value={form.surname} onChange={set("surname")} placeholder="Иванова" hint="Девичья — для женщин" />
          <Field label="Имя *" value={form.name} onChange={set("name")} placeholder="Анна" />
          <Field label="Отчество" value={form.patronymic} onChange={set("patronymic")} placeholder="Ивановна" hint="Если есть" />
        </div>
        <div className="grid3">
          <Field label="День *" type="number" inputMode="numeric" min={1} max={31} value={form.day} onChange={set("day")} placeholder="03" />
          <Field label="Месяц *" type="number" inputMode="numeric" min={1} max={12} value={form.month} onChange={set("month")} placeholder="11" />
          <Field label="Год *" type="number" inputMode="numeric" min={1900} max={new Date().getFullYear()} value={form.year} onChange={set("year")} placeholder="1987"
            onKeyDown={(e) => e.key === "Enter" && submit()} />
        </div>
      </div>
      <button className="btn-main" onClick={submit}>{cta}</button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}

function useResultScroll(result) {
  const ref = useRef(null);
  useEffect(() => {
    if (result && ref.current) setTimeout(() => ref.current.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }, [result]);
  return ref;
}

// ─── HOME ────────────────────────────────────────────────────────────────────

const METHODS = [
  { id: "millionaire", numeral: "I", title: "Код Миллионера", Sigil: SigilStar, theme: "",
    desc: "Код активации для нового уровня дохода. Считается по ФИО и дате рождения и раскладывается по пятиконечной звезде." },
  { id: "wealth", numeral: "II", title: "Код Богатства", Sigil: SigilGem, theme: "theme-wealth",
    desc: "Личный код финансовой стабильности. Парные цифры даты и ФИО вычёркиваются — остаётся ваша комбинация." },
];

function Home({ go }) {
  return (
    <div className="page wide page-enter">
      <header className="hero">
        <div className="eyebrow rise" style={{ "--i": 0 }}>Нумерология богатства</div>
        <h1 className="display rise" style={{ "--i": 1 }}>Ваш денежный<br /><em>код судьбы</em></h1>
        <p className="lede rise" style={{ "--i": 2 }}>Выберите метод — расчёт по имени и дате рождения займёт пару секунд.</p>
      </header>
      <div className="methods">
        {METHODS.map((m, i) => (
          <div key={m.id} role="button" tabIndex={0}
            className={`method rise ${m.theme}`} style={{ "--i": 3 + i }}
            onClick={() => go(m.id)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && go(m.id)}
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
              e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
            }}>
            <span className="numeral">{m.numeral}</span>
            <m.Sigil className="sigil" />
            <h3>{m.title}</h3>
            <p>{m.desc}</p>
            <div className="go">Рассчитать <span>→</span></div>
          </div>
        ))}
      </div>
      <p className="soon rise" style={{ "--i": 6 }}>✦ Новые методы — скоро ✦</p>
    </div>
  );
}

// ─── MILLIONAIRE ─────────────────────────────────────────────────────────────

function ActivationStar({ r }) {
  const cx = 150, cy = 156, R = 108;
  const pts = starPoints(cx, cy, R, 42);
  const outer = pts.filter((_, i) => i % 2 === 0);
  // Порядок вершин: верх, правая, нижняя правая, нижняя левая, левая
  const labels = [
    { v: r.activationCode, t: "Активация" },
    { v: r.heartCode, t: "Сердце" },
    { v: r.rightRootCode, t: "Прав. корень" },
    { v: r.leftRootCode, t: "Лев. корень" },
    { v: r.soulCode, t: "Душа" },
  ];
  const pentagram = [0, 2, 4, 1, 3, 0].map(i => outer[i].join(",")).join(" ");
  return (
    <div className="star-wrap">
      <svg viewBox="-10 -10 320 330">
        <defs>
          <radialGradient id="core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
          <filter id="glow"><feGaussianBlur stdDeviation="2.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <circle className="draw" pathLength="1" style={{ "--len": 1, "--d": "0s" }} cx={cx} cy={cy} r={R + 14} fill="none" stroke="var(--line-strong)" strokeWidth="1" />
        <circle cx={cx} cy={cy} r={R + 20} fill="none" stroke="var(--line)" strokeWidth="1" strokeDasharray="1 5" className="pop" style={{ "--d": "0.6s" }} />
        <polyline className="draw" pathLength="1" style={{ "--len": 1, "--d": "0.3s" }} points={pentagram} fill="none" stroke="var(--accent)" strokeOpacity="0.35" strokeWidth="1" />
        <polygon className="draw" pathLength="1" style={{ "--len": 1, "--d": "0.5s" }} points={pts.map(p => p.join(",")).join(" ")} fill="none" stroke="var(--accent)" strokeWidth="2" filter="url(#glow)" />
        <circle className="pulse" cx={cx} cy={cy} r="44" fill="url(#core)" />
        <circle className="pop" style={{ "--d": "1.4s" }} cx={cx} cy={cy} r="4" fill="var(--accent-hi)" />
        {outer.map(([x, y], i) => {
          const dx = x - cx, dy = y - cy, L = Math.hypot(dx, dy);
          const lx = cx + (dx / L) * (R + 2), ly = cy + (dy / L) * (R + 2);
          const d = `${1.6 + i * 0.12}s`;
          return (
            <g key={i}>
              <circle className="pop" style={{ "--d": d }} cx={lx} cy={ly} r="17" fill="#0d0b17" stroke="var(--line-strong)" />
              <text className="pop" style={{ "--d": d }} x={lx} y={ly + 6.5} textAnchor="middle" fill="var(--ink)" fontFamily="var(--serif)" fontSize="19">{labels[i].v}</text>
              <text className="pop" style={{ "--d": d }} x={lx} y={ly + (dy < 0 ? -24 : 32)} textAnchor="middle" fill="var(--muted)" fontFamily="var(--sans)" fontSize="8.5" letterSpacing="1.2">{labels[i].t.toUpperCase()}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function CodeTile({ k, v, s, i = 0, main }) {
  return (
    <div className={`code rise ${main ? "main" : ""}`} style={{ "--i": i }}>
      {main ? <>
        <div className="v"><Scramble value={v} delay={i * 60} /></div>
        <div><div className="k">{k}</div>{s && <div className="s">{s}</div>}</div>
      </> : <>
        <div className="k">{k}</div>
        <div className="v"><Scramble value={v} delay={i * 60} /></div>
        {s && <div className="s">{s}</div>}
      </>}
    </div>
  );
}

function Millionaire({ go }) {
  const [result, setResult] = useState(null);
  const [hasPatronymic, setHasPatronymic] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [runId, setRunId] = useState(0);
  const ref = useResultScroll(runId);

  function onSubmit(form) {
    setResult(calcMillionaire(form)); setHasPatronymic(!!form.patronymic); setRunId(x => x + 1);
  }
  const r = result;
  const tiles = r ? [
    ["Код фамилии", r.s.finalCode, r.s.details],
    ["Код имени", r.n.finalCode, r.n.details],
    hasPatronymic ? ["Код отчества", r.p.finalCode, r.p.details] : null,
    ["Код судьбы", r.destinyCode, `${r.s.finalCode} + ${r.n.finalCode} + ${r.p.finalCode}`],
    ["Код дня", r.dayCode], ["Код месяца", r.monthCode], ["Код года", r.yearCode],
    ["Жизненный путь", r.lifePathCode, `${r.dayCode} + ${r.monthCode} + ${r.yearCode}`],
    ["Левый корень", r.leftRootCode, "имя + отчество"],
    ["Правый корень", r.rightRootCode, "фамилия + судьба"],
    ["Код сердца", r.heartCode, "день + месяц"],
    ["Код души", r.soulCode, "год + жизн. путь"],
  ].filter(Boolean) : [];

  return (
    <div className="page page-enter">
      <Back onClick={() => go("home")} />
      <div className="calc-head rise" style={{ "--i": 0 }}>
        <SigilStar className="sigil" />
        <div>
          <div className="eyebrow">Метод I</div>
          <h1 className="h1">Код Миллионера</h1>
          <p className="sub">Нумерологический код активации дохода</p>
        </div>
      </div>

      <DataForm onSubmit={onSubmit} cta="Рассчитать код ✦" example="Иванова Анна Ивановна 03.11.1987" />

      {r && (
        <div key={runId} ref={ref} className="results">
          <div className="panel rise" style={{ "--i": 0 }}>
            <div className="panel-head"><h2 className="h2">Звезда активации</h2></div>
            <ActivationStar r={r} />
            <div className="note">
              <strong>Как сделать амулет.</strong> Возьмите купюру 100 ₽ — сторону с Большим театром. Нарисуйте звезду и впишите цифры по углам, как на схеме: сверху — код активации, слева — души, справа — сердца, внизу — левого и правого корня. Цвет пасты не важен. Положите купюру туда, где лежат или хранятся деньги — это ваш денежный талисман.
            </div>
          </div>

          <div className="panel rise" style={{ "--i": 1 }}>
            <div className="panel-head">
              <h2 className="h2">Все коды</h2>
              <button className="link" onClick={() => setShowSteps(!showSteps)}>{showSteps ? "Скрыть расчёты" : "Показать расчёты"}</button>
            </div>
            <div className="codes">
              {tiles.map(([k, v, s], i) => <CodeTile key={k} k={k} v={v} s={showSteps ? s : null} i={i + 2} />)}
              <CodeTile main k="Код активации — главный" v={r.activationCode} i={tiles.length + 2}
                s={showSteps ? `(${r.n.finalCode} + ${r.dayCode}) × ${r.s.finalCode} = ${r.step1} × ${r.s.finalCode} = ${r.step2}` : null} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── WEALTH ──────────────────────────────────────────────────────────────────

// Помечает, какие цифры остаются после вычёркивания (та же логика, что removePairs)
function Struck({ str }) {
  if (!str) return <span className="digits"><span className="x">—</span></span>;
  const digits = str.split("");
  const mask = keptMask(digits);
  return (
    <span className="digits">
      {digits.map((d, i) => <span key={i} className={mask[i] ? "keep" : "x"}>{d}</span>)}
    </span>
  );
}

// ─── Угловое написание цифр (таблица из брошюры) ─────────────────────────────
// Каждая цифра — ломаная в клетке 40×60: число углов = значению цифры.
const ANGULAR = {
  "1": [[[10, 18], [28, 2], [28, 58]]],
  "2": [[[4, 2], [36, 2], [4, 58], [36, 58]]],
  "3": [[[4, 2], [36, 2], [10, 30], [36, 58], [4, 58]]],
  "4": [[[30, 58], [30, 2], [4, 40], [30, 40]]],
  "5": [[[34, 2], [8, 2], [8, 30], [34, 30], [34, 58], [8, 58], [8, 46]]],
  "6": [[[30, 2], [8, 2], [8, 58], [34, 58], [34, 30], [8, 30]]],
  "7": [[[4, 2], [34, 2], [12, 58]], [[2, 58], [24, 58]], [[14, 24], [38, 24]]],
  "8": [[[4, 2], [36, 2], [4, 58], [36, 58], [4, 2]]],
  "9": [[[34, 31], [6, 31], [6, 2], [34, 2], [34, 58], [6, 58], [6, 42], [21, 42], [21, 51]]],
  "+": [[[20, 16], [20, 44]], [[6, 30], [34, 30]]],
};

function AngularCode({ code, size = 64, delay = 0 }) {
  const chars = String(code).split("");
  const w = 40, gap = 18, h = 60, pad = 6;
  const width = chars.length * w + (chars.length - 1) * gap + pad * 2;
  return (
    <svg className="angular" viewBox={`0 0 ${width} ${h + pad * 2}`} style={{ height: size }} aria-label={String(code)}>
      {chars.map((ch, i) => {
        const x = pad + i * (w + gap);
        const d = `${delay + i * 0.35}s`;
        if (ch === "0") return <circle key={i} className="draw" pathLength="1" style={{ "--len": 1, "--d": d }} cx={x + 20} cy={pad + 30} r="22" />;
        return (ANGULAR[ch] || []).map((pts, j) => (
          <polyline key={`${i}-${j}`} className="draw" pathLength="1" style={{ "--len": 1, "--d": d }}
            points={pts.map(([px, py]) => `${x + px},${pad + py}`).join(" ")} />
        ));
      })}
    </svg>
  );
}

function AngularTable() {
  return (
    <div className="angular-table">
      {"123456789".split("").map((d) => (
        <div key={d} className="cell">
          <AngularCode code={d} size={46} />
          <span>{d}</span>
        </div>
      ))}
    </div>
  );
}

function Orb({ value }) {
  return (
    <div className="orb">
      <svg viewBox="0 0 220 220" fill="none">
        <circle cx="110" cy="110" r="100" stroke="var(--line)" />
        <g className="ring"><circle cx="110" cy="110" r="92" stroke="var(--accent)" strokeOpacity="0.5" strokeDasharray="2 10" /></g>
        <g className="ring r2">
          <polygon points="110,22 186,154 34,154" stroke="var(--accent)" strokeOpacity="0.25" />
          <polygon points="110,198 34,66 186,66" stroke="var(--accent)" strokeOpacity="0.25" />
        </g>
        <circle className="pulse" cx="110" cy="110" r="62" fill="var(--accent-soft)" />
        <circle className="draw" pathLength="1" style={{ "--len": 1 }} cx="110" cy="110" r="74" stroke="var(--accent)" strokeWidth="1.5" />
      </svg>
      <div className={`val ${String(value).length > 4 ? "long" : ""}`}><Scramble value={value} delay={300} duration={1400} /></div>
    </div>
  );
}

function Wealth({ go }) {
  const [result, setResult] = useState(null);
  const [showSteps, setShowSteps] = useState(true);
  const [runId, setRunId] = useState(0);
  const ref = useResultScroll(runId);

  function onSubmit(form) { setResult(calcWealth(form)); setRunId(x => x + 1); }
  const r = result;
  const steps = r ? [
    ["Дата рождения без нулей", r.dateStr, r.dateCode],
    ["Фамилия → цифры", r.surnameDigits, r.surnameCode],
    ["Имя → цифры", r.nameDigits, r.nameCode],
    r.patronymicDigits ? ["Отчество → цифры", r.patronymicDigits, r.patronymicCode] : null,
    ["ФИО вместе", r.fioRaw, r.fioCode],
    ["Дата + ФИО", r.combined, r.combinedCode],
    ["+ константа 3697281", r.withConst, r.wealthCode],
  ].filter(Boolean) : [];

  return (
    <div className="page page-enter theme-wealth">
      <Back onClick={() => go("home")} />
      <div className="calc-head rise" style={{ "--i": 0 }}>
        <SigilGem className="sigil" />
        <div>
          <div className="eyebrow">Метод II</div>
          <h1 className="h1">Код Богатства</h1>
          <p className="sub">Личный код финансовой стабильности</p>
        </div>
      </div>

      <DataForm onSubmit={onSubmit} cta="Рассчитать код ✦" example="Иванов Иван Иванович 25.12.1982" />

      {r && (
        <div key={runId} ref={ref} className="results">
          <div className="panel orb-wrap rise" style={{ "--i": 0 }}>
            <div className="eyebrow">Ваш личный код</div>
            <Orb value={r.wealthCode} />
            <p className="sub" style={{ maxWidth: 360, margin: "0 auto" }}>
              {r.wealthCode === "∞"
                ? "Все парные цифры зачеркнулись — код богатства вам не нужен. Вы сами способны генерировать деньги."
                : "Произнесите каждую цифру кода вслух и напишите его на купюре или листочке в кошелёк."}
            </p>
          </div>

          <div className="panel rise" style={{ "--i": 1 }}>
            <div className="panel-head">
              <h2 className="h2">Шаги расчёта</h2>
              <button className="link" onClick={() => setShowSteps(!showSteps)}>{showSteps ? "Скрыть" : "Показать"}</button>
            </div>
            <Collapse open={showSteps}>
              <div className="steps">
                {steps.map(([t, before, after], i) => (
                  <div className="step rise" key={t} style={{ "--i": i + 2 }}>
                    <div className="t">{i + 1}. {t}</div>
                    <div className="row">
                      <Struck str={before} />
                      <span className="arrow">→</span>
                      <span className="out">{after || "∞"}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Collapse>
          </div>

          {r.wealthCode !== "∞" && (
            <div className="panel rise" style={{ "--i": 2 }}>
              <div className="panel-head"><h2 className="h2">Код для амулета</h2></div>
              <p className="sub" style={{ marginBottom: 18 }}>
                Код пишется <strong className="ink">угловым написанием</strong>: у каждой цифры столько углов, сколько её значение. Рядом — формула <strong className="ink">7+1</strong>.
              </p>
              <div className="amulet">
                <div className="amulet-row">
                  <AngularCode code={r.wealthCode} size={92} delay={0.2} />
                </div>
                <div className="amulet-row small">
                  <AngularCode code="7+1" size={54} delay={0.4 + String(r.wealthCode).length * 0.35} />
                </div>
              </div>
              <details className="table-toggle">
                <summary>Таблица углового написания цифр</summary>
                <AngularTable />
              </details>
            </div>
          )}

          <div className="panel rise" style={{ "--i": 3 }}>
            <div className="panel-head"><h2 className="h2">Как активировать код</h2></div>
            <ol className="ritual">
              <li>Проговорите код вслух — отдельно каждую цифру: у каждой своя энергия и вибрация</li>
              <li><span>Напишите код на купюре 1000 ₽, номер которой <strong>начинается и заканчивается на 8</strong> (не из России — ходовая купюра вашей страны). Под серией купюры нарисуйте <strong>7+1</strong> — универсальную формулу богатства</span></li>
              <li>Сложите купюру треугольником — самой устойчивой фигурой — и положите в кошелёк или копилку, где лежат «живые» деньги</li>
              <li><span>Нет такой купюры — напишите код <strong>зелёной пастой</strong> на листочке и положите в кошелёк или картхолдер</span></li>
              <li>Потрите амулет в ладонях, закройте глаза и представьте, как из него льётся золотой свет (1–2 минуты). Лучше, чтобы рядом никого не было</li>
            </ol>
            <div className="note">
              Коду нужно дать время прижиться. Результат может прийти не только деньгами, но и подарками, повышением, удачным знакомством — богатство здесь в широком смысле.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ROOT ────────────────────────────────────────────────────────────────────

export default function App() {
  const [route, go] = useHashRoute();
  const page =
    route === "millionaire" ? <Millionaire go={go} /> :
    route === "wealth" ? <Wealth go={go} /> :
    <Home go={go} />;
  return (
    <>
      <Cosmos />
      <main className="shell" key={route}>{page}</main>
      <footer className="foot">✦ 1 · 2 · 3 · 4 · 5 · 6 · 7 · 8 · 9 ✦</footer>
    </>
  );
}
