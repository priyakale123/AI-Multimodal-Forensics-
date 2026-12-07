import { useEffect, useRef, useState } from "react";
import {
  Upload, X, ScanSearch, ShieldCheck, AlertTriangle, FileVideo, Check,
  ScanFace, Smile, Activity, Package, FileText, Download, RotateCcw,
  Share2, History,
} from "lucide-react";
import "./VideoAnalysis.css";

const STEPS = [
  "Extracting frames",
  "Detecting faces",
  "Running CNN + LSTM model",
  "Generating report",
];

// TEMP mock result. Replace with the response of your model API later.
const MOCK = {
  score: 87,
  frames: 1260,
  scanTime: "14.2s",
  model: "CNN + LSTM v2.1",
  scores: [
    { label: "Face consistency", value: 34, icon: ScanFace },
    { label: "Lip-sync", value: 41, icon: Smile },
    { label: "Temporal artifacts", value: 78, icon: Activity },
    { label: "Compression", value: 62, icon: Package },
    { label: "Metadata", value: 70, icon: FileText },
  ],
  findings: [
    { tone: "bad", title: "Face boundary blending", text: "Edge pixels around the face do not match the neck region." },
    { tone: "bad", title: "Unnatural blink pattern", text: "No blinks were detected for a long stretch of the video." },
    { tone: "warn", title: "Lip movement lags the audio", text: "Mouth motion is slightly behind the speech." },
    { tone: "good", title: "Metadata looks consistent", text: "No editing software tags were found." },
  ],
  flagged: [
    { at: 0.12, score: 92 }, { at: 0.31, score: 89 }, { at: 0.58, score: 61 },
    { at: 0.66, score: 74 }, { at: 0.8, score: 94 }, { at: 0.9, score: 88 },
  ],
  series: [8,9,10,12,40,86,92,60,22,12,10,11,14,45,80,88,52,18,12,10,9,11,24,48,61,52,20,10,9,10,13,30,78,94,70,30,14,10,9,8,8],
};

const fmtTime = (s) => {
  if (!Number.isFinite(s)) return "0:00";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

const verdictOf = (s) =>
  s >= 70
    ? { label: "Possible deepfake", tone: "bad", note: "High confidence. Review the flagged frames." }
    : s >= 40
    ? { label: "Suspicious", tone: "warn", note: "Some signs of manipulation were found." }
    : { label: "Likely authentic", tone: "good", note: "No strong signs of manipulation." };

const toneOfScore = (v) => (v < 45 ? "bad" : v < 65 ? "warn" : "good");

const chartPath = (series) =>
  series
    .map((v, i) => `${i === 0 ? "M" : "L"}${((i * 800) / (series.length - 1)).toFixed(1)} ${(110 - v * 0.95).toFixed(1)}`)
    .join(" ");

export default function VideoAnalysis() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [duration, setDuration] = useState(null);
  const [error, setError] = useState("");
  const [stage, setStage] = useState("upload"); // upload | analyzing | result
  const [step, setStep] = useState(0);
  const [time, setTime] = useState(0);
  const [analyzedAt, setAnalyzedAt] = useState("");
  const [frames, setFrames] = useState({});
  const videoRef = useRef(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  useEffect(() => {
    if (stage !== "analyzing") return undefined;
    const id = setInterval(() => setStep((s) => s + 1), 1100);
    return () => clearInterval(id);
  }, [stage]);

  useEffect(() => {
    if (stage === "analyzing" && step >= STEPS.length) {
      setAnalyzedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      setStage("result");
    }
  }, [stage, step]);

    // Capture a real frame of the uploaded video for every flagged moment.
  useEffect(() => {
    if (stage !== "result" || !preview || !duration) return undefined;
    let cancelled = false;
    const vid = document.createElement("video");
    vid.src = preview;
    vid.muted = true;
    vid.preload = "auto";

    const grab = async () => {
      try {
        await new Promise((res) => { vid.onloadeddata = res; vid.onerror = res; });
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const out = {};
        for (const f of MOCK.flagged) {
          if (cancelled) return;
          await new Promise((res) => {
            vid.onseeked = res;
            vid.currentTime = Math.min(f.at * duration, duration - 0.05);
          });
          canvas.width = 320;
          canvas.height = Math.round((320 * (vid.videoHeight || 180)) / (vid.videoWidth || 320));
          ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
          out[f.at] = canvas.toDataURL("image/jpeg", 0.7);
          if (!cancelled) setFrames({ ...out });
        }
      } catch {
        /* keep the icon placeholders if a frame can't be captured */
      }
    };
    grab();

    return () => {
      cancelled = true;
      vid.removeAttribute("src");
      vid.load();
    };
  }, [stage, preview, duration]);

  const handleFile = (selected) => {
    setError("");
    setDuration(null);
    if (!selected) return;

    const allowed = ["video/mp4", "video/webm", "video/quicktime"];
    if (!allowed.includes(selected.type)) {
      setError("Please upload an MP4, WEBM or MOV video.");
      return;
    }
    if (selected.size > 100 * 1024 * 1024) {
      setError("Video size must be less than 100 MB.");
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const reset = () => {
    setFile(null);
    setPreview("");
    setDuration(null);
    setError("");
    setStage("upload");
    setStep(0);
    setTime(0);
    setFrames({});
  };

  const startAnalysis = () => {
    setStep(0);
    setStage("analyzing");
  };

  const seekTo = (fraction) => {
    const v = videoRef.current;
    if (v && duration) {
      v.currentTime = fraction * duration;
      v.play().catch(() => {});
    }
  };

  const shareSummary = () => {
    const v = verdictOf(MOCK.score);
    navigator.clipboard
      ?.writeText(`${file?.name}: ${v.label} (${MOCK.score}%)`)
      .catch(() => {});
  };

  const verdict = verdictOf(MOCK.score);
  const current = stage === "upload" ? 1 : stage === "analyzing" ? 2 : 3;
  const dash = (MOCK.score / 100) * 439.8;
  const playheadX = duration ? (time / duration) * 800 : 0;
  const line = chartPath(MOCK.series);

  const player = (extra) => (
    <video
      key={preview}
      ref={videoRef}
      className="vf-video"
      src={preview}
      controls={stage !== "analyzing"}
      muted={stage === "analyzing"}
      onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
      {...extra}
    >
      Your browser does not support video playback.
    </video>
  );

  return (
    <div className="video-page">
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <linearGradient id="vf-gT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c3d9ff" /><stop offset="1" stopColor="#6a9bff" /></linearGradient>
          <linearGradient id="vf-gL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5c88f5" /><stop offset="1" stopColor="#2a49b8" /></linearGradient>
          <linearGradient id="vf-gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f4fc4" /><stop offset="1" stopColor="#14206a" /></linearGradient>
          <linearGradient id="vf-gSh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8fd0ff" /><stop offset=".5" stopColor="#2f6bff" /><stop offset="1" stopColor="#1a2fa0" /></linearGradient>
          <linearGradient id="vf-gPl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c4b0ff" /><stop offset="1" stopColor="#5b3fe0" /></linearGradient>
        </defs>
      </svg>
      <div className="vf-bg" aria-hidden="true">
  <span className="a1" />
  <span className="a2" />
  <span className="a3" />
  <span className="a4" />
  <span className="grid" />
  <span className="beam" />
  <span className="dots" />
</div>

      <div className="vf-in">
        <div className="vf-crumbs">
          <span>Dashboard / Forensic Tools / <b>Video Forensics</b></span>
          <button type="button" className="vf-btn"><History size={16} /> Analysis history</button>
        </div>

        <section className="vf-banner">
          <div className="vf-banner-text">
            <h1 className="vf-title">Video Forensics</h1>
            <p>Detect deepfakes, face swaps and frame tampering with a CNN + LSTM model, then review every flagged moment.</p>
            <div className="vf-chips">
              <span><ShieldCheck size={14} /> Deepfake detection</span>
              <span><ScanSearch size={14} /> Frame-by-frame scan</span>
              <span><FileText size={14} /> PDF report</span>
            </div>
          </div>

          <svg className="vf-art" viewBox="0 0 270 150" aria-hidden="true">
            <g className="vf-fl"><polygon points="60,28 98,47 60,66 22,47" fill="url(#vf-gT)" /><polygon points="22,47 60,66 60,110 22,91" fill="url(#vf-gL)" /><polygon points="98,47 60,66 60,110 98,91" fill="url(#vf-gR)" /></g>
            <g className="vf-fl vf-d2"><path d="M148 14 L190 29 V68 C190 95 172 112 148 122 C124 112 106 95 106 68 V29 Z" fill="url(#vf-gSh)" stroke="#bfe6ff" strokeWidth="2.5" /><path d="M148 20 L120 31 V68 C120 88 130 102 148 112Z" fill="#fff" opacity=".18" /><path d="M127 66 L142 82 L170 50" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></g>
            <g className="vf-fl vf-d3" transform="translate(205 20) rotate(12)"><rect width="58" height="44" rx="10" fill="url(#vf-gPl)" stroke="#e1d6ff" strokeWidth="1.5" /><rect x="3" y="3" width="52" height="16" rx="8" fill="#fff" opacity=".2" /><path d="M23 12 L41 22 L23 32Z" fill="#fff" /></g>
          </svg>

          <ol className="vf-stepper">
            {["Upload", "Analyze", "Report"].map((label, i) => {
              const n = i + 1;
              const state = n < current ? "done" : n === current ? "now" : "todo";
              return (
                <li key={label} className={`vf-step ${state}`}>
                  <span className="vf-ico">{state === "done" ? <Check size={16} /> : n}</span>
                  {label}
                </li>
              );
            })}
          </ol>
        </section>

        {stage === "upload" && (
          <section className="vf-card">
            <div className="vf-head">
              <h3 className="vf-h3">Upload video</h3>
              <span className="vf-muted">Maximum file size: 100 MB</span>
            </div>

            {!preview ? (
              <label className="vf-drop">
                <input
                  type="file"
                  accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
                  hidden
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
                <div className="vf-up-ico"><Upload size={28} /></div>
                <h3>Drag and drop your video here</h3>
                <p>or click to browse files</p>
                <span className="vf-types">MP4 · WEBM · MOV</span>
              </label>
            ) : (
              <div>
                <div className="vf-file">
                  <span><FileVideo size={18} /> {file?.name}</span>
                  <button type="button" onClick={reset} aria-label="Remove video"><X size={18} /></button>
                </div>
                {player()}
                <div className="vf-meta">
                  <span>Size: {(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                  <span>Format: {file.type.split("/")[1].toUpperCase()}</span>
                  <span>Duration: {fmtTime(duration)}</span>
                </div>
              </div>
            )}

            {error && <p className="vf-error"><AlertTriangle size={16} /> {error}</p>}

            <div className="vf-actions">
              <button type="button" className="vf-btn" onClick={reset} disabled={!file}>Reset</button>
              <button type="button" className="vf-btn primary" onClick={startAnalysis} disabled={!file}>
                <ScanSearch size={16} /> Analyze video
              </button>
            </div>
          </section>
        )}

        {stage === "analyzing" && (
          <section className="vf-card vf-analyzing">
            <div className="vf-stage">
              {player()}
              <span className="vf-scan" />
            </div>
            <div className="vf-progress">
              <h3 className="vf-h3">Analyzing {file?.name}</h3>
              <div className="vf-bar"><i style={{ width: `${Math.min(100, (step / STEPS.length) * 100)}%` }} /></div>
              <ul>
                {STEPS.map((label, i) => (
                  <li key={label} className={i < step ? "done" : i === step ? "now" : ""}>
                    <span className="vf-ico">{i < step ? <Check size={14} /> : i + 1}</span>
                    {label}
                  </li>
                ))}
              </ul>
              <div className="vf-actions">
  <button type="button" className="vf-btn" onClick={reset}>
    <X size={16} /> Cancel
  </button>
</div>
            </div>
          </section>
        )}

        {stage === "result" && (
          <>
            <div className="vf-row vf-r-main">
              <section className="vf-card">
                <div className="vf-head">
                  <h3 className="vf-h3">{file?.name}</h3>
                  <span className="vf-muted">{fmtTime(duration)} · {file?.type.split("/")[1].toUpperCase()}</span>
                </div>
                {player()}
                <h4 className="vf-sub">Manipulation probability over time</h4>
                <svg viewBox="0 0 800 120" preserveAspectRatio="none" className="vf-chart" role="img" aria-label="Manipulation probability across the video">
                  <line x1="0" x2="800" y1="55" y2="55" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="6 5" />
                  <path className="vf-area" d={`${line} L800 110 L0 110Z`} fill="#ef444444" />
                  <path className="vf-line" pathLength="1000" d={line} fill="none" stroke="#ef4444" strokeWidth="2.5" />
                  <line x1={playheadX} x2={playheadX} y1="0" y2="110" stroke="#fff" strokeWidth="2" />
                </svg>
                <div className="vf-axis"><span>0:00</span><span className="warn">Threshold 50%</span><span>{fmtTime(duration)}</span></div>
              </section>

              <section className={`vf-card vf-verdict tone-${verdict.tone}`}>
                <span className="vf-muted vf-self-start">Verdict</span>
                <svg width="170" height="170" viewBox="0 0 170 170" role="img" aria-label={`${MOCK.score} percent deepfake probability`}>
                  <circle cx="85" cy="85" r="70" fill="none" stroke="#12307a" strokeWidth="14" />
                  <circle className="vf-ring" cx="85" cy="85" r="80" fill="none" stroke="var(--c)" strokeOpacity=".6" strokeWidth="1.5" strokeDasharray="3 7" />
                  <circle className="vf-gauge" cx="85" cy="85" r="70" fill="none" stroke="var(--c)" strokeWidth="14" strokeLinecap="round" strokeDasharray={`${dash} 440`} transform="rotate(-90 85 85)" />
                  <text x="85" y="88" textAnchor="middle" fontSize="38" fontWeight="800" fill="#e8efff">{MOCK.score}%</text>
                  <text x="85" y="110" textAnchor="middle" fontSize="12" fill="#a9b9de">deepfake probability</text>
                </svg>
                <div className="vf-vlabel">{verdict.label}</div>
                <div className="vf-muted">{verdict.note}</div>
                <div className="vf-stats">
                  <div><b>{MOCK.frames.toLocaleString()}</b><span>Frames</span></div>
                  <div><b>{MOCK.flagged.length}</b><span>Flagged</span></div>
                  <div><b>{MOCK.scanTime}</b><span>Scan time</span></div>
                </div>
              </section>
            </div>

            <div className="vf-row vf-r-scores">
              {MOCK.scores.map(({ label, value, icon: Icon }) => (
                <div key={label} className={`vf-card vf-score tone-${toneOfScore(value)}`}>
                  <div className="vf-score-top"><span className="vf-ico"><Icon size={18} /></span><span className="vf-muted">{label}</span></div>
                  <div className="vf-big">{value}%</div>
                  <div className="vf-bar"><i style={{ width: `${value}%` }} /></div>
                </div>
              ))}
            </div>

            <div className="vf-row vf-r-two">
              <section className="vf-card">
                <h3 className="vf-h3">Key findings</h3>
                {MOCK.findings.map((f) => (
                  <div key={f.title} className={`vf-find tone-${f.tone}`}>
                    <span className="vf-dot" />
                    <div><b>{f.title}.</b> {f.text}</div>
                  </div>
                ))}
              </section>

              <section className="vf-card">
                <div className="vf-head">
                  <h3 className="vf-h3">Flagged frames</h3>
                  <span className="vf-muted">Click a frame to jump to it</span>
                </div>
                <div className="vf-thumbs">
                  {MOCK.flagged.map((f) => (
                    <button
                      key={f.at}
                      type="button"
                      className={`vf-thumb tone-${f.score >= 80 ? "bad" : "warn"}`}
                      onClick={() => seekTo(f.at)}
                    >
                      <span className="vf-th">
  {frames[f.at] ? (
    <img src={frames[f.at]} alt={`Flagged frame at ${fmtTime(f.at * (duration || 0))}`} />
  ) : (
    <ScanFace size={34} />
  )}
</span>
                      <span className="vf-tm"><span>{fmtTime(f.at * (duration || 0))}</span><b>{f.score}%</b></span>
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <div className="vf-row vf-r-two">
              <section className="vf-card">
                <h3 className="vf-h3">File details</h3>
                <div className="vf-md"><span>File name</span><span>{file?.name}</span></div>
                <div className="vf-md"><span>Size</span><span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span></div>
                <div className="vf-md"><span>Duration</span><span>{fmtTime(duration)}</span></div>
                <div className="vf-md"><span>Model</span><span>{MOCK.model}</span></div>
                <div className="vf-md"><span>Analyzed</span><span>Today, {analyzedAt}</span></div>
              </section>

              <section className="vf-card vf-next">
                <div>
                  <h3 className="vf-h3">Recommended next steps</h3>
                  <p>Treat this video as unverified. Compare it with the original source, check where it was first published, and attach the report if you share your findings.</p>
                </div>
                <div className="vf-actions">
                  <button type="button" className="vf-btn" onClick={reset}><RotateCcw size={16} /> Analyze another video</button>
                  <button type="button" className="vf-btn" onClick={shareSummary}><Share2 size={16} /> Share summary</button>
                  <button type="button" className="vf-btn primary" onClick={() => window.print()}><Download size={16} /> Download report</button>
                </div>
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  );
}