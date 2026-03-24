import { useState, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { ArrowLeft, Plus, Check, Trash2, Search, ChevronRight, X } from "lucide-react";

const C = {
  bg: "#0A0A12", surface: "#111120", card: "#181826", border: "#22223A",
  accent: "#FF4D1C", accentDim: "rgba(255,77,28,0.13)", teal: "#00D4AA",
  tealDim: "rgba(0,212,170,0.13)", text: "#FFFFFF", muted: "#55557A", soft: "#8888AA",
  purple: "#A78BFA", yellow: "#FCD34D", pink: "#F472B6", blue: "#60A5FA",
};

const globalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;font-family:'DM Sans',sans-serif;}
  ::-webkit-scrollbar{width:0;height:0;}
  input{outline:none;border:none;background:none;color:inherit;}
  input[type=number]{-moz-appearance:textfield;}
  input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;}
  button{border:none;cursor:pointer;background:none;font-family:'DM Sans',sans-serif;}
  .tap:active{opacity:0.65;transform:scale(0.97);transition:all 0.08s;}
`;

const genId = () => Math.random().toString(36).substr(2, 8);
const fmtDate = d => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const fmtDur = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

const EXDB = [
  { id: "bp", name: "Bench Press", muscle: "Chest", eq: "Barbell", inst: ["Lie flat, grip slightly wider than shoulder width", "Lower bar to mid-chest with control, elbows ~75°", "Press explosively to full lockout"] },
  { id: "incbp", name: "Incline Press", muscle: "Chest", eq: "Barbell", inst: ["Set bench 30-45°", "Lower bar to upper chest", "Press up and slightly back"] },
  { id: "fly", name: "Cable Fly", muscle: "Chest", eq: "Cable", inst: ["Arms slightly bent throughout", "Bring hands together in a wide arc", "Squeeze chest hard at peak contraction"] },
  { id: "dip", name: "Weighted Dip", muscle: "Chest", eq: "Bodyweight", inst: ["Slight forward lean for chest emphasis", "Lower until upper arms hit parallel", "Press back to full lockout"] },
  { id: "sq", name: "Back Squat", muscle: "Legs", eq: "Barbell", inst: ["Bar on upper traps, feet shoulder width", "Break at hips and knees simultaneously", "Descend to parallel or below, drive through heels"] },
  { id: "rdl", name: "Romanian DL", muscle: "Legs", eq: "Barbell", inst: ["Push hips back, soft knee bend", "Feel deep hamstring stretch at bottom", "Drive hips forward powerfully to return"] },
  { id: "legpress", name: "Leg Press", muscle: "Legs", eq: "Machine", inst: ["Feet shoulder width on platform", "Lower to 90° at the knee", "Press through heels evenly, no full lockout"] },
  { id: "calf", name: "Calf Raise", muscle: "Legs", eq: "Machine", inst: ["Full range of motion — stretch at bottom", "Pause at top squeeze", "Rise as high as possible each rep"] },
  { id: "dl", name: "Deadlift", muscle: "Back", eq: "Barbell", inst: ["Hip width stance, bar over mid-foot", "Hinge at hips, neutral spine throughout", "Drive floor away, bar stays close to body"] },
  { id: "row", name: "Barbell Row", muscle: "Back", eq: "Barbell", inst: ["Hinge to ~45°, overhand grip", "Pull bar to lower chest / upper abdomen", "Squeeze shoulder blades hard at top"] },
  { id: "lpdown", name: "Lat Pulldown", muscle: "Back", eq: "Cable", inst: ["Wide overhand grip", "Pull elbows down and back to sides", "Bring bar to upper chest level"] },
  { id: "pullup", name: "Pull-Up", muscle: "Back", eq: "Bodyweight", inst: ["Overhand grip, slightly wider than shoulders", "Pull chin over bar, full scapular engagement", "Full dead-hang extension at bottom"] },
  { id: "ohp", name: "Overhead Press", muscle: "Shoulders", eq: "Barbell", inst: ["Bar at shoulder height, grip shoulder width", "Brace core hard, press bar straight overhead", "Lock out fully, bar slightly behind ears"] },
  { id: "ltr", name: "Lateral Raise", muscle: "Shoulders", eq: "Dumbbell", inst: ["Slight forward lean at hips", "Raise arms to shoulder height, lead with elbows", "Lower with control — no swinging"] },
  { id: "curl", name: "Barbell Curl", muscle: "Arms", eq: "Barbell", inst: ["Supinated grip, elbows pinned to sides", "Curl to shoulder height", "Control the negative, full extension"] },
  { id: "tricpd", name: "Tricep Pushdown", muscle: "Arms", eq: "Cable", inst: ["Cable set high, elbows pinned to sides", "Extend fully, squeeze triceps hard at bottom", "No flaring elbows on the way up"] },
];

const MUSCLES = ["All", "Chest", "Back", "Legs", "Shoulders", "Arms"];

// RPE <-> RIR conversion helper
const rpeToRir = rpe => {
  const v = parseFloat(rpe);
  if (isNaN(v)) return "";
  return Math.max(0, 10 - v).toString();
};
const rirToRpe = rir => {
  const v = parseFloat(rir);
  if (isNaN(v)) return "";
  return Math.max(0, 10 - v).toString();
};

const sampleHistory = [
  { id: "h1", name: "Push Day A", date: new Date(Date.now() - 2 * 864e5), duration: 62, volume: 12450 },
  { id: "h2", name: "Pull Day A", date: new Date(Date.now() - 4 * 864e5), duration: 55, volume: 10200 },
  { id: "h3", name: "Leg Day A", date: new Date(Date.now() - 6 * 864e5), duration: 70, volume: 18600 },
  { id: "h4", name: "Push Day A", date: new Date(Date.now() - 9 * 864e5), duration: 58, volume: 11800 },
  { id: "h5", name: "Pull Day A", date: new Date(Date.now() - 11 * 864e5), duration: 52, volume: 9900 },
  { id: "h6", name: "Leg Day A", date: new Date(Date.now() - 14 * 864e5), duration: 68, volume: 17200 },
];

const samplePrograms = [
  {
    id: "ppl", name: "PPL — 6 Day", desc: "Push Pull Legs hypertrophy split",
    days: [
      { id: "d1", name: "Push Day A", exercises: [{ exId: "bp", sets: 4, reps: "6-8", rpe: 8, rir: 2 }, { exId: "incbp", sets: 3, reps: "8-12", rpe: 8, rir: 2 }, { exId: "fly", sets: 3, reps: "12-15", rpe: 9, rir: 1 }, { exId: "ohp", sets: 3, reps: "8-10", rpe: 8, rir: 2 }, { exId: "ltr", sets: 3, reps: "12-15", rpe: 9, rir: 1 }, { exId: "tricpd", sets: 3, reps: "10-15", rpe: 9, rir: 1 }] },
      { id: "d2", name: "Pull Day A", exercises: [{ exId: "dl", sets: 3, reps: "4-6", rpe: 8, rir: 2 }, { exId: "lpdown", sets: 3, reps: "8-12", rpe: 8, rir: 2 }, { exId: "row", sets: 4, reps: "8-10", rpe: 8, rir: 2 }, { exId: "curl", sets: 3, reps: "10-15", rpe: 9, rir: 1 }] },
      { id: "d3", name: "Leg Day A", exercises: [{ exId: "sq", sets: 4, reps: "5-8", rpe: 8, rir: 2 }, { exId: "legpress", sets: 3, reps: "10-15", rpe: 9, rir: 1 }, { exId: "rdl", sets: 3, reps: "8-12", rpe: 8, rir: 2 }, { exId: "calf", sets: 4, reps: "15-20", rpe: 9, rir: 1 }] },
    ]
  },
  {
    id: "ul", name: "Upper / Lower — 4 Day", desc: "Classic strength & size split",
    days: [
      { id: "d4", name: "Upper A", exercises: [{ exId: "bp", sets: 4, reps: "4-6", rpe: 8, rir: 2 }, { exId: "row", sets: 4, reps: "4-6", rpe: 8, rir: 2 }, { exId: "ohp", sets: 3, reps: "6-10", rpe: 8, rir: 2 }, { exId: "lpdown", sets: 3, reps: "8-12", rpe: 8, rir: 2 }] },
      { id: "d5", name: "Lower A", exercises: [{ exId: "sq", sets: 4, reps: "4-6", rpe: 8, rir: 2 }, { exId: "rdl", sets: 3, reps: "6-10", rpe: 8, rir: 2 }, { exId: "legpress", sets: 3, reps: "10-15", rpe: 9, rir: 1 }, { exId: "calf", sets: 4, reps: "15-20", rpe: 9, rir: 1 }] },
    ]
  },
];

const sampleMeasurements = [
  { id: "m1", date: new Date(Date.now() - 30 * 864e5), weight: 78.5, chest: 100, waist: 84, hips: 96, bicep: 36, thigh: 58 },
  { id: "m2", date: new Date(Date.now() - 23 * 864e5), weight: 78.0, chest: 100.5, waist: 83.5, hips: 96, bicep: 36.5, thigh: 58.5 },
  { id: "m3", date: new Date(Date.now() - 16 * 864e5), weight: 77.8, chest: 101, waist: 83, hips: 95.5, bicep: 37, thigh: 59 },
  { id: "m4", date: new Date(Date.now() - 9 * 864e5), weight: 77.5, chest: 101.5, waist: 82, hips: 95, bicep: 37.5, thigh: 59.5 },
  { id: "m5", date: new Date(Date.now() - 2 * 864e5), weight: 77.2, chest: 102, waist: 81.5, hips: 95, bicep: 38, thigh: 60 },
];

// ─── RPE / RIR Info Tooltip ───────────────────────────────────────────────────
function RpeRirGuide({ onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,10,18,0.92)", zIndex: 300, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div style={{ background: C.surface, borderRadius: "22px 22px 0 0", padding: "24px 20px 40px", width: "100%", maxWidth: 430, border: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ fontFamily: "Bebas Neue", fontSize: 26, color: C.text, letterSpacing: 1 }}>RPE & RIR GUIDE</h3>
          <button className="tap" onClick={onClose}><X size={20} color={C.muted} /></button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18 }}>
          <div style={{ background: C.card, borderRadius: 14, padding: 14, border: `1px solid ${C.border}` }}>
            <p style={{ fontSize: 10, fontWeight: 700, color: C.accent, letterSpacing: 2, marginBottom: 8 }}>RPE SCALE</p>
            <p style={{ fontSize: 11, color: C.soft, lineHeight: 1.6 }}>
              Rate of Perceived Exertion<br />
              <span style={{ color: C.text }}>6</span> — Very Easy<br />
              <span style={{ color: C.text }}>7</span> — Moderate<br />
              <span style={{ color: C.text }}>8</span> — Hard (2 reps left)<br />
              <span style={{ color: C.text }}>9</span> — Very Hard (1 rep left)<br />
              <span style={{ color: C.text }}>10</span> — Max Effort
            </p>
          </div>
          <div style={{ background: C.card, borderRadius: 14, padding: 14, border: `1px solid ${C.border}` }}>
            <p style={{ fontSize: 10, fontWeight: 700, color: C.teal, letterSpacing: 2, marginBottom: 8 }}>RIR SCALE</p>
            <p style={{ fontSize: 11, color: C.soft, lineHeight: 1.6 }}>
              Reps In Reserve<br />
              <span style={{ color: C.text }}>4</span> — 4 reps left in tank<br />
              <span style={{ color: C.text }}>3</span> — 3 reps left<br />
              <span style={{ color: C.text }}>2</span> — 2 reps left<br />
              <span style={{ color: C.text }}>1</span> — 1 rep left<br />
              <span style={{ color: C.text }}>0</span> — Failure
            </p>
          </div>
        </div>

        <div style={{ background: C.card, borderRadius: 14, padding: 14, border: `1px solid ${C.border}`, marginBottom: 16 }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: C.purple, letterSpacing: 2, marginBottom: 10 }}>CONVERSION TABLE</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            {[{ rpe: 10, rir: 0 }, { rpe: 9.5, rir: 0.5 }, { rpe: 9, rir: 1 }, { rpe: 8.5, rir: 1.5 }, { rpe: 8, rir: 2 }, { rpe: 7, rir: 3 }].map(r => (
              <div key={r.rpe} style={{ display: "flex", justifyContent: "space-between", padding: "5px 10px", background: "rgba(255,255,255,0.03)", borderRadius: 8 }}>
                <span style={{ fontSize: 12, color: C.accent, fontWeight: 700 }}>RPE {r.rpe}</span>
                <span style={{ fontSize: 12, color: C.teal, fontWeight: 700 }}>RIR {r.rir}</span>
              </div>
            ))}
          </div>
        </div>

        <p style={{ fontSize: 11, color: C.muted, textAlign: "center" }}>RPE + RIR = 10 &nbsp;·&nbsp; Enter either, the other auto-fills</p>
      </div>
    </div>
  );
}

// ─── Rest Timer ───────────────────────────────────────────────────────────────
function RestTimerOverlay({ rt, setRt }) {
  useEffect(() => {
    const t = setInterval(() => {
      setRt(r => {
        if (!r || r.seconds <= 0) { clearInterval(t); return null; }
        return { ...r, seconds: r.seconds - 1 };
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const prog = rt.seconds / rt.totalSeconds;
  const R = 58, circ = 2 * Math.PI * R;

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,10,18,0.94)", zIndex: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28 }}>
      <p style={{ color: C.muted, fontSize: 11, letterSpacing: 3, textTransform: "uppercase" }}>Rest Timer</p>
      <svg width={150} height={150} viewBox="0 0 150 150">
        <circle cx={75} cy={75} r={R} fill="none" stroke={C.border} strokeWidth={7} />
        <circle cx={75} cy={75} r={R} fill="none" stroke={rt.seconds > 15 ? C.teal : C.accent} strokeWidth={7}
          strokeDasharray={circ} strokeDashoffset={circ * (1 - prog)} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.9s linear", transform: "rotate(-90deg)", transformOrigin: "50% 50%" }} />
        <text x={75} y={75} textAnchor="middle" dominantBaseline="middle" fill={C.text} fontSize={38} fontFamily="Bebas Neue">{fmtDur(rt.seconds)}</text>
      </svg>
      <div style={{ display: "flex", gap: 10 }}>
        {[-15, 15, 30, 60].map(s => (
          <button key={s} className="tap" onClick={() => setRt(r => r ? { ...r, seconds: Math.max(0, r.seconds + s), totalSeconds: s > 0 ? r.totalSeconds + s : r.totalSeconds } : null)}
            style={{ background: C.card, border: `1px solid ${C.border}`, color: s < 0 ? C.accent : C.soft, borderRadius: 10, padding: "7px 14px", fontSize: 13, fontWeight: 600 }}>
            {s > 0 ? "+" : ""}{s}s
          </button>
        ))}
      </div>
      <button className="tap" onClick={() => setRt(null)}
        style={{ background: C.teal, color: "#000", borderRadius: 14, padding: "13px 36px", fontSize: 16, fontWeight: 700, letterSpacing: 0.5 }}>
        Skip Rest
      </button>
    </div>
  );
}

// ─── Home Screen ──────────────────────────────────────────────────────────────
function HomeScreen({ history, setTab, workout, setWorkout }) {
  const totalVol = history.reduce((a, b) => a + b.volume, 0);
  const volData = [...history].reverse().slice(-6).map(h => ({ name: fmtDate(h.date), vol: +(h.volume / 1000).toFixed(1) }));

  return (
    <div style={{ padding: "24px 16px 0" }}>
      <div style={{ marginBottom: 22 }}>
        <p style={{ color: C.muted, fontSize: 13, marginBottom: 2 }}>Welcome back 💪</p>
        <h1 style={{ fontFamily: "Bebas Neue", fontSize: 40, color: C.text, letterSpacing: 1.5, lineHeight: 1 }}>YA FITNESS</h1>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
        {[{ l: "Workouts", v: history.length, e: "🏋️" }, { l: "Streak", v: "5d", e: "🔥" }, { l: "Vol (tonnes)", v: (totalVol / 1000).toFixed(1), e: "📈" }].map(x => (
          <div key={x.l} style={{ background: C.card, borderRadius: 16, padding: "14px 10px", border: `1px solid ${C.border}`, textAlign: "center" }}>
            <div style={{ fontSize: 20, marginBottom: 5 }}>{x.e}</div>
            <div style={{ fontFamily: "Bebas Neue", fontSize: 26, color: C.text, lineHeight: 1 }}>{x.v}</div>
            <div style={{ fontSize: 10, color: C.muted, marginTop: 3, fontWeight: 600, letterSpacing: 0.5 }}>{x.l}</div>
          </div>
        ))}
      </div>

      {!workout ? (
        <button className="tap" onClick={() => { setWorkout({ id: genId(), name: "New Workout", startTime: Date.now(), exercises: [] }); setTab("workout"); }}
          style={{ width: "100%", background: `linear-gradient(135deg, ${C.accent} 0%, #FF7A4D 100%)`, borderRadius: 18, padding: 20, marginBottom: 18, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: `0 8px 28px rgba(255,77,28,0.28)` }}>
          <span style={{ fontSize: 22 }}>⚡</span>
          <span style={{ fontFamily: "Bebas Neue", fontSize: 24, color: "#fff", letterSpacing: 1.5 }}>QUICK START WORKOUT</span>
        </button>
      ) : (
        <button className="tap" onClick={() => setTab("workout")}
          style={{ width: "100%", background: `linear-gradient(135deg, ${C.teal} 0%, #00A884 100%)`, borderRadius: 18, padding: 20, marginBottom: 18, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: `0 8px 28px rgba(0,212,170,0.28)` }}>
          <span style={{ fontSize: 22 }}>▶️</span>
          <span style={{ fontFamily: "Bebas Neue", fontSize: 24, color: "#fff", letterSpacing: 1.5 }}>RESUME WORKOUT</span>
        </button>
      )}

      <div style={{ background: C.card, borderRadius: 18, padding: 16, border: `1px solid ${C.border}`, marginBottom: 20 }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: C.soft, marginBottom: 12, letterSpacing: 1.5 }}>WEEKLY VOLUME (t)</p>
        <ResponsiveContainer width="100%" height={120}>
          <AreaChart data={volData} margin={{ top: 5, right: 5, bottom: 0, left: -28 }}>
            <defs>
              <linearGradient id="vg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={C.accent} stopOpacity={0.35} />
                <stop offset="95%" stopColor={C.accent} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="name" tick={{ fill: C.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: C.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, fontSize: 12, color: C.text }} cursor={false} />
            <Area type="monotone" dataKey="vol" stroke={C.accent} strokeWidth={2.5} fill="url(#vg)" dot={{ r: 3, fill: C.accent }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p style={{ fontSize: 11, fontWeight: 700, color: C.soft, marginBottom: 12, letterSpacing: 1.5 }}>RECENT WORKOUTS</p>
      {history.slice(0, 4).map(h => (
        <div key={h.id} style={{ background: C.card, borderRadius: 14, padding: "14px 16px", border: `1px solid ${C.border}`, marginBottom: 9, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ fontWeight: 600, color: C.text, fontSize: 15, marginBottom: 2 }}>{h.name}</p>
            <p style={{ fontSize: 12, color: C.muted }}>{fmtDate(h.date)} · {h.duration} min · {(h.volume / 1000).toFixed(1)}t</p>
          </div>
          <ChevronRight size={17} color={C.muted} />
        </div>
      ))}
      <div style={{ height: 16 }} />
    </div>
  );
}

// ─── Exercise Picker ──────────────────────────────────────────────────────────
function ExercisePicker({ onSelect, onBack }) {
  const [q, setQ] = useState("");
  const [muscle, setMuscle] = useState("All");
  const filtered = EXDB.filter(e => (muscle === "All" || e.muscle === muscle) && e.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div style={{ padding: "18px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
        <button className="tap" onClick={onBack}><ArrowLeft size={22} color={C.text} /></button>
        <h2 style={{ fontFamily: "Bebas Neue", fontSize: 28, color: C.text, letterSpacing: 1 }}>ADD EXERCISE</h2>
      </div>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <Search size={16} color={C.muted} />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search exercises..." style={{ color: C.text, fontSize: 15, width: "100%" }} />
      </div>
      <div style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 14, paddingBottom: 4 }}>
        {MUSCLES.map(m => (
          <button key={m} className="tap" onClick={() => setMuscle(m)}
            style={{ flexShrink: 0, background: muscle === m ? C.accent : C.card, color: muscle === m ? "#fff" : C.muted, borderRadius: 20, padding: "6px 14px", fontSize: 13, fontWeight: 600, border: `1px solid ${muscle === m ? C.accent : C.border}` }}>
            {m}
          </button>
        ))}
      </div>
      {filtered.map(ex => (
        <button key={ex.id} className="tap" onClick={() => onSelect(ex)}
          style={{ width: "100%", background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "13px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, textAlign: "left" }}>
          <div>
            <p style={{ fontWeight: 600, color: C.text, fontSize: 15, marginBottom: 2 }}>{ex.name}</p>
            <p style={{ fontSize: 12, color: C.muted }}>{ex.muscle} · {ex.eq}</p>
          </div>
          <Plus size={18} color={C.accent} />
        </button>
      ))}
    </div>
  );
}

// ─── Workout Screen (ENHANCED with RPE + RIR simultaneously) ─────────────────
function WorkoutScreen({ workout, setWorkout, history, setHistory, startRest, setTab }) {
  const [elapsed, setElapsed] = useState(0);
  const [showLib, setShowLib] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!workout) return;
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - workout.startTime) / 1000)), 1000);
    return () => clearInterval(t);
  }, [workout?.startTime]);

  if (!workout) return (
    <div style={{ padding: "24px 16px" }}>
      <h2 style={{ fontFamily: "Bebas Neue", fontSize: 36, color: C.text, letterSpacing: 1, marginBottom: 24 }}>START WORKOUT</h2>
      <button className="tap" onClick={() => setWorkout({ id: genId(), name: "New Workout", startTime: Date.now(), exercises: [] })}
        style={{ width: "100%", background: `linear-gradient(135deg,${C.accent},#FF7A4D)`, borderRadius: 18, padding: 22, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: `0 8px 28px rgba(255,77,28,0.28)`, marginBottom: 16 }}>
        <span style={{ fontFamily: "Bebas Neue", fontSize: 24, color: "#fff", letterSpacing: 1.5 }}>⚡ EMPTY WORKOUT</span>
      </button>
      <button className="tap" onClick={() => setTab("programs")}
        style={{ width: "100%", background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 18, display: "flex", alignItems: "center", justifyContent: "space-between", color: C.text, fontSize: 15, fontWeight: 600 }}>
        <span>Start from Program</span><ChevronRight size={18} color={C.muted} />
      </button>
    </div>
  );

  if (showLib) return <ExercisePicker onSelect={ex => {
    setWorkout(w => ({ ...w, exercises: [...w.exercises, { id: genId(), exId: ex.id, name: ex.name, muscle: ex.muscle, sets: [{ id: genId(), w: "", r: "", rpe: "", rir: "", done: false }], notes: "" }] }));
    setShowLib(false);
  }} onBack={() => setShowLib(false)} />;

  const addSet = i => setWorkout(w => {
    const ex = [...w.exercises];
    const prev = ex[i].sets.slice(-1)[0];
    ex[i] = { ...ex[i], sets: [...ex[i].sets, { id: genId(), w: prev?.w || "", r: prev?.r || "", rpe: prev?.rpe || "", rir: prev?.rir || "", done: false }] };
    return { ...w, exercises: ex };
  });

  // When RPE changes → auto-fill RIR
  const updRpe = (ei, si, val) => {
    setWorkout(w => ({
      ...w, exercises: w.exercises.map((ex, i) => i !== ei ? ex : {
        ...ex, sets: ex.sets.map((s, j) => j !== si ? s : { ...s, rpe: val, rir: rpeToRir(val) })
      })
    }));
  };

  // When RIR changes → auto-fill RPE
  const updRir = (ei, si, val) => {
    setWorkout(w => ({
      ...w, exercises: w.exercises.map((ex, i) => i !== ei ? ex : {
        ...ex, sets: ex.sets.map((s, j) => j !== si ? s : { ...s, rir: val, rpe: rirToRpe(val) })
      })
    }));
  };

  const updSet = (ei, si, f, v) => setWorkout(w => ({ ...w, exercises: w.exercises.map((ex, i) => i !== ei ? ex : { ...ex, sets: ex.sets.map((s, j) => j !== si ? s : { ...s, [f]: v }) }) }));
  const doneSet = (ei, si) => { updSet(ei, si, "done", true); startRest(90); };
  const delEx = i => setWorkout(w => ({ ...w, exercises: w.exercises.filter((_, j) => j !== i) }));
  const delSet = (ei, si) => setWorkout(w => ({ ...w, exercises: w.exercises.map((ex, i) => i !== ei ? ex : { ...ex, sets: ex.sets.filter((_, j) => j !== si) }) }));

  const totalVol = workout.exercises.reduce((a, ex) => a + ex.sets.filter(s => s.done).reduce((b, s) => b + (parseFloat(s.w) || 0) * (parseFloat(s.r) || 0), 0), 0);

  const finish = () => {
    setHistory(h => [{ ...workout, duration: Math.floor(elapsed / 60), volume: totalVol, date: new Date() }, ...h]);
    setWorkout(null); setTab("home");
  };

  return (
    <div style={{ paddingBottom: 80 }}>
      {showGuide && <RpeRirGuide onClose={() => setShowGuide(false)} />}

      {/* Sticky Header */}
      <div style={{ background: C.surface, padding: "20px 16px 14px", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <input value={workout.name} onChange={e => setWorkout(w => ({ ...w, name: e.target.value }))} style={{ fontFamily: "Bebas Neue", fontSize: 30, color: C.text, letterSpacing: 1, width: "60%", background: "none" }} />
          <button className="tap" onClick={finish} style={{ background: C.teal, color: "#000", borderRadius: 12, padding: "9px 18px", fontSize: 14, fontWeight: 700, letterSpacing: 0.5 }}>FINISH</button>
        </div>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <span style={{ fontSize: 12, color: C.muted }}>⏱ {fmtDur(elapsed)}</span>
          <span style={{ fontSize: 12, color: C.muted }}>📦 {(totalVol / 1000).toFixed(2)}t</span>
          {/* RPE + RIR badge */}
          <button className="tap" onClick={() => setShowGuide(true)}
            style={{ fontSize: 11, fontWeight: 700, borderRadius: 6, padding: "3px 9px", border: "none", background: "linear-gradient(90deg, rgba(255,77,28,0.18) 0%, rgba(0,212,170,0.18) 100%)", display: "flex", gap: 5, alignItems: "center" }}>
            <span style={{ color: C.accent }}>RPE</span>
            <span style={{ color: C.muted, fontSize: 9 }}>+</span>
            <span style={{ color: C.teal }}>RIR</span>
            <span style={{ color: C.muted, fontSize: 9, marginLeft: 2 }}>ℹ</span>
          </button>
        </div>
      </div>

      <div style={{ padding: "14px 14px 0" }}>
        {workout.exercises.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 20px", color: C.muted }}>
            <div style={{ fontSize: 52, marginBottom: 14 }}>🏋️</div>
            <p style={{ fontSize: 17, fontWeight: 600 }}>No exercises yet</p>
            <p style={{ fontSize: 13, marginTop: 5 }}>Tap below to add your first exercise</p>
          </div>
        )}

        {workout.exercises.map((ex, ei) => (
          <div key={ex.id} style={{ background: C.card, borderRadius: 18, padding: "15px 14px", marginBottom: 13, border: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div>
                <p style={{ fontWeight: 700, fontSize: 16, color: C.text, marginBottom: 2 }}>{ex.name}</p>
                <p style={{ fontSize: 11, color: C.muted, fontWeight: 600, letterSpacing: 0.5 }}>{ex.muscle.toUpperCase()}</p>
              </div>
              <button className="tap" onClick={() => delEx(ei)}><Trash2 size={16} color={C.muted} /></button>
            </div>

            {/* Column headers: # | KG | Reps | RPE | RIR | ✓ */}
            <div style={{ display: "grid", gridTemplateColumns: "22px 1fr 1fr 1fr 1fr 32px", gap: 5, marginBottom: 6, padding: "0 2px" }}>
              {["#", "KG", "Reps", "RPE", "RIR", "✓"].map((h, hi) => (
                <p key={h} style={{ fontSize: 10, textAlign: "center", fontWeight: 700, letterSpacing: 0.5,
                  color: hi === 3 ? C.accent : hi === 4 ? C.teal : C.muted }}>{h}</p>
              ))}
            </div>

            {ex.sets.map((set, si) => (
              <div key={set.id} style={{
                display: "grid", gridTemplateColumns: "22px 1fr 1fr 1fr 1fr 32px", gap: 5, marginBottom: 6, alignItems: "center",
                background: set.done ? "rgba(0,212,170,0.07)" : "rgba(255,255,255,0.025)", borderRadius: 10,
                padding: "7px 4px", border: `1px solid ${set.done ? "rgba(0,212,170,0.22)" : "transparent"}`
              }}>
                <p style={{ textAlign: "center", fontSize: 13, color: C.muted, fontWeight: 600 }}>{si + 1}</p>

                {/* Weight */}
                <input type="number" value={set.w} onChange={e => updSet(ei, si, "w", e.target.value)} placeholder="0"
                  style={{ textAlign: "center", fontSize: 15, fontWeight: 700, color: C.text, background: "rgba(255,255,255,0.07)", borderRadius: 7, padding: "7px 2px", width: "100%" }} />

                {/* Reps */}
                <input type="number" value={set.r} onChange={e => updSet(ei, si, "r", e.target.value)} placeholder="0"
                  style={{ textAlign: "center", fontSize: 15, fontWeight: 700, color: C.text, background: "rgba(255,255,255,0.07)", borderRadius: 7, padding: "7px 2px", width: "100%" }} />

                {/* RPE — auto fills RIR */}
                <input type="number" value={set.rpe} onChange={e => updRpe(ei, si, e.target.value)}
                  placeholder="8" min="1" max="10" step="0.5"
                  style={{ textAlign: "center", fontSize: 15, fontWeight: 700, color: C.accent, background: "rgba(255,77,28,0.1)", borderRadius: 7, padding: "7px 2px", width: "100%", border: set.rpe ? `1px solid rgba(255,77,28,0.3)` : "1px solid transparent" }} />

                {/* RIR — auto fills RPE */}
                <input type="number" value={set.rir} onChange={e => updRir(ei, si, e.target.value)}
                  placeholder="2" min="0" max="9" step="0.5"
                  style={{ textAlign: "center", fontSize: 15, fontWeight: 700, color: C.teal, background: "rgba(0,212,170,0.1)", borderRadius: 7, padding: "7px 2px", width: "100%", border: set.rir ? `1px solid rgba(0,212,170,0.3)` : "1px solid transparent" }} />

                {/* Done / Delete */}
                <button className="tap" onClick={() => set.done ? delSet(ei, si) : doneSet(ei, si)}
                  style={{ width: 30, height: 30, borderRadius: 9, background: set.done ? C.teal : C.border, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {set.done ? <Check size={15} color="#000" /> : <Check size={14} color={C.muted} />}
                </button>
              </div>
            ))}

            {/* RPE/RIR summary for completed sets */}
            {ex.sets.some(s => s.done && s.rpe) && (
              <div style={{ marginTop: 6, marginBottom: 6, padding: "8px 10px", background: "rgba(255,255,255,0.025)", borderRadius: 8, display: "flex", gap: 10, flexWrap: "wrap" }}>
                {ex.sets.filter(s => s.done).map((s, si) => (
                  <div key={si} style={{ display: "flex", gap: 5, alignItems: "center" }}>
                    <span style={{ fontSize: 10, color: C.muted }}>S{si + 1}</span>
                    {s.rpe && <span style={{ fontSize: 11, color: C.accent, fontWeight: 700, background: "rgba(255,77,28,0.1)", padding: "2px 6px", borderRadius: 5 }}>RPE {s.rpe}</span>}
                    {s.rir !== "" && <span style={{ fontSize: 11, color: C.teal, fontWeight: 700, background: "rgba(0,212,170,0.1)", padding: "2px 6px", borderRadius: 5 }}>RIR {s.rir}</span>}
                  </div>
                ))}
              </div>
            )}

            <button className="tap" onClick={() => addSet(ei)} style={{ width: "100%", background: "rgba(255,255,255,0.03)", border: `1px dashed ${C.border}`, borderRadius: 9, padding: "8px", color: C.muted, fontSize: 13, fontWeight: 600, marginTop: 4, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Plus size={14} /> Add Set
            </button>
          </div>
        ))}

        <button className="tap" onClick={() => setShowLib(true)} style={{ width: "100%", background: C.accentDim, border: `1px solid ${C.accent}`, borderRadius: 16, padding: 17, color: C.accent, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 9, marginTop: 2 }}>
          <Plus size={19} /> Add Exercise
        </button>
        <div style={{ height: 20 }} />
      </div>
    </div>
  );
}

// ─── Library Screen ───────────────────────────────────────────────────────────
function LibraryScreen() {
  const [q, setQ] = useState("");
  const [muscle, setMuscle] = useState("All");
  const [detail, setDetail] = useState(null);
  const filtered = EXDB.filter(e => (muscle === "All" || e.muscle === muscle) && e.name.toLowerCase().includes(q.toLowerCase()));

  if (detail) return (
    <div style={{ padding: "20px 16px" }}>
      <button className="tap" onClick={() => setDetail(null)} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
        <ArrowLeft size={20} color={C.text} /><span style={{ color: C.text, fontSize: 16, fontWeight: 600 }}>Library</span>
      </button>
      <div style={{ background: C.card, borderRadius: 22, padding: "24px 20px", border: `1px solid ${C.border}` }}>
        <p style={{ fontSize: 11, color: C.accent, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>{detail.muscle} · {detail.eq}</p>
        <h2 style={{ fontFamily: "Bebas Neue", fontSize: 38, color: C.text, letterSpacing: 1, marginBottom: 20, lineHeight: 1 }}>{detail.name}</h2>
        <p style={{ fontSize: 12, fontWeight: 700, color: C.soft, letterSpacing: 2, marginBottom: 14 }}>INSTRUCTIONS</p>
        {detail.inst.map((step, i) => (
          <div key={i} style={{ display: "flex", gap: 14, marginBottom: 14, alignItems: "flex-start" }}>
            <div style={{ width: 26, height: 26, borderRadius: "50%", background: C.accentDim, border: `1px solid ${C.accent}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span style={{ fontSize: 12, color: C.accent, fontWeight: 700 }}>{i + 1}</span>
            </div>
            <p style={{ color: C.text, fontSize: 14, lineHeight: 1.55, paddingTop: 4 }}>{step}</p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div style={{ padding: "22px 16px" }}>
      <h2 style={{ fontFamily: "Bebas Neue", fontSize: 36, color: C.text, letterSpacing: 1, marginBottom: 16 }}>EXERCISE LIBRARY</h2>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <Search size={16} color={C.muted} />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search exercises..." style={{ color: C.text, fontSize: 15, width: "100%" }} />
      </div>
      <div style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 16, paddingBottom: 4 }}>
        {MUSCLES.map(m => (
          <button key={m} className="tap" onClick={() => setMuscle(m)}
            style={{ flexShrink: 0, background: muscle === m ? C.accent : C.card, color: muscle === m ? "#fff" : C.muted, borderRadius: 22, padding: "7px 16px", fontSize: 13, fontWeight: 600, border: `1px solid ${muscle === m ? C.accent : C.border}` }}>
            {m}
          </button>
        ))}
      </div>
      <p style={{ fontSize: 12, color: C.muted, marginBottom: 10 }}>{filtered.length} exercises</p>
      {filtered.map(ex => (
        <button key={ex.id} className="tap" onClick={() => setDetail(ex)}
          style={{ width: "100%", background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, textAlign: "left" }}>
          <div>
            <p style={{ fontWeight: 600, color: C.text, fontSize: 15, marginBottom: 3 }}>{ex.name}</p>
            <p style={{ fontSize: 12, color: C.muted }}>{ex.muscle} · {ex.eq}</p>
          </div>
          <ChevronRight size={17} color={C.muted} />
        </button>
      ))}
      <div style={{ height: 20 }} />
    </div>
  );
}

// ─── Programs Screen ──────────────────────────────────────────────────────────
function ProgramsScreen({ programs, setPrograms, setWorkout, setTab }) {
  const [view, setView] = useState("list");
  const [sel, setSel] = useState(null);
  const [np, setNp] = useState({ name: "", desc: "", days: [] });
  const [dayName, setDayName] = useState("");

  const startDay = day => {
    const exs = day.exercises.map(de => {
      const info = EXDB.find(e => e.id === de.exId) || {};
      return { id: genId(), exId: de.exId, name: info.name || de.exId, muscle: info.muscle || "", sets: Array(de.sets).fill(null).map(() => ({ id: genId(), w: "", r: de.reps, rpe: String(de.rpe), rir: String(de.rir ?? rpeToRir(de.rpe)), done: false })), notes: "" };
    });
    setWorkout({ id: genId(), name: day.name, startTime: Date.now(), exercises: exs });
    setTab("workout");
  };

  if (view === "create") return (
    <div style={{ padding: "20px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <button className="tap" onClick={() => setView("list")}><ArrowLeft size={22} color={C.text} /></button>
        <h2 style={{ fontFamily: "Bebas Neue", fontSize: 30, color: C.text, letterSpacing: 1 }}>CREATE PROGRAM</h2>
      </div>
      <input value={np.name} onChange={e => setNp(p => ({ ...p, name: e.target.value }))} placeholder="Program name..."
        style={{ width: "100%", background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "14px 16px", color: C.text, fontSize: 16, marginBottom: 10 }} />
      <input value={np.desc} onChange={e => setNp(p => ({ ...p, desc: e.target.value }))} placeholder="Description..."
        style={{ width: "100%", background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "13px 16px", color: C.text, fontSize: 14, marginBottom: 18 }} />
      <p style={{ fontSize: 11, fontWeight: 700, color: C.soft, letterSpacing: 1.5, marginBottom: 10 }}>TRAINING DAYS</p>
      {np.days.map((d, di) => (
        <div key={d.id} style={{ background: C.card, borderRadius: 12, padding: "13px 16px", border: `1px solid ${C.border}`, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <p style={{ fontWeight: 600, color: C.text }}>{d.name}</p>
          <button className="tap" onClick={() => setNp(p => ({ ...p, days: p.days.filter((_, i) => i !== di) }))}><X size={16} color={C.muted} /></button>
        </div>
      ))}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <input value={dayName} onChange={e => setDayName(e.target.value)} placeholder="Day name (e.g. Push Day)"
          style={{ flex: 1, background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 14px", color: C.text, fontSize: 14 }} />
        <button className="tap" onClick={() => { if (!dayName.trim()) return; setNp(p => ({ ...p, days: [...p.days, { id: genId(), name: dayName, exercises: [] }] })); setDayName(""); }}
          style={{ background: C.accentDim, border: `1px solid ${C.accent}`, borderRadius: 10, padding: "10px 16px", color: C.accent, fontWeight: 700, fontSize: 14, whiteSpace: "nowrap" }}>+ Day</button>
      </div>
      <button className="tap" onClick={() => { if (!np.name.trim()) return; setPrograms(p => [...p, { ...np, id: genId() }]); setView("list"); setNp({ name: "", desc: "", days: [] }); }}
        style={{ width: "100%", background: C.teal, borderRadius: 14, padding: 16, color: "#000", fontSize: 16, fontWeight: 700 }}>Save Program</button>
    </div>
  );

  if (view === "detail" && sel) return (
    <div style={{ padding: "20px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
        <button className="tap" onClick={() => setView("list")}><ArrowLeft size={22} color={C.text} /></button>
        <h2 style={{ fontFamily: "Bebas Neue", fontSize: 30, color: C.text, letterSpacing: 1 }}>{sel.name}</h2>
      </div>
      <p style={{ fontSize: 13, color: C.muted, marginBottom: 22, paddingLeft: 34 }}>{sel.desc}</p>
      {sel.days.map(day => (
        <div key={day.id} style={{ background: C.card, borderRadius: 18, padding: "16px", border: `1px solid ${C.border}`, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <p style={{ fontWeight: 700, fontSize: 17, color: C.text }}>{day.name}</p>
            <button className="tap" onClick={() => startDay(day)} style={{ background: C.accentDim, border: `1px solid ${C.accent}`, borderRadius: 9, padding: "7px 16px", color: C.accent, fontSize: 13, fontWeight: 700 }}>▶ Start</button>
          </div>
          {day.exercises.map((de, i) => {
            const ex = EXDB.find(e => e.id === de.exId);
            return (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderTop: `1px solid ${C.border}` }}>
                <p style={{ fontSize: 14, color: C.text }}>{ex?.name || de.exId}</p>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <span style={{ fontSize: 12, color: C.muted }}>{de.sets}×{de.reps}</span>
                  <span style={{ fontSize: 11, color: C.accent, fontWeight: 700, background: C.accentDim, padding: "1px 6px", borderRadius: 4 }}>RPE {de.rpe}</span>
                  <span style={{ fontSize: 11, color: C.teal, fontWeight: 700, background: C.tealDim, padding: "1px 6px", borderRadius: 4 }}>RIR {de.rir ?? rpeToRir(de.rpe)}</span>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ padding: "22px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontFamily: "Bebas Neue", fontSize: 36, color: C.text, letterSpacing: 1 }}>PROGRAMS</h2>
        <button className="tap" onClick={() => setView("create")} style={{ background: C.accentDim, border: `1px solid ${C.accent}`, borderRadius: 10, padding: "8px 16px", color: C.accent, fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={16} /> New
        </button>
      </div>
      {programs.map(p => (
        <button key={p.id} className="tap" onClick={() => { setSel(p); setView("detail"); }}
          style={{ width: "100%", background: C.card, border: `1px solid ${C.border}`, borderRadius: 18, padding: 18, marginBottom: 12, textAlign: "left", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ fontWeight: 700, fontSize: 16, color: C.text, marginBottom: 4 }}>{p.name}</p>
            <p style={{ fontSize: 13, color: C.muted, marginBottom: 5 }}>{p.desc}</p>
            <p style={{ fontSize: 12, color: C.accent, fontWeight: 600 }}>{p.days.length} training days</p>
          </div>
          <ChevronRight size={20} color={C.muted} />
        </button>
      ))}
      <div style={{ height: 20 }} />
    </div>
  );
}

// ─── Measurements Screen ──────────────────────────────────────────────────────
function MeasurementsScreen({ measurements, setMeasurements }) {
  const [view, setView] = useState("main");
  const [metric, setMetric] = useState("weight");
  const [form, setForm] = useState({ weight: "", chest: "", waist: "", hips: "", bicep: "", thigh: "" });

  const METRICS = [
    { k: "weight", label: "Weight", unit: "kg", color: C.accent },
    { k: "chest", label: "Chest", unit: "cm", color: C.purple },
    { k: "waist", label: "Waist", unit: "cm", color: C.teal },
    { k: "hips", label: "Hips", unit: "cm", color: C.yellow },
    { k: "bicep", label: "Bicep", unit: "cm", color: C.pink },
    { k: "thigh", label: "Thigh", unit: "cm", color: C.blue },
  ];

  const selM = METRICS.find(m => m.k === metric);
  const latest = measurements[measurements.length - 1];
  const prev = measurements[measurements.length - 2];
  const delta = latest && prev ? (latest[metric] - prev[metric]).toFixed(1) : null;
  const chartData = measurements.map(m => ({ name: fmtDate(m.date), val: m[metric] }));

  if (view === "add") return (
    <div style={{ padding: "20px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
        <button className="tap" onClick={() => setView("main")}><ArrowLeft size={22} color={C.text} /></button>
        <h2 style={{ fontFamily: "Bebas Neue", fontSize: 30, color: C.text, letterSpacing: 1 }}>LOG MEASUREMENTS</h2>
      </div>
      {METRICS.map(m => (
        <div key={m.k} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "13px 16px", marginBottom: 10, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <p style={{ fontSize: 15, color: C.text, fontWeight: 600, marginBottom: 2 }}>{m.label}</p>
            <p style={{ fontSize: 11, color: C.muted }}>{m.unit} {latest ? `— last: ${latest[m.k]}` : ""}</p>
          </div>
          <input type="number" value={form[m.k]} onChange={e => setForm(f => ({ ...f, [m.k]: e.target.value }))}
            placeholder={latest ? String(latest[m.k]) : "0"}
            style={{ width: 80, textAlign: "right", fontSize: 22, fontWeight: 700, color: m.color }} />
        </div>
      ))}
      <button className="tap" onClick={() => {
        const e = { id: genId(), date: new Date(), ...Object.fromEntries(Object.entries(form).map(([k, v]) => [k, parseFloat(v) || 0])) };
        setMeasurements(m => [...m, e]); setView("main"); setForm({ weight: "", chest: "", waist: "", hips: "", bicep: "", thigh: "" });
      }} style={{ width: "100%", background: C.teal, borderRadius: 14, padding: 17, color: "#000", fontSize: 16, fontWeight: 700, marginTop: 8 }}>
        Save Entry
      </button>
    </div>
  );

  return (
    <div style={{ padding: "22px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h2 style={{ fontFamily: "Bebas Neue", fontSize: 36, color: C.text, letterSpacing: 1 }}>BODY TRACKER</h2>
        <button className="tap" onClick={() => setView("add")} style={{ background: C.accentDim, border: `1px solid ${C.accent}`, borderRadius: 10, padding: "8px 16px", color: C.accent, fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={16} /> Log
        </button>
      </div>
      <div style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 16, paddingBottom: 4 }}>
        {METRICS.map(m => (
          <button key={m.k} className="tap" onClick={() => setMetric(m.k)}
            style={{ flexShrink: 0, borderRadius: 22, padding: "7px 16px", fontSize: 13, fontWeight: 600, background: metric === m.k ? m.color : C.card, color: metric === m.k ? "#000" : C.muted, border: `1px solid ${metric === m.k ? m.color : C.border}` }}>
            {m.label}
          </button>
        ))}
      </div>
      {latest && (
        <div style={{ background: C.card, borderRadius: 18, padding: "20px", border: `1px solid ${C.border}`, marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ fontSize: 12, color: C.muted, marginBottom: 4, fontWeight: 600, letterSpacing: 0.5 }}>{selM?.label.toUpperCase()}</p>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <span style={{ fontFamily: "Bebas Neue", fontSize: 52, color: selM?.color, lineHeight: 1 }}>{latest[metric]}</span>
              <span style={{ fontSize: 16, color: C.muted }}>{selM?.unit}</span>
            </div>
          </div>
          {delta !== null && (
            <div style={{ textAlign: "right" }}>
              <p style={{ fontSize: 11, color: C.muted, marginBottom: 4, letterSpacing: 0.5 }}>VS PREV</p>
              <p style={{ fontSize: 24, fontWeight: 700, fontFamily: "Bebas Neue", color: parseFloat(delta) < 0 ? (metric === "weight" || metric === "waist" || metric === "hips" ? C.teal : C.accent) : (metric === "weight" || metric === "waist" ? C.accent : C.teal) }}>
                {parseFloat(delta) > 0 ? "+" : ""}{delta} {selM?.unit}
              </p>
            </div>
          )}
        </div>
      )}
      <div style={{ background: C.card, borderRadius: 18, padding: 16, border: `1px solid ${C.border}`, marginBottom: 16 }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 12, letterSpacing: 1.5 }}>PROGRESS TREND</p>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id={`mg-${metric}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={selM?.color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={selM?.color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="name" tick={{ fill: C.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis domain={["auto", "auto"]} tick={{ fill: C.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, fontSize: 12, color: C.text }} cursor={false} />
            <Area type="monotone" dataKey="val" stroke={selM?.color} strokeWidth={2.5} fill={`url(#mg-${metric})`} dot={{ r: 4, fill: selM?.color }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p style={{ fontSize: 11, fontWeight: 700, color: C.soft, letterSpacing: 1.5, marginBottom: 10 }}>HISTORY</p>
      {[...measurements].reverse().map(m => (
        <div key={m.id} style={{ background: C.card, borderRadius: 12, padding: "12px 16px", border: `1px solid ${C.border}`, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <p style={{ fontSize: 13, color: C.soft }}>{fmtDate(m.date)}</p>
          <p style={{ fontWeight: 700, color: selM?.color, fontSize: 18, fontFamily: "Bebas Neue" }}>{m[metric]} {selM?.unit}</p>
        </div>
      ))}
      <div style={{ height: 20 }} />
    </div>
  );
}

// ─── Bottom Nav ───────────────────────────────────────────────────────────────
function BottomNav({ tab, setTab, activeWorkout }) {
  const tabs = [
    { id: "home", label: "Home", icon: "🏠" },
    { id: "workout", label: "Workout", icon: activeWorkout ? "▶️" : "⚡" },
    { id: "library", label: "Library", icon: "📚" },
    { id: "programs", label: "Programs", icon: "📋" },
    { id: "measurements", label: "Body", icon: "📏" },
  ];
  return (
    <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: C.surface, borderTop: `1px solid ${C.border}`, display: "flex", zIndex: 50, paddingBottom: 6 }}>
      {tabs.map(t => (
        <button key={t.id} className="tap" onClick={() => setTab(t.id)} style={{ flex: 1, padding: "10px 4px 5px", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
          <span style={{ fontSize: 18 }}>{t.icon}</span>
          <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 0.5, color: tab === t.id ? C.accent : C.muted, textTransform: "uppercase" }}>{t.label}</span>
          {tab === t.id && <div style={{ width: 18, height: 2.5, background: C.accent, borderRadius: 2 }} />}
        </button>
      ))}
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function WorkoutApp() {
  const [tab, setTab] = useState("home");
  const [workout, setWorkout] = useState(null);
  const [history, setHistory] = useState(sampleHistory);
  const [programs, setPrograms] = useState(samplePrograms);
  const [measurements, setMeasurements] = useState(sampleMeasurements);
  const [restTimer, setRestTimer] = useState(null);

  const startRest = (secs = 90) => setRestTimer({ seconds: secs, totalSeconds: secs });

  return (
    <div style={{ background: C.bg, minHeight: "100vh", maxWidth: 430, margin: "0 auto", position: "relative", overflow: "hidden" }}>
      <style>{globalCss}</style>
      {restTimer && <RestTimerOverlay rt={restTimer} setRt={setRestTimer} />}
      <div style={{ paddingBottom: 70, height: "100vh", overflowY: "auto" }}>
        {tab === "home" && <HomeScreen history={history} setTab={setTab} workout={workout} setWorkout={setWorkout} />}
        {tab === "workout" && <WorkoutScreen workout={workout} setWorkout={setWorkout} history={history} setHistory={setHistory} startRest={startRest} setTab={setTab} />}
        {tab === "library" && <LibraryScreen />}
        {tab === "programs" && <ProgramsScreen programs={programs} setPrograms={setPrograms} setWorkout={setWorkout} setTab={setTab} />}
        {tab === "measurements" && <MeasurementsScreen measurements={measurements} setMeasurements={setMeasurements} />}
      </div>
      <BottomNav tab={tab} setTab={setTab} activeWorkout={!!workout} />
    </div>
  );
}
