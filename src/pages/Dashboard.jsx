import { useNavigate } from "react-router-dom";
import {
  Image as ImageIcon, Play, AudioLines, Link2, QrCode, Box, Clock,
  Check, Info, ArrowRight, ArrowUp, Mountain, Film, Mic, Globe,
} from "lucide-react";
import "./Dashboard.css";

// TEMP mock data. Later this comes from the backend (GET /stats, GET /history).
const STATS = [
  { cls: "s1", value: 124, label: "Images Analyzed", change: "12%", icon: ImageIcon, line: "M0 38l25-6 20 3 20-12 15 5 20-18" },
  { cls: "s2", value: 87, label: "Videos Analyzed", change: "8%", icon: Play, line: "M0 38l25-8 20 4 20-12 15 4 20-16" },
  { cls: "s3", value: 65, label: "Audios Analyzed", change: "10%", icon: AudioLines, line: "M0 36l25-8 20 6 20-14 15 6 20-16" },
  { cls: "s4", value: 52, label: "URLs Scanned", change: "7%", icon: Link2, line: "M0 36l25-4 20 3 20-16 15 6 20-14" },
];

const TOOLS = [
  { cls: "t1", title: "Image Forensics", desc: "Check image authenticity and detect manipulation.", btn: "Analyze", to: "/image", icon: ImageIcon, ghost: Mountain },
  { cls: "t2", title: "Video Forensics", desc: "Detect deepfakes and video tampering.", btn: "Analyze", to: "/video", icon: Play, ghost: Film },
  { cls: "t3", title: "Audio Analysis", desc: "Verify audio content and detect AI voices.", btn: "Analyze", to: "/audio", icon: AudioLines, ghost: Mic },
  { cls: "t4", title: "URL Analysis", desc: "Check suspicious URLs and assess risk.", btn: "Scan", to: "/url", icon: Link2, ghost: Globe },
  { cls: "t5", title: "QR Code Verification", desc: "Scan and verify QR codes.", btn: "Verify", to: "/url", icon: QrCode, ghost: QrCode },
];

const RECENT = [
  { ok: true, text: "Image Analysis Completed – 98% Authentic", time: "2 mins ago" },
  { ok: false, text: "Video Analysis Completed – Possible Deepfake (12%)", time: "5 mins ago" },
  { ok: true, text: "URL Scanned – Safe", time: "8 mins ago" },
];

const USER_NAME = "Priyanka";

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="dash">
      <section className="hero">
        <h2>Welcome back, <span>{USER_NAME}!</span></h2>
        <p>Analyze media and verify its authenticity with advanced AI and forensic tools.</p>
        <button type="button" className="btn" onClick={() => navigate("/forensics")}>
          Start Analysis <ArrowRight size={18} />
        </button>
        <div className="art" aria-hidden="true">
          <svg viewBox="0 0 700 250" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
            <rect x="40" y="55" width="110" height="80" rx="8" fill="#1b5df0" stroke="#7fc2ff" strokeWidth="3" transform="rotate(-14 95 95)" />
            <path d="M55 125l30-35 20 20 20-25 25 35z" fill="#bfe0ff" transform="rotate(-14 95 95)" />
            <rect x="160" y="22" width="80" height="60" rx="8" fill="#2b6cf5" stroke="#7fc2ff" strokeWidth="3" transform="rotate(10 200 52)" />
            <path d="M190 40l24 14-24 14z" fill="#fff" transform="rotate(10 200 52)" />
            <rect x="190" y="135" width="60" height="50" rx="8" fill="#2b6cf5" stroke="#7fc2ff" strokeWidth="3" />
            <path d="M210 150l20 10-20 10z" fill="#fff" />
            <path d="M270 195l25-135a10 10 0 0 1 10-8h200a10 10 0 0 1 10 8l25 135z" fill="#0a2e86" stroke="#6bb6ff" strokeWidth="4" />
            <path d="M255 195h360l-8 18H262z" fill="#2c5bd0" stroke="#6bb6ff" strokeWidth="3" />
            <path d="M400 70l55 18v35c0 28-22 45-55 58-33-13-55-30-55-58V88z" fill="#1a63ff" stroke="#bfe6ff" strokeWidth="5" strokeLinejoin="round" />
            <path d="M375 125l20 20 38-42" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="585" cy="85" r="52" fill="#0d3aa8" stroke="#6bb6ff" strokeWidth="7" />
            <circle cx="585" cy="85" r="40" fill="#3b8bff55" />
            <path d="M565 100q0-30 20-30t20 30M572 105q0-20 13-20t13 20M580 110q0-10 5-10t5 10" fill="none" stroke="#dff1ff" strokeWidth="3" />
            <path d="M545 125l-30 40" stroke="#6bb6ff" strokeWidth="12" strokeLinecap="round" />
          </svg>
        </div>
        <div className="lbl">Detect Deepfakes &amp; Manipulation with AI</div>
      </section>

      <section className="stats">
        {STATS.map(({ cls, value, label, change, icon: Icon, line }) => (
          <div key={label} className={`st ${cls}`}>
            <div className="ic"><Icon size={cls === "s3" ? 42 : 30} /></div>
            <div><b>{value}</b><small>{label}</small></div>
            <em><ArrowUp size={12} /> {change}</em>
            <svg className="sp" viewBox="0 0 100 40"><path d={line} /></svg>
          </div>
        ))}
      </section>

      <div className="sh">
        <Box size={28} /> Forensic Tools
        <a href="/forensics" onClick={(e) => { e.preventDefault(); navigate("/forensics"); }}>
          View All <ArrowRight size={16} />
        </a>
      </div>
      <section className="tools">
        {TOOLS.map(({ cls, title, desc, btn, to, icon: Icon, ghost: Ghost }) => (
          <div key={title} className={`tl ${cls}`}>
            <Ghost className="ghost" aria-hidden="true" />
            <div className="ic"><Icon size={cls === "t3" || cls === "t4" || cls === "t5" ? 56 : 40} strokeWidth={cls === "t5" ? 1.5 : 2} /></div>
            <h3>{title}</h3>
            <p>{desc}</p>
            <button type="button" className="b" onClick={() => navigate(to)}>
              {btn} <ArrowRight size={16} />
            </button>
          </div>
        ))}
      </section>

      <section className="bot">
        <div className="rc">
          <h4>
            <Clock size={26} /> Recent Activity
            <a href="/history" onClick={(e) => { e.preventDefault(); navigate("/history"); }}>
              View All <ArrowRight size={16} />
            </a>
          </h4>
          <ul>
            {RECENT.map((r) => (
              <li key={r.text}>
                <i className={r.ok ? "" : "in"}>{r.ok ? <Check size={15} strokeWidth={3} /> : <Info size={15} strokeWidth={3} />}</i>
                {r.text}
                <span>{r.time}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="pr">
          <svg className="wave" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 40C60 10 120 60 200 30S340 10 400 25" fill="none" stroke="#3b8bff" strokeWidth="3" />
            <path d="M0 48C70 20 130 62 210 38S340 20 400 35" fill="none" stroke="#7fc2ff" strokeWidth="2" opacity=".6" />
          </svg>
          <svg className="s" viewBox="0 0 100 114" aria-hidden="true">
            <path d="M50 4L8 18v34c0 30 18 52 42 60 24-8 42-30 42-60V18z" fill="#0b2a78" stroke="#28e6c8" strokeWidth="7" strokeLinejoin="round" />
            <path d="M30 58l14 14 28-30" fill="none" stroke="#28e6c8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div><h5>Your Data. Our Priority.</h5><p>Secure • Reliable • AI-Powered</p></div>
        </div>
      </section>
    </div>
  );
}
