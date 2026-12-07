
import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import {
   House,LayoutDashboard, Briefcase, History, FileText, Settings, Headphones,
  LogOut, ChevronDown, Menu, Sun, Moon, User,
} from "lucide-react";
import logo from "../assets/logo.svg";
import "./Layout.css";

const USER_NAME = "Priyanka";

const TOOL_LINKS = [
  { to: "/image", label: "Image Forensics" },
  { to: "/video", label: "Video Forensics" },
  { to: "/audio", label: "Audio Analysis" },
  { to: "/url", label: "URL / QR Analysis" },
  { to: "/forensics", label: "All Tools" },
];

const MAIN_LINKS = [
  { to: "/history", label: "Analysis History", icon: History },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/help", label: "Help & Support", icon: Headphones },
];

const linkCls = ({ isActive }) => "sidebar-link" + (isActive ? " active" : "");

export default function Layout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const onToolPage = TOOL_LINKS.some((t) => t.to === pathname);
  const [toolsOpen, setToolsOpen] = useState(onToolPage);
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  return (
    <div className="app-shell">
      <aside className={"sidebar" + (collapsed ? " collapsed" : "")}>
        <div className="sidebar-brand">
          <img src={logo} alt="MediaGuard AI logo" />
          <h1>MediaGuard <b>AI</b></h1>
          <p>Verify Media. Trust What You See.</p>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className={linkCls}>
            <House size={22} fill="currentColor" />
            <span>Dashboard</span>
          </NavLink>

          <button
            type="button"
            className={"sidebar-link" + (onToolPage ? " parent" : "")}
            onClick={() => setToolsOpen(!toolsOpen)}
            aria-expanded={toolsOpen}
          >
            <Briefcase size={22} />
            <span>Forensic Tools</span>
            <ChevronDown size={16} className={"chev" + (toolsOpen ? " up" : "")} />
          </button>
          {toolsOpen && (
            <div className="sidebar-sub">
              {TOOL_LINKS.map((t) => (
                <NavLink key={t.to} to={t.to} className={linkCls}>
                  {t.label}
                </NavLink>
              ))}
            </div>
          )}

          {MAIN_LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={linkCls}>
              <Icon size={22} />
              <span>{label}</span>
            </NavLink>
          ))}

          <button type="button" className="sidebar-link" onClick={() => navigate("/")}>
            <LogOut size={22} />
            <span>Logout</span>
          </button>
        </nav>

        <div className="sidebar-art" aria-hidden="true">
          <svg viewBox="0 0 100 114">
            <path d="M50 4L8 18v34c0 30 18 52 42 60 24-8 42-30 42-60V18z" fill="#0b2a78" stroke="#3fa9ff" strokeWidth="6" strokeLinejoin="round" />
            <rect x="30" y="52" width="40" height="30" rx="5" fill="#2f7bff" stroke="#9fd0ff" strokeWidth="3" />
            <path d="M38 52v-9a12 12 0 0 1 24 0v9" fill="none" stroke="#9fd0ff" strokeWidth="5" />
            <circle cx="50" cy="66" r="4" fill="#061a4a" />
          </svg>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <button type="button" className="icon-btn" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle menu">
            <Menu size={30} />
          </button>
          <div className="topbar-right">
            <div className="theme-switch">
              <Sun size={20} color="#ffc933" />
              <button
                type="button"
                className={"switch" + (theme === "dark" ? " on" : "")}
                onClick={toggleTheme}
                aria-label="Toggle dark mode"
              />
              <Moon size={18} color="#fff" />
            </div>
            <span className="avatar"><User size={22} /></span>
            <span className="user-name">{USER_NAME}</span>
            <ChevronDown size={16} />
          </div>
        </header>
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}