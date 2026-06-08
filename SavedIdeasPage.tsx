import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import logo from "@/assets/vanox-logo-t.png.asset.json";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import {
  Search, Bell, Sparkles, Bookmark, TrendingUp, Loader, CheckCircle2,
  DollarSign, Star, Pin, Filter, Eye, Edit3, Archive,
  Trash2, Share2, Plus, ChevronRight, Zap, Target, Brain,
  ArrowUpRight, X, Send, Check, PinOff,
} from "lucide-react";

// ---------- Counter ----------
function Counter({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
  const mv = useMotionValue(0);
  const sp = useSpring(mv, { duration: 1.8, bounce: 0 });
  const rounded = useTransform(sp, (v) => `${prefix}${Math.floor(v).toLocaleString()}${suffix}`);
  const [val, setVal] = useState(`${prefix}0${suffix}`);
  useEffect(() => { mv.set(to); const u = rounded.on("change", setVal); return () => u(); }, [to, mv, rounded]);
  return <span>{val}</span>;
}

// ---------- Types & seed ----------
type Status = "Saved" | "Researching" | "Planning" | "In Progress" | "Launched" | "Completed";
type Idea = {
  id: string; title: string; category: "Product" | "Service" | "Marketing" | "Expansion"; score: number;
  revenue: string; revenueNum: number;
  difficulty: "Easy" | "Medium" | "Hard"; investment: string; risk: "Low" | "Medium" | "High";
  date: string; tags: string[]; status: Status; progress: number; starred: boolean; pinned: boolean; notes: string;
};

const SEED: Idea[] = [
  { id: "1", title: "AI-Powered Restaurant Demand Forecasting", category: "Service", score: 94, revenue: "$240K/yr", revenueNum: 240, difficulty: "Medium", investment: "$15K", risk: "Low", date: "2 days ago", tags: ["High Potential", "Trending"], status: "In Progress", progress: 60, starred: true, pinned: true, notes: "" },
  { id: "2", title: "Sustainable Packaging Marketplace for SMBs", category: "Product", score: 88, revenue: "$1.2M/yr", revenueNum: 1200, difficulty: "Hard", investment: "$80K", risk: "Medium", date: "5 days ago", tags: ["Long-Term Growth", "Low Competition"], status: "Planning", progress: 35, starred: true, pinned: false, notes: "" },
  { id: "3", title: "Micro-SaaS for Dental Clinic Scheduling", category: "Service", score: 91, revenue: "$180K/yr", revenueNum: 180, difficulty: "Easy", investment: "$8K", risk: "Low", date: "1 week ago", tags: ["Quick Win", "High Potential"], status: "Researching", progress: 20, starred: false, pinned: false, notes: "" },
  { id: "4", title: "Hyper-Local Grocery Delivery for Tier-2 Cities", category: "Product", score: 82, revenue: "$650K/yr", revenueNum: 650, difficulty: "Hard", investment: "$120K", risk: "High", date: "1 week ago", tags: ["Trending"], status: "Saved", progress: 0, starred: false, pinned: false, notes: "" },
  { id: "5", title: "AI Copy Generator for E-commerce Listings", category: "Marketing", score: 96, revenue: "$420K/yr", revenueNum: 420, difficulty: "Medium", investment: "$22K", risk: "Low", date: "2 weeks ago", tags: ["Quick Win", "Trending", "High Potential"], status: "Launched", progress: 100, starred: true, pinned: false, notes: "" },
  { id: "6", title: "B2B Carbon Footprint Tracker", category: "Service", score: 85, revenue: "$310K/yr", revenueNum: 310, difficulty: "Medium", investment: "$35K", risk: "Medium", date: "3 weeks ago", tags: ["Long-Term Growth"], status: "Saved", progress: 0, starred: false, pinned: false, notes: "" },
];

const CATEGORIES = ["All", "Product", "Service", "Marketing", "Expansion"] as const;
const SORTS = ["Most Profitable", "Newest", "Highest AI Score", "Lowest Risk"] as const;
const STAGES: Status[] = ["Saved", "Researching", "Planning", "In Progress", "Launched", "Completed"];

const tagColor = (t: string) => {
  switch (t) {
    case "High Potential": return "bg-[#39ffa5]/15 text-[#39ffa5] border-[#39ffa5]/30";
    case "Trending": return "bg-orange-500/15 text-orange-300 border-orange-500/30";
    case "Low Competition": return "bg-blue-400/15 text-blue-300 border-blue-400/30";
    case "Quick Win": return "bg-yellow-300/15 text-yellow-200 border-yellow-300/30";
    case "Long-Term Growth": return "bg-purple-400/15 text-purple-300 border-purple-400/30";
    default: return "bg-white/10 text-white/70 border-white/20";
  }
};
const riskColor = (r: string) => r === "Low" ? "text-[#39ffa5]" : r === "Medium" ? "text-yellow-300" : "text-red-400";

// ---------- Toast ----------
type Toast = { id: number; msg: string };
function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = (msg: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2400);
  };
  return { toasts, push };
}
function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
            className="glass-strong px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 border border-[#39ffa5]/30">
            <Check className="w-4 h-4 text-[#39ffa5]" />{t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ---------- Header ----------
function Header({ query, setQuery, onAI }: { query: string; setQuery: (s: string) => void; onAI: () => void }) {
  const [notif, setNotif] = useState(false);
  const notifs = [
    { t: "New AI recommendation", d: "3 ideas matching your saved patterns" },
    { t: "Market shift detected", d: "Demand up 18% in your Service category" },
    { t: "Milestone reached", d: "You've saved 142 ideas" },
  ];
  return (
    <motion.header initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }}
      className="sticky top-0 z-40 glass-strong border-b border-white/10">
      <div className="mx-auto max-w-[1600px] flex items-center gap-4 px-5 py-3">
        <div className="flex items-center gap-2.5 shrink-0">
          <img src={logo.url} alt="VanoX AI" className="h-11 w-auto object-contain drop-shadow-[0_0_16px_rgba(57,255,165,0.55)]" />
          <span className="text-lg font-display font-semibold tracking-tight text-white drop-shadow-[0_0_10px_rgba(57,255,165,0.35)]">
            Vano<span className="text-[#39ffa5]">X</span> <span className="text-white/70 font-normal text-sm">AI</span>
          </span>
        </div>

        <div className="h-8 w-px bg-white/10 hidden md:block" />
        <h1 className="hidden md:block text-base font-medium text-white/90 shrink-0">Saved Ideas</h1>

        <div className="flex-1 max-w-xl mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ideas, industries, opportunities…"
              className="w-full h-10 pl-10 pr-9 rounded-xl glass text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#39ffa5]/40" />
            {query && (
              <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative">
            <button onClick={() => setNotif(!notif)} className="relative w-10 h-10 rounded-xl glass flex items-center justify-center hover:bg-white/10 transition">
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#39ffa5] animate-pulse" />
            </button>
            <AnimatePresence>
              {notif && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                  className="absolute right-0 mt-2 w-80 glass-strong rounded-2xl p-3 border border-white/10 z-50">
                  <div className="text-xs text-white/60 mb-2 px-1">Notifications</div>
                  {notifs.map((n, i) => (
                    <div key={i} className="p-2.5 rounded-lg hover:bg-white/5 cursor-pointer">
                      <div className="text-sm font-medium">{n.t}</div>
                      <div className="text-xs text-white/60">{n.d}</div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button onClick={onAI} className="hidden sm:flex items-center gap-2 h-10 px-3 rounded-xl glass hover:bg-white/10 transition text-sm">
            <Sparkles className="w-4 h-4 text-[#39ffa5]" />
            <span className="hidden lg:inline">AI Assistant</span>
          </button>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#3b82f6] to-[#39ffa5] p-[2px] cursor-pointer" title="Account">
            <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-xs font-semibold text-white">YOU</div>
          </div>
        </div>
      </div>
    </motion.header>
  );
}

// ---------- Stat Card ----------
function StatCard({ icon: Icon, label, value, prefix, suffix, accent, delay }: any) {
  return (
    <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay, duration: 0.6 }}
      whileHover={{ y: -4 }}
      className="glass rounded-2xl p-5 relative overflow-hidden group">
      <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-30 group-hover:opacity-60 transition" style={{ background: accent }} />
      <div className="relative">
        <div className="flex items-center gap-2 text-white/60 text-xs uppercase tracking-wider mb-3">
          <Icon className="w-3.5 h-3.5" style={{ color: accent }} />{label}
        </div>
        <div className="text-3xl font-display font-semibold">
          <Counter to={value} prefix={prefix} suffix={suffix} />
        </div>
        <div className="mt-3 h-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: "85%" }} transition={{ delay: delay + 0.3, duration: 1.2 }}
            className="h-full rounded-full" style={{ background: accent }} />
        </div>
      </div>
    </motion.div>
  );
}

// ---------- Idea Card ----------
function IdeaCard({
  idea, onOpen, onStar, onPin, onDelete, onArchive, onShare, delay,
}: {
  idea: Idea; onOpen: () => void; onStar: () => void; onPin: () => void; onDelete: () => void;
  onArchive: () => void; onShare: () => void; delay: number;
}) {
  return (
    <motion.div layout initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -6 }}
      className="glass rounded-2xl p-5 relative overflow-hidden group cursor-pointer"
      onClick={onOpen}>
      {idea.pinned && (
        <div className="absolute top-0 left-0 px-2 py-1 bg-[#39ffa5] text-black text-[9px] font-bold rounded-br-lg flex items-center gap-1">
          <Pin className="w-2.5 h-2.5" /> PINNED
        </div>
      )}
      <div className="absolute top-4 right-4">
        <div className="relative w-14 h-14">
          <svg className="w-full h-full -rotate-90">
            <circle cx="28" cy="28" r="24" stroke="rgba(255,255,255,0.1)" strokeWidth="3" fill="none" />
            <circle cx="28" cy="28" r="24" stroke="#39ffa5" strokeWidth="3" fill="none"
              strokeDasharray={2 * Math.PI * 24} strokeDashoffset={2 * Math.PI * 24 * (1 - idea.score / 100)}
              strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px #39ffa5)" }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-sm font-bold text-[#39ffa5]">{idea.score}</div>
            <div className="text-[8px] text-white/50 uppercase">AI</div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3 mt-2">
        <span className="text-[10px] uppercase tracking-wider text-white/50">{idea.category}</span>
        <button onClick={(e) => { e.stopPropagation(); onStar(); }} className="hover:scale-110 transition">
          <Star className={`w-3.5 h-3.5 ${idea.starred ? "text-[#39ffa5] fill-[#39ffa5]" : "text-white/30"}`} />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onPin(); }} className="hover:scale-110 transition">
          {idea.pinned ? <PinOff className="w-3.5 h-3.5 text-[#39ffa5]" /> : <Pin className="w-3.5 h-3.5 text-white/30" />}
        </button>
      </div>

      <h3 className="text-base font-semibold pr-16 leading-snug mb-4 group-hover:text-[#39ffa5] transition">{idea.title}</h3>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {idea.tags.map((t) => (
          <span key={t} className={`text-[10px] px-2 py-0.5 rounded-full border ${tagColor(t)}`}>{t}</span>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs mb-4">
        <div><div className="text-white/40 text-[10px] uppercase mb-0.5">Revenue</div>
          <div className="text-[#39ffa5] font-semibold flex items-center gap-1"><DollarSign className="w-3 h-3" />{idea.revenue}</div></div>
        <div><div className="text-white/40 text-[10px] uppercase mb-0.5">Investment</div>
          <div className="text-white/90 font-medium">{idea.investment}</div></div>
        <div><div className="text-white/40 text-[10px] uppercase mb-0.5">Difficulty</div>
          <div className="text-white/90 font-medium">{idea.difficulty}</div></div>
        <div><div className="text-white/40 text-[10px] uppercase mb-0.5">Risk</div>
          <div className={`font-medium ${riskColor(idea.risk)}`}>{idea.risk}</div></div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between text-[10px] mb-1.5">
          <span className="text-white/50">{idea.status}</span>
          <span className="text-[#39ffa5]">{idea.progress}%</span>
        </div>
        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div layout initial={false} animate={{ width: `${idea.progress}%` }} transition={{ duration: 0.8 }}
            className="h-full rounded-full bg-gradient-to-r from-[#3b82f6] to-[#39ffa5]" />
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-white/5">
        <div className="text-[10px] text-white/40">{idea.date}</div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
          <button title="View" onClick={(e) => { e.stopPropagation(); onOpen(); }} className="w-7 h-7 rounded-md hover:bg-white/10 flex items-center justify-center"><Eye className="w-3.5 h-3.5 text-white/60" /></button>
          <button title="Edit" onClick={(e) => { e.stopPropagation(); onOpen(); }} className="w-7 h-7 rounded-md hover:bg-white/10 flex items-center justify-center"><Edit3 className="w-3.5 h-3.5 text-white/60" /></button>
          <button title="Share" onClick={(e) => { e.stopPropagation(); onShare(); }} className="w-7 h-7 rounded-md hover:bg-white/10 flex items-center justify-center"><Share2 className="w-3.5 h-3.5 text-white/60" /></button>
          <button title="Archive" onClick={(e) => { e.stopPropagation(); onArchive(); }} className="w-7 h-7 rounded-md hover:bg-white/10 flex items-center justify-center"><Archive className="w-3.5 h-3.5 text-white/60" /></button>
          <button title="Delete" onClick={(e) => { e.stopPropagation(); onDelete(); }} className="w-7 h-7 rounded-md hover:bg-red-500/20 flex items-center justify-center"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
        </div>
      </div>
    </motion.div>
  );
}

// ---------- Details Drawer ----------
function DetailsDrawer({ idea, onClose, onUpdate, toast }: {
  idea: Idea | null; onClose: () => void; onUpdate: (id: string, patch: Partial<Idea>) => void; toast: (m: string) => void;
}) {
  return (
    <AnimatePresence>
      {idea && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end" onClick={onClose}>
          <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl h-full glass-strong border-l border-white/10 overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#39ffa5] mb-2">{idea.category} · {idea.date}</div>
                <h2 className="text-2xl font-display font-semibold leading-tight">{idea.title}</h2>
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-lg glass flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>

            <div className="glass rounded-xl p-4 mb-5">
              <div className="flex items-center gap-2 text-xs text-white/60 mb-3"><Brain className="w-3.5 h-3.5 text-[#39ffa5]" /> Full AI Analysis</div>
              <p className="text-sm text-white/80 leading-relaxed">
                Strong market signal across three Tier-1 metros with TAM ~$4.2B. AI-assisted differentiation reduces ops costs by 38% vs incumbents, while subscription pricing yields 71% gross margin at scale.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                { l: "Market Demand", v: "Very High", c: "#39ffa5" },
                { l: "Competition", v: "Moderate", c: "#fbbf24" },
                { l: "Target Audience", v: "SMB Owners", c: "#60a5fa" },
                { l: "Growth Potential", v: "Exponential", c: "#39ffa5" },
                { l: "Revenue Forecast", v: idea.revenue, c: "#39ffa5" },
                { l: "Timeline", v: "4–6 months", c: "#60a5fa" },
              ].map((m) => (
                <div key={m.l} className="glass rounded-xl p-3">
                  <div className="text-[10px] uppercase text-white/40 mb-1">{m.l}</div>
                  <div className="text-sm font-semibold" style={{ color: m.c }}>{m.v}</div>
                </div>
              ))}
            </div>

            <div className="glass rounded-xl p-4 mb-5">
              <div className="text-xs text-white/60 mb-3 flex items-center gap-2"><Target className="w-3.5 h-3.5 text-[#39ffa5]" /> Suggested Action Plan</div>
              <ol className="space-y-2 text-sm text-white/85">
                {["Validate with 20 customer discovery calls", "Build MVP in 6 weeks (no-code stack)", "Soft launch to design partners", "Iterate pricing & scale paid acquisition"].map((s, i) => (
                  <li key={i} className="flex gap-3"><span className="text-[#39ffa5] font-mono">0{i + 1}</span>{s}</li>
                ))}
              </ol>
            </div>

            <div className="glass rounded-xl p-4 mb-5">
              <div className="text-xs text-white/60 mb-4">Progress Tracker — click a stage</div>
              <div className="flex items-center justify-between relative">
                <div className="absolute top-3 left-0 right-0 h-px bg-white/10" />
                <div className="absolute top-3 left-0 h-px bg-gradient-to-r from-[#3b82f6] to-[#39ffa5] transition-all duration-500"
                  style={{ width: `${(STAGES.indexOf(idea.status) / (STAGES.length - 1)) * 100}%` }} />
                {STAGES.map((s, i) => {
                  const cur = STAGES.indexOf(idea.status);
                  const active = i <= cur;
                  return (
                    <button key={s} onClick={() => {
                      onUpdate(idea.id, { status: s, progress: Math.round((i / (STAGES.length - 1)) * 100) });
                      toast(`Moved to ${s}`);
                    }} className="relative flex flex-col items-center gap-2 z-10 group">
                      <div className={`w-6 h-6 rounded-full border-2 transition-all ${active ? "bg-[#39ffa5] border-[#39ffa5] neon-glow" : "bg-black border-white/20 group-hover:border-[#39ffa5]/50"}`} />
                      <div className="text-[9px] text-white/60 text-center w-14">{s}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="glass rounded-xl p-4 mb-5">
              <div className="text-xs text-white/60 mb-3">Personal Notes</div>
              <textarea value={idea.notes} onChange={(e) => onUpdate(idea.id, { notes: e.target.value })}
                placeholder="Add your thoughts, hypotheses, contacts…" rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-[#39ffa5]/40 resize-none" />
            </div>

            <div className="flex gap-2">
              <button onClick={() => { onUpdate(idea.id, { status: "In Progress", progress: 60 }); toast("Marked In Progress"); }}
                className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#39ffa5] text-black font-semibold text-sm hover:opacity-90 transition">
                Mark In Progress
              </button>
              <button onClick={() => toast("Link copied")} className="h-11 px-4 rounded-xl glass hover:bg-white/10">Share</button>
              <button onClick={() => toast("Exported as PDF")} className="h-11 px-4 rounded-xl glass hover:bg-white/10">Export</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------- Floating AI ----------
function FloatingAI({ open, setOpen }: { open: boolean; setOpen: (b: boolean) => void }) {
  const [msgs, setMsgs] = useState<{ role: "ai" | "user"; t: string }[]>([
    { role: "ai", t: "Hey 👋 I can explain ideas, improve them, build action plans, or analyze feasibility. What would you like to do?" },
  ]);
  const [input, setInput] = useState("");
  const send = (txt: string) => {
    if (!txt.trim()) return;
    setMsgs((m) => [...m, { role: "user", t: txt }]);
    setInput("");
    setTimeout(() => {
      setMsgs((m) => [...m, { role: "ai", t: `Analyzing "${txt.slice(0, 50)}"… Based on your vault, I'd recommend starting with rapid customer validation (10 calls in 5 days) and a no-code MVP within 6 weeks.` }]);
    }, 700);
  };
  return (
    <>
      <motion.button
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.2, type: "spring" }}
        whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#3b82f6] via-[#39ffa5] to-[#3b82f6] flex items-center justify-center animate-pulse-glow">
        <Sparkles className="w-6 h-6 text-black" />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ y: 20, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0, scale: 0.9 }}
            className="fixed bottom-24 right-6 z-50 w-[360px] max-w-[90vw] glass-strong rounded-2xl p-4 border border-[#39ffa5]/30">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#3b82f6] to-[#39ffa5] flex items-center justify-center"><Sparkles className="w-4 h-4 text-black" /></div>
                <div>
                  <div className="text-sm font-semibold">VanoX Assistant</div>
                  <div className="text-[10px] text-[#39ffa5]">● Online</div>
                </div>
              </div>
              <button onClick={() => setOpen(false)}><X className="w-4 h-4 text-white/60" /></button>
            </div>
            <div className="space-y-2 mb-3 max-h-72 overflow-y-auto pr-1">
              {msgs.map((m, i) => (
                <div key={i} className={`text-xs leading-relaxed rounded-xl p-2.5 ${m.role === "ai" ? "glass text-white/85" : "bg-[#39ffa5]/15 text-white ml-6"}`}>{m.t}</div>
              ))}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {["Improve top idea", "Analyze feasibility", "Generate strategy", "Find similar"].map((s) => (
                  <button key={s} onClick={() => send(s)} className="text-[10px] px-2.5 py-1 rounded-full glass hover:bg-white/10 text-white/70">{s}</button>
                ))}
              </div>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="relative">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask anything…"
                className="w-full h-10 pl-3 pr-10 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-1 focus:ring-[#39ffa5]/40" />
              <button type="submit" className="absolute right-1.5 top-1.5 w-7 h-7 rounded-lg bg-[#39ffa5] flex items-center justify-center"><Send className="w-3.5 h-3.5 text-black" /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ---------- New Idea Modal ----------
function NewIdeaModal({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (i: Idea) => void }) {
  const [title, setTitle] = useState("");
  const [cat, setCat] = useState<Idea["category"]>("Product");
  const submit = () => {
    if (!title.trim()) return;
    onCreate({
      id: String(Date.now()), title, category: cat, score: 70 + Math.floor(Math.random() * 25),
      revenue: "$100K/yr", revenueNum: 100, difficulty: "Medium", investment: "$10K", risk: "Medium",
      date: "just now", tags: ["High Potential"], status: "Saved", progress: 0, starred: false, pinned: false, notes: "",
    });
    setTitle(""); onClose();
  };
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong rounded-2xl p-6 w-full max-w-md border border-[#39ffa5]/30">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-display font-semibold">New Idea</h3>
              <button onClick={onClose}><X className="w-4 h-4 text-white/60" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/60 mb-1.5 block">Title</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} autoFocus
                  placeholder="e.g. AI-powered fitness coach for seniors"
                  className="w-full h-11 px-3 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-1 focus:ring-[#39ffa5]/40" />
              </div>
              <div>
                <label className="text-xs text-white/60 mb-1.5 block">Category</label>
                <div className="grid grid-cols-2 gap-2">
                  {(["Product", "Service", "Marketing", "Expansion"] as const).map((c) => (
                    <button key={c} onClick={() => setCat(c)}
                      className={`h-10 rounded-xl text-xs border transition ${cat === c ? "bg-[#39ffa5] text-black border-[#39ffa5]" : "glass text-white/70"}`}>{c}</button>
                  ))}
                </div>
              </div>
              <button onClick={submit} disabled={!title.trim()}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#39ffa5] text-black font-semibold text-sm disabled:opacity-40">
                Save Idea
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------- Page ----------
export default function SavedIdeasPage() {
  const [ideas, setIdeas] = useState<Idea[]>(SEED);
  const [openId, setOpenId] = useState<string | null>(null);
  const [cat, setCat] = useState<string>("All");
  const [sort, setSort] = useState<(typeof SORTS)[number]>("Most Profitable");
  const [query, setQuery] = useState("");
  const [risk, setRisk] = useState<string>("All");
  const [aiOpen, setAiOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const { toasts, push } = useToasts();

  const update = (id: string, patch: Partial<Idea>) => setIdeas((arr) => arr.map((i) => i.id === id ? { ...i, ...patch } : i));
  const remove = (id: string) => { setIdeas((arr) => arr.filter((i) => i.id !== id)); push("Idea deleted"); };

  const filtered = useMemo(() => {
    let r = [...ideas];
    if (cat !== "All") r = r.filter((i) => i.category === cat);
    if (risk !== "All") r = r.filter((i) => i.risk === risk);
    if (query.trim()) {
      const q = query.toLowerCase();
      r = r.filter((i) => i.title.toLowerCase().includes(q) || i.tags.some((t) => t.toLowerCase().includes(q)) || i.category.toLowerCase().includes(q));
    }
    r.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      switch (sort) {
        case "Most Profitable": return b.revenueNum - a.revenueNum;
        case "Highest AI Score": return b.score - a.score;
        case "Lowest Risk": return ({ Low: 0, Medium: 1, High: 2 }[a.risk]) - ({ Low: 0, Medium: 1, High: 2 }[b.risk]);
        case "Newest": return Number(b.id) - Number(a.id);
      }
      return 0;
    });
    return r;
  }, [ideas, cat, sort, query, risk]);

  const opened = ideas.find((i) => i.id === openId) || null;

  const stats = useMemo(() => ({
    total: ideas.length,
    high: ideas.filter((i) => i.tags.includes("High Potential")).length,
    progress: ideas.filter((i) => i.status === "In Progress").length,
    done: ideas.filter((i) => i.status === "Launched" || i.status === "Completed").length,
    rev: ideas.reduce((s, i) => s + i.revenueNum, 0),
  }), [ideas]);

  return (
    <div className="relative min-h-screen text-white">
      <AnimatedBackground />
      <Header query={query} setQuery={setQuery} onAI={() => setAiOpen(true)} />

      <main className="mx-auto max-w-[1600px] px-6 py-10 space-y-12">
        {/* HERO */}
        <section>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-[#39ffa5] mb-5">
              <Zap className="w-3 h-3" /> AI Innovation Vault · v2.4
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-bold leading-[1.05] max-w-4xl">
              Your AI-Powered <br />
              <span className="bg-gradient-to-r from-[#3b82f6] via-[#60a5fa] to-[#39ffa5] bg-clip-text text-transparent">
                Opportunity Vault
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-white/70 text-lg">
              All your saved business ideas, opportunities, products, services, and market insights — in one immersive place.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-10">
            <StatCard icon={Bookmark} label="Total Saved" value={stats.total} accent="#60a5fa" delay={0.1} />
            <StatCard icon={TrendingUp} label="High Potential" value={stats.high} accent="#39ffa5" delay={0.2} />
            <StatCard icon={Loader} label="In Progress" value={stats.progress} accent="#fbbf24" delay={0.3} />
            <StatCard icon={CheckCircle2} label="Implemented" value={stats.done} accent="#3b82f6" delay={0.4} />
            <StatCard icon={DollarSign} label="Revenue Potential" value={stats.rev} prefix="$" suffix="K" accent="#39ffa5" delay={0.5} />
          </div>
        </section>

        {/* FILTERS */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((c) => (
              <button key={c} onClick={() => setCat(c)}
                className={`text-xs px-3.5 py-2 rounded-full border transition ${
                  cat === c ? "bg-[#39ffa5] text-black border-[#39ffa5] neon-glow" : "glass text-white/70 hover:text-white"
                }`}>{c === "All" ? "All Ideas" : `${c} Ideas`}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <div className="flex items-center gap-2 text-xs text-white/60 flex-wrap">
              <Filter className="w-3.5 h-3.5" /> Risk:
              {["All", "Low", "Medium", "High"].map((r) => (
                <button key={r} onClick={() => setRisk(r)}
                  className={`px-2.5 py-1 rounded-md border transition ${risk === r ? "bg-[#39ffa5]/20 border-[#39ffa5]/50 text-[#39ffa5]" : "glass border-transparent"}`}>{r}</button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-white/40">Sort:</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as any)}
                className="bg-black/60 border border-white/10 rounded-md px-2 py-1.5 text-white/90 focus:outline-none focus:ring-1 focus:ring-[#39ffa5]/40">
                {SORTS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </section>

        {/* GRID */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-display font-semibold">
              Saved Ideas <span className="text-sm text-white/40 font-normal">({filtered.length})</span>
            </h2>
            <button onClick={() => setNewOpen(true)} className="text-xs glass px-3 py-1.5 rounded-lg flex items-center gap-1.5 hover:bg-[#39ffa5]/10 transition">
              <Plus className="w-3.5 h-3.5 text-[#39ffa5]" /> New Idea
            </button>
          </div>
          {filtered.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center text-white/50">
              No ideas match your filters. <button onClick={() => { setQuery(""); setCat("All"); setRisk("All"); }} className="text-[#39ffa5] underline">Clear all</button>
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <AnimatePresence>
                {filtered.map((i, idx) => (
                  <IdeaCard key={i.id} idea={i} delay={Math.min(idx * 0.05, 0.4)}
                    onOpen={() => setOpenId(i.id)}
                    onStar={() => { update(i.id, { starred: !i.starred }); push(i.starred ? "Unstarred" : "Starred"); }}
                    onPin={() => { update(i.id, { pinned: !i.pinned }); push(i.pinned ? "Unpinned" : "Pinned to top"); }}
                    onDelete={() => remove(i.id)}
                    onArchive={() => { remove(i.id); push("Archived"); }}
                    onShare={() => push("Share link copied")}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </section>

        {/* AI RECOMMENDATIONS */}
        <section>
          <div className="flex items-end justify-between mb-5">
            <div>
              <div className="text-xs uppercase tracking-wider text-[#39ffa5] mb-1">AI Recommendations</div>
              <h2 className="text-2xl font-display font-semibold">Recommended Based on Your Saved Ideas</h2>
            </div>
            <button className="text-xs text-white/60 hover:text-white flex items-center gap-1">View all <ChevronRight className="w-3.5 h-3.5" /></button>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-3 -mx-6 px-6 snap-x">
            {["Similar Opportunities", "Related Markets", "Complementary Services", "Expansion Suggestions", "Competitor Gaps", "Future Predictions"].map((t, i) => (
              <motion.div key={t} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                whileHover={{ y: -4 }} transition={{ delay: i * 0.05 }}
                onClick={() => push(`Opening ${t}`)}
                className="snap-start min-w-[280px] glass rounded-2xl p-5 hover:border-[#39ffa5]/40 transition cursor-pointer">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3b82f6]/30 to-[#39ffa5]/30 flex items-center justify-center mb-4">
                  <Sparkles className="w-4 h-4 text-[#39ffa5]" />
                </div>
                <div className="text-sm font-semibold mb-1">{t}</div>
                <p className="text-xs text-white/60 leading-relaxed mb-4">Curated by VanoX AI based on patterns across your vault and current market signals.</p>
                <div className="text-xs text-[#39ffa5] flex items-center gap-1">Explore <ArrowUpRight className="w-3 h-3" /></div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* REVENUE DASHBOARD */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 glass rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl bg-[#39ffa5]/10" />
            <div className="relative">
              <div className="text-xs uppercase tracking-wider text-white/60 mb-1">Revenue Opportunity</div>
              <h3 className="text-2xl font-display font-semibold mb-6">Total Potential <span className="text-[#39ffa5]">${(stats.rev / 1000).toFixed(2)}M / year</span></h3>
              <div className="h-48 flex items-end gap-2">
                {[40, 55, 35, 70, 60, 85, 75, 95, 80, 100, 90, 110].map((h, i) => (
                  <motion.div key={i} initial={{ height: 0 }} whileInView={{ height: `${h}%` }} viewport={{ once: true }}
                    whileHover={{ scaleY: 1.05 }}
                    transition={{ delay: i * 0.05, duration: 0.8 }}
                    className="flex-1 rounded-t-md bg-gradient-to-t from-[#3b82f6] to-[#39ffa5] opacity-80 hover:opacity-100 origin-bottom transition cursor-pointer" />
                ))}
              </div>
              <div className="flex justify-between text-[10px] text-white/40 mt-2">
                {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m) => <span key={m}>{m}</span>)}
              </div>
            </div>
          </div>
          <div className="space-y-4">
            {[
              { l: "Est. Monthly Growth", v: "+24.6%", c: "#39ffa5" },
              { l: "Quick Win Opportunities", v: `${ideas.filter(i => i.tags.includes("Quick Win")).length} ideas`, c: "#fbbf24" },
              { l: "Long-Term Opportunities", v: `${ideas.filter(i => i.tags.includes("Long-Term Growth")).length} ideas`, c: "#60a5fa" },
            ].map((s) => (
              <motion.div key={s.l} whileHover={{ y: -3 }} className="glass rounded-2xl p-5 cursor-pointer">
                <div className="text-xs text-white/50 mb-1">{s.l}</div>
                <div className="text-2xl font-display font-semibold" style={{ color: s.c }}>{s.v}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* COLLECTIONS */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-display font-semibold flex items-center gap-2"><Pin className="w-4 h-4 text-[#39ffa5]" /> Pinned Collections</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { n: "Restaurant Ideas", c: 12, g: "from-orange-500/30 to-red-500/10" },
              { n: "Marketing Ideas", c: 18, g: "from-purple-500/30 to-pink-500/10" },
              { n: "Expansion Plans", c: 7, g: "from-blue-500/30 to-cyan-500/10" },
              { n: "Future Projects", c: 24, g: "from-emerald-500/30 to-green-500/10" },
            ].map((col) => (
              <motion.div key={col.n} whileHover={{ y: -4 }} onClick={() => push(`Opened ${col.n}`)}
                className={`glass rounded-2xl p-5 bg-gradient-to-br ${col.g} cursor-pointer`}>
                <div className="text-3xl font-display font-bold mb-1">{col.c}</div>
                <div className="text-sm text-white/80">{col.n}</div>
                <div className="mt-4 flex items-center gap-1 text-xs text-[#39ffa5]">Open <ChevronRight className="w-3 h-3" /></div>
              </motion.div>
            ))}
          </div>
        </section>

        <footer className="text-center text-xs text-white/40 pt-10 pb-6">
          VanoX AI · Predict. Plan. Profit. — © 2026
        </footer>
      </main>

      <DetailsDrawer idea={opened} onClose={() => setOpenId(null)} onUpdate={update} toast={push} />
      <FloatingAI open={aiOpen} setOpen={setAiOpen} />
      <NewIdeaModal open={newOpen} onClose={() => setNewOpen(false)} onCreate={(i) => { setIdeas((arr) => [i, ...arr]); push("Idea created"); }} />
      <Toasts toasts={toasts} />
    </div>
  );
}
