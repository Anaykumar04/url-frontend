import React, { useState, useEffect } from "react";
import QRCode from "react-qr-code";
import { motion, AnimatePresence } from "motion/react";
import {
  Link2,
  TrendingUp,
  QrCode,
  Globe,
  Lock,
  Code2,
  Plus,
  Trash2,
  Copy,
  Check,
  Search,
  Filter,
  ArrowLeft,
  Activity,
  LogOut,
  ChevronRight,
  ExternalLink,
  Laptop,
  Smartphone,
  CheckCircle2,
  Key,
  CreditCard,
  Settings,
  X,
  Sparkles,
  Download,
  Terminal,
} from "lucide-react";
import {
  Link,
  GlobalAnalytics,
  UserData
} from "../types";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

interface DashboardProps {
  user: UserData;
  links: Link[];
  analytics: GlobalAnalytics | null;
  onShorten: (url: string, customAlias: string, aiEnabled: boolean, password?: string, customDomain?: string) => Promise<Link>;
  onDeleteLink: (id: string) => Promise<void>;
  onNavigateToLanding: () => void;
  refreshData: () => Promise<void>;
  onLogout: () => void;
}

type SidebarTab = "dashboard" | "links" | "analytics" | "qr" | "api" | "billing" | "settings";

const getQrUrl = (linkId: string, customDomain?: string) => {
  if (customDomain) return `https://${customDomain}/s/${linkId}`;
  const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
  const baseOrigin = isLocal ? "https://url-frontend-two.vercel.app" : window.location.origin;
  return `${baseOrigin}/s/${linkId}`;
};

export default function Dashboard({
  user,
  links,
  analytics,
  onShorten,
  onDeleteLink,
  onNavigateToLanding,
  refreshData,
  onLogout
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCriteria, setFilterCriteria] = useState<"all" | "clicks" | "password" | "custom_domain">("all");

  // Create Link Modal inside dashboard
  const [createOpen, setCreateOpen] = useState(false);
  const [inputUrl, setInputUrl] = useState("");
  const [customAlias, setCustomAlias] = useState("");
  const [aiEnabled, setAiEnabled] = useState(true);
  const [customDomain, setCustomDomain] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successLink, setSuccessLink] = useState<Link | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  // QR Viewer Modal
  const [selectedQrLink, setSelectedQrLink] = useState<Link | null>(null);

  // Copy success triggers
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tokenCopied, setTokenCopied] = useState(false);

  // Handle link creation from console modal
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl) return;
    setErrorMsg("");
    setSuccessLink(null);
    setSubmitting(true);

    try {
      const res = await onShorten(inputUrl, customAlias, aiEnabled, password, customDomain);
      setSuccessLink(res);
      setInputUrl("");
      setCustomAlias("");
      setPassword("");
      setCustomDomain("");
      // Refresh list
      await refreshData();
    } catch (err: any) {
      setErrorMsg(err.message || "Alias already taken or invalid URL.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    const fullUrl = text.startsWith("http") ? text : `${window.location.origin}${text}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to permanently delete this shortened link?")) {
      await onDeleteLink(id);
    }
  };

  // Filter links list
  const filteredLinks = links.filter((link) => {
    const matchesSearch =
      link.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.originalUrl.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.title.toLowerCase().includes(searchQuery.toLowerCase());

    if (filterCriteria === "clicks") return matchesSearch && link.clicks > 0;
    if (filterCriteria === "password") return matchesSearch && !!link.password;
    if (filterCriteria === "custom_domain") return matchesSearch && !!link.customDomain;
    return matchesSearch;
  });

  // Color lists for charts
  const CHART_COLORS = ["#7C3AED", "#A855F7", "#3B82F6", "#06B6D4", "#F59E0B", "#22C55E", "#EF4444"];

  // Helper stats
  const totalClicks = analytics?.totalClicks ?? 0;
  const avgCtr = links.length > 0 ? Math.round((totalClicks / links.length) * 100) / 100 : 0;
  const activeDomains = links.reduce((acc, curr) => {
    if (curr.customDomain && !acc.includes(curr.customDomain)) {
      acc.push(curr.customDomain);
    }
    return acc;
  }, ["short.url"] as string[]);

  return (
    <div id="dashboard-workspace" className="min-h-screen bg-slate-50 flex text-slate-700 overflow-x-hidden select-none">
      
      {/* SIDEBAR NAVIGATION PANEL */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-200 bg-slate-50 p-6 justify-between shrink-0">
        <div className="space-y-8">
          {/* Logo brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={onNavigateToLanding}>
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-secondary p-2 flex items-center justify-center glow-purple">
              <Link2 className="text-slate-900 h-4.5 w-4.5 stroke-[2.5]" />
            </div>
            <span className="text-lg font-black text-slate-900 tracking-tight">URL Shortener</span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 text-left">
            <span className="text-[10px] text-slate-500 font-mono tracking-widest font-bold uppercase block px-3 mb-2.5">
              Workspace
            </span>
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "dashboard" ? "bg-brand-primary/10 text-slate-900 border-l-2 border-brand-primary" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Activity className="h-4 w-4" />
              <span>Console Overview</span>
            </button>

            <button
              onClick={() => setActiveTab("links")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "links" ? "bg-brand-primary/10 text-slate-900 border-l-2 border-brand-primary" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Link2 className="h-4 w-4" />
              <span>Branded Links</span>
              <span className="ml-auto bg-slate-50 px-2 py-0.5 rounded text-[10px] text-slate-700 font-mono font-bold">
                {links.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("analytics")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "analytics" ? "bg-brand-primary/10 text-slate-900 border-l-2 border-brand-primary" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <TrendingUp className="h-4 w-4" />
              <span>Deep Analytics</span>
            </button>

            <button
              onClick={() => setActiveTab("qr")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "qr" ? "bg-brand-primary/10 text-slate-900 border-l-2 border-brand-primary" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <QrCode className="h-4 w-4" />
              <span>Vector QR codes</span>
            </button>

            <span className="text-[10px] text-slate-500 font-mono tracking-widest font-bold uppercase block px-3 pt-6 mb-2.5">
              Developers & Org
            </span>

            <button
              onClick={() => setActiveTab("api")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "api" ? "bg-brand-primary/10 text-slate-900 border-l-2 border-brand-primary" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Code2 className="h-4 w-4" />
              <span>Developer API</span>
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "settings" ? "bg-brand-primary/10 text-slate-900 border-l-2 border-brand-primary" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        {/* User Account / Signout */}
        <div className="pt-6 border-t border-slate-200 text-left flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center font-black text-sm text-slate-900 shadow-sm shadow-purple-500/20">
              {user.email.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-slate-900 truncate" title={user.email}>{user.email}</span>
              <span className="text-[11px] font-medium text-slate-500 truncate">
                {user.role} · <span className="text-brand-primary">Free Tier</span>
              </span>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all shrink-0"
            title="Sign Out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>

      {/* MAIN DATA VIEW AREA */}
      <main className="flex-1 min-h-screen bg-slate-50 flex flex-col overflow-y-auto">
        
        {/* TOP WORKSPACE HEADER BAR */}
        <header className="h-16 border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between bg-white/40 backdrop-blur">
          <div className="flex items-center gap-4">
            {/* Mobile Sidebar Trigger/Go back */}
            <button
              onClick={onNavigateToLanding}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 transition-all font-semibold md:hidden"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <h2 className="hidden sm:block text-sm font-bold text-slate-900 uppercase font-mono tracking-wider">
              {activeTab} Workspace Node
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick shorten button */}
            <button
              onClick={() => setCreateOpen(true)}
              className="bg-brand-primary hover:opacity-95 text-slate-900 rounded-xl px-4 py-2 text-xs font-bold flex items-center gap-1.5 transition-all shadow shadow-purple-500/10 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Shorten URL</span>
            </button>

            <span className="h-4 w-px bg-slate-100" />

            {/* Platform connection state */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-ping" />
              <span className="font-mono text-[9px] font-bold">API ACTIVE</span>
            </div>
          </div>
        </header>

        {/* CONTAINER WORKSPACE TAB CONTENT PANEL */}
        <div className="p-6 sm:p-8 flex-1 space-y-8">
          
          {/* TAB 1: CONSOLE OVERVIEW */}
          {activeTab === "dashboard" && (
            <div className="space-y-8">
              
              {/* Aggregated Quick Metrics cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Metric 1 */}
                <div className="glass-card rounded-[24px] border border-slate-200 p-5.5 text-left relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/5 rounded-full filter blur-xl" />
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold block mb-1">Created Links</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-3xl font-black text-slate-900">{links.length}</span>
                    <span className="text-[10px] text-slate-500 font-mono">active</span>
                  </div>
                </div>

                {/* Metric 2 */}
                <div className="glass-card rounded-[24px] border border-slate-200 p-5.5 text-left relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-brand-secondary/5 rounded-full filter blur-xl animate-pulse" />
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold block mb-1">Total click-throughs</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-3xl font-black text-slate-900">{totalClicks}</span>
                    <span className="text-green-400 text-xs font-mono font-bold">+100% real</span>
                  </div>
                </div>

                {/* Metric 3 */}
                <div className="glass-card rounded-[24px] border border-slate-200 p-5.5 text-left relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-brand-blue/5 rounded-full filter blur-xl" />
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold block mb-1">Average clicks/link</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-3xl font-black text-slate-900">{avgCtr}</span>
                    <span className="text-slate-500 text-[10px] font-mono">clicks</span>
                  </div>
                </div>

                {/* Metric 4 */}
                <div className="glass-card rounded-[24px] border border-slate-200 p-5.5 text-left relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-brand-cyan/5 rounded-full filter blur-xl" />
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold block mb-1">Registered Domains</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-3xl font-black text-slate-900">{activeDomains.length}</span>
                    <span className="text-slate-500 text-[10px] font-mono">domains</span>
                  </div>
                </div>

              </div>

              {/* Core Analytics Line Chart */}
              <div className="glass-card rounded-[28px] border border-slate-200 p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <div className="text-left">
                    <span className="text-xs text-slate-500 font-mono tracking-widest font-bold uppercase block">Interactive Telemetry Graph</span>
                    <h3 className="text-xl font-bold text-slate-900 mt-1">Aggregated click conversions over time</h3>
                  </div>
                  <div className="text-[11px] bg-slate-50 border border-slate-200 rounded-full p-1.5 flex gap-1 font-mono">
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-primary text-slate-900 font-bold">14-Day View</span>
                  </div>
                </div>

                <div className="h-64 w-full">
                  {analytics && analytics.clicksOverTime.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics.clicksOverTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorConsClicks" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} />
                        <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                        <Tooltip contentStyle={{ background: "#0B1120", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", fontSize: "11px", color: "white" }} />
                        <Area type="monotone" dataKey="count" stroke="#a855f7" strokeWidth={3} fillOpacity={1} fill="url(#colorConsClicks)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-500 font-mono text-sm">
                      [ No aggregate clicks recorded yet. Shorten a link and visit it to trigger analytics! ]
                    </div>
                  )}
                </div>
              </div>

              {/* Dual Column: Top Countries & Recent Activity links list */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left: Country distribution pie */}
                <div className="lg:col-span-5 glass-card rounded-[28px] border border-slate-200 p-6 flex flex-col justify-between">
                  <div className="text-left mb-6">
                    <span className="text-xs text-slate-500 font-mono tracking-widest font-bold uppercase block">Demographics map</span>
                    <h3 className="text-lg font-bold text-slate-900 mt-1">Countries breakdown</h3>
                  </div>

                  <div className="h-56 w-full flex items-center justify-center relative">
                    {analytics && analytics.countries.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={analytics.countries}
                            dataKey="count"
                            nameKey="country"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            fill="#8884d8"
                            label={({ name }) => name as string}
                          >
                            {analytics.countries.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ background: "#0B1120", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", fontSize: "11px", color: "white" }} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-slate-500 font-mono text-xs">
                        [ No demographic coordinates recorded yet ]
                      </div>
                    )}
                  </div>

                  {/* Top list details of country counts */}
                  <div className="space-y-2 mt-4 max-h-[140px] overflow-y-auto">
                    {analytics && analytics.countries.slice(0, 4).map((c, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs text-slate-700">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} />
                          <span className="font-bold">{c.country}</span>
                        </div>
                        <span className="font-mono text-slate-500">{c.count} clicks</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Recent shortened links list */}
                <div className="lg:col-span-7 glass-card rounded-[28px] border border-slate-200 p-6 flex flex-col justify-between">
                  <div className="flex justify-between items-center mb-6">
                    <div className="text-left">
                      <span className="text-xs text-slate-500 font-mono tracking-widest font-bold uppercase block">Command Inventory</span>
                      <h3 className="text-lg font-bold text-slate-900 mt-1">Recently Created Link nodes</h3>
                    </div>
                    <button
                      onClick={() => setActiveTab("links")}
                      className="text-xs text-brand-secondary hover:text-slate-900 font-bold flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <span>Manage All</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Links display rows */}
                  <div className="space-y-3.5 flex-1 max-h-[340px] overflow-y-auto">
                    {links.slice(0, 4).map((link) => (
                      <div
                        key={link.id}
                        className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 text-left flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-slate-900 font-mono">/s/{link.id}</span>
                            <span className="text-[10px] bg-brand-primary/15 text-brand-secondary border border-brand-primary/20 px-1.5 py-0.2 rounded font-semibold font-mono">
                              {link.clicks} clicks
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 truncate max-w-sm">{link.title}</p>
                          <span className="text-[10px] text-slate-500 truncate block font-mono">{link.originalUrl}</span>
                          <span className="text-[10px] text-slate-400 block font-mono mt-0.5">
                            Created: {new Date(link.createdAt).toLocaleString()}
                          </span>
                        </div>

                        {/* Quick action copies */}
                        <div className="flex items-center gap-2 w-full sm:w-auto self-end sm:self-center shrink-0">
                          <button
                            onClick={() => handleCopy(link.id, link.shortUrl)}
                            className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 p-2 rounded-xl transition-all cursor-pointer"
                            title="Copy link"
                          >
                            {copiedId === link.id ? <Check className="h-4 w-4 text-brand-secondary" /> : <Copy className="h-4 w-4" />}
                          </button>
                          
                          <a
                            href={link.shortUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 p-2 rounded-xl transition-all cursor-pointer"
                            title="Visit redirect"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>

                          <button
                            onClick={() => setSelectedQrLink(link)}
                            className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 p-2 rounded-xl transition-all cursor-pointer"
                            title="QR Code"
                          >
                            <QrCode className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: BRANDED LINKS MANAGEMENT */}
          {activeTab === "links" && (
            <div className="space-y-6">
              
              {/* Filter controls bar */}
              <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
                
                {/* Search input */}
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search links, title, slugs or tags..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-brand-primary"
                  />
                </div>

                {/* Criteria selectors */}
                <div className="flex items-center gap-2 self-start md:self-auto overflow-x-auto">
                  <div className="flex items-center bg-slate-50 border border-slate-200 rounded-2xl p-1 shrink-0">
                    <button
                      onClick={() => setFilterCriteria("all")}
                      className={`px-3 py-1.5 text-xs rounded-xl font-semibold transition-all cursor-pointer ${
                        filterCriteria === "all" ? "bg-brand-primary text-slate-900" : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      All Links
                    </button>
                    <button
                      onClick={() => setFilterCriteria("clicks")}
                      className={`px-3 py-1.5 text-xs rounded-xl font-semibold transition-all cursor-pointer ${
                        filterCriteria === "clicks" ? "bg-brand-primary text-slate-900" : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      Active Clicks
                    </button>
                    <button
                      onClick={() => setFilterCriteria("password")}
                      className={`px-3 py-1.5 text-xs rounded-xl font-semibold transition-all cursor-pointer ${
                        filterCriteria === "password" ? "bg-brand-primary text-slate-900" : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      Password Protected
                    </button>
                    <button
                      onClick={() => setFilterCriteria("custom_domain")}
                      className={`px-3 py-1.5 text-xs rounded-xl font-semibold transition-all cursor-pointer ${
                        filterCriteria === "custom_domain" ? "bg-brand-primary text-slate-900" : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      Branded Domains
                    </button>
                  </div>
                </div>

              </div>

              {/* Main links list tree */}
              <div className="space-y-4">
                {filteredLinks.length > 0 ? (
                  filteredLinks.map((link) => (
                    <div
                      key={link.id}
                      className="glass-card rounded-3xl border border-slate-200 p-5.5 text-left flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
                    >
                      {/* Left info area */}
                      <div className="space-y-2 flex-1 min-w-0 text-left">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-base font-black text-slate-900 font-mono">
                            /s/{link.id}
                          </h4>
                          
                          {/* Tags */}
                          {link.customDomain && (
                            <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-semibold font-mono">
                              {link.customDomain}
                            </span>
                          )}

                          {link.password && (
                            <span className="text-[10px] bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-2 py-0.5 rounded-full font-semibold font-mono flex items-center gap-1">
                              <Lock className="h-3 w-3" /> Password Secure
                            </span>
                          )}

                          <span className="text-[10px] bg-slate-50 text-slate-500 border border-slate-200 px-2 py-0.5 rounded-full font-mono">
                            {link.clicks} clicks
                          </span>
                        </div>

                        <span className="text-sm font-bold text-slate-200 block line-clamp-1">
                          {link.title}
                        </span>
                        
                        <p className="text-xs text-slate-500 line-clamp-1 leading-relaxed">
                          {link.description}
                        </p>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-[11px] text-slate-500 font-mono mt-1">
                          <span className="truncate max-w-sm hover:text-slate-500" title={link.originalUrl}>
                            {link.originalUrl}
                          </span>
                          <span className="hidden sm:inline text-slate-300">•</span>
                          <span className="text-slate-400">
                            Created: {new Date(link.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Right Action columns */}
                      <div className="flex flex-wrap items-center gap-3 self-end lg:self-center shrink-0 w-full lg:w-auto justify-end border-t border-slate-200 pt-4 lg:border-t-0 lg:pt-0">
                        {/* Open real redirect test link */}
                        <a
                          href={link.shortUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => setTimeout(() => refreshData(), 500)} // auto refresh stats after clicks
                          className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                          title="Test real-time redirection and increment metrics"
                        >
                          <span>Test Redirect</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>

                        <button
                          onClick={() => handleCopy(link.id, link.shortUrl)}
                          className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 p-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          {copiedId === link.id ? (
                            <>
                              <Check className="h-4 w-4 text-brand-secondary" />
                              <span className="text-xs font-bold text-slate-900">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" />
                              <span className="text-xs">Copy</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => setSelectedQrLink(link)}
                          className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 p-2.5 rounded-xl transition-all cursor-pointer"
                          title="Generate high resolution QR"
                        >
                          <QrCode className="h-4 w-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(link.id)}
                          className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 p-2.5 rounded-xl transition-all cursor-pointer"
                          title="Delete link permanently"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                    </div>
                  ))
                ) : (
                  <div className="glass-card rounded-[28px] border border-slate-200 py-12 text-center text-slate-500 font-mono text-sm space-y-2">
                    <Search className="h-8 w-8 text-slate-600 mx-auto block mb-2" />
                    <span>No link nodes matching criteria found</span>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 3: DEEP ANALYTICS REPORT */}
          {activeTab === "analytics" && (
            <div className="space-y-8">
              
              {/* Metric Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                <div className="glass-card rounded-[24px] border border-slate-200 p-5">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold block mb-1">CUMULATIVE clicks</span>
                  <span className="text-3xl font-black text-slate-900 block mt-1">{totalClicks}</span>
                </div>
                <div className="glass-card rounded-[24px] border border-slate-200 p-5">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold block mb-1">AVERAGE LINK conversion</span>
                  <span className="text-3xl font-black text-slate-900 block mt-1">{avgCtr}</span>
                </div>
                <div className="glass-card rounded-[24px] border border-slate-200 p-5">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold block mb-1">Registered redirects</span>
                  <span className="text-3xl font-black text-slate-900 block mt-1">{links.length} URLs</span>
                </div>
              </div>

              {/* Graphs Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                
                {/* Geolocation distribution table */}
                <div className="lg:col-span-6 glass-card rounded-[28px] border border-slate-200 p-6 flex flex-col justify-between text-left">
                  <div className="mb-6">
                    <span className="text-xs text-slate-500 font-mono tracking-widest font-bold uppercase block">Demographics</span>
                    <h3 className="text-lg font-bold text-slate-900 mt-1">Countries breakdown</h3>
                  </div>

                  <div className="h-52 w-full flex items-center justify-center">
                    {analytics && analytics.countries.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics.countries} layout="vertical">
                          <XAxis type="number" stroke="#475569" fontSize={10} hide />
                          <YAxis type="category" dataKey="country" stroke="#e2e8f0" fontSize={10} width={30} tickLine={false} />
                          <Tooltip contentStyle={{ background: "#0B1120", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", fontSize: "11px", color: "white" }} />
                          <Bar dataKey="count" fill="#7C3AED" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <span className="text-slate-500 text-xs font-mono">[ No country coordinates logged ]</span>
                    )}
                  </div>
                </div>

                {/* Browsers distribution pie */}
                <div className="lg:col-span-6 glass-card rounded-[28px] border border-slate-200 p-6 flex flex-col justify-between text-left">
                  <div className="mb-6">
                    <span className="text-xs text-slate-500 font-mono tracking-widest font-bold uppercase block">Browser Engines</span>
                    <h3 className="text-lg font-bold text-slate-900 mt-1">Chrome, Safari & Safari Engines</h3>
                  </div>

                  <div className="h-52 w-full flex items-center justify-center">
                    {analytics && analytics.browsers.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={analytics.browsers}
                            dataKey="count"
                            nameKey="browser"
                            cx="50%"
                            cy="50%"
                            outerRadius={75}
                            fill="#8884d8"
                            label={({ name }) => name as string}
                          >
                            {analytics.browsers.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ background: "#0B1120", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", fontSize: "11px", color: "white" }} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <span className="text-slate-500 text-xs font-mono">[ No browser data logged ]</span>
                    )}
                  </div>
                </div>

              </div>

              {/* Referrers & OS distribution logs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left">
                
                {/* Referrers list */}
                <div className="glass-card rounded-[28px] border border-slate-200 p-6">
                  <h4 className="text-sm font-black text-slate-900 font-mono uppercase tracking-wider mb-4 text-slate-500">
                    Active Campaign Channels
                  </h4>
                  <div className="space-y-3.5">
                    {analytics && analytics.referrers.length > 0 ? (
                      analytics.referrers.map((ref, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs">
                          <span className="font-bold text-slate-700">{ref.referrer}</span>
                          <span className="font-mono text-slate-500">{ref.count} redirects</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-slate-500 text-xs font-mono block py-4">[ No referrers logged yet ]</span>
                    )}
                  </div>
                </div>

                {/* OS list */}
                <div className="glass-card rounded-[28px] border border-slate-200 p-6">
                  <h4 className="text-sm font-black text-slate-900 font-mono uppercase tracking-wider mb-4 text-slate-500">
                    Visitor Operating Systems
                  </h4>
                  <div className="space-y-3.5">
                    {analytics && analytics.os.length > 0 ? (
                      analytics.os.map((os, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs">
                          <span className="font-bold text-slate-700">{os.os}</span>
                          <span className="font-mono text-slate-500">{os.count} redirects</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-slate-500 text-xs font-mono block py-4">[ No OS telemetry logged yet ]</span>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 4: VECTOR QR CODE BUILDER */}
          {activeTab === "qr" && (
            <div className="space-y-6 text-left max-w-4xl">
              <div className="text-left mb-6">
                <span className="text-xs text-slate-500 font-mono tracking-widest font-bold uppercase block">Asset Exports</span>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">Branded QR Code Nodes</h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Every link shortened in your account automatically generates a fully customized QR code, downloadable in high-resolution PNG or SVG vectors.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
                <div className="glass-card rounded-[28px] border border-slate-200 p-6 flex flex-col items-center justify-center min-h-[300px]">
                  <div className="h-36 w-36 bg-white p-2 rounded-2xl flex items-center justify-center shadow-2xl">
                    <QRCode 
                      value={links && links.length > 0 
                        ? getQrUrl(links[0].id, links[0].customDomain)
                        : "https://url-frontend-two.vercel.app"
                      } 
                      style={{ height: "auto", maxWidth: "100%", width: "100%" }} 
                    />
                  </div>
                  <div className="flex gap-2.5 mt-8 w-full max-w-xs">
                    <button 
                      onClick={() => {
                        if (links && links.length > 0) {
                          window.open(`/api/v1/qr/${links[0].id}/qr`, "_blank");
                        }
                      }}
                      className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl py-3 font-semibold text-xs flex items-center justify-center gap-1 transition-all cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" /> SVG Vector
                    </button>
                    <button 
                      onClick={() => {
                        if (links && links.length > 0) {
                          window.open(`/api/v1/qr/${links[0].id}/qr`, "_blank");
                        }
                      }}
                      className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl py-3 font-semibold text-xs flex items-center justify-center gap-1 transition-all cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" /> PNG 1K Image
                    </button>
                  </div>
                </div>

                <div className="glass-card rounded-[28px] border border-slate-200 p-6 space-y-6 flex flex-col justify-between">
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 uppercase font-mono tracking-wider text-slate-500">QR Parameters</h4>
                    
                    <div>
                      <label className="text-xs text-slate-500 block mb-1.5 font-semibold">Center Brand Logo:</label>
                      <select className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 w-full text-xs text-slate-900 focus:outline-none">
                        <option>Default Branded Logo</option>
                        <option>Stripe Payment Logo</option>
                        <option>Linear Track Logo</option>
                        <option>Personal Upload</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-slate-500 block mb-1.5 font-semibold">Foreground Dots Style:</label>
                      <select className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 w-full text-xs text-slate-900 focus:outline-none">
                        <option>Perfect Square (Classic)</option>
                        <option>Smooth Dots (Rounded)</option>
                        <option>Sleek Linear Grids</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-slate-500 block mb-1.5 font-semibold">Output Dimension Resolution:</label>
                      <select className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 w-full text-xs text-slate-900 focus:outline-none">
                        <option>1000px x 1000px (SaaS print-ready)</option>
                        <option>500px x 500px (Standard web)</option>
                        <option>Vector (Infinity scale)</option>
                      </select>
                    </div>
                  </div>

                  <span className="text-[10px] text-slate-500 italic font-mono">[ Parameters mapped dynamically to shortened links list ]</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: DEVELOPER REST API DOCUMENTATION */}
          {activeTab === "api" && (
            <div className="space-y-8 text-left max-w-4xl">
              <div className="text-left">
                <span className="text-xs text-slate-500 font-mono tracking-widest font-bold uppercase block">Integrations</span>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">REST API Credentials</h3>
                <p className="text-xs text-slate-500 mt-2">
                  Generate programmatic redirect links, custom passwords, and tags. Programmed endpoints resolve in less than 15 milliseconds globally.
                </p>
              </div>

              {/* Secret tokens panel */}
              <div className="glass-card rounded-[24px] border border-slate-200 p-6 text-left space-y-4">
                <div className="flex items-center gap-2 text-brand-secondary font-bold text-xs uppercase tracking-wider font-mono">
                  <Key className="h-4 w-4" /> Personal API Token
                </div>
                
                <div className="flex items-center justify-between gap-4 bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <span className="font-mono text-xs text-slate-500 select-all truncate">
                    {user?.apiKey || "No API Key found. Please re-login."}
                  </span>
                  
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(user?.apiKey || "");
                      setTokenCopied(true);
                      setTimeout(() => setTokenCopied(false), 2000);
                    }}
                    className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs px-3 py-1.5 rounded-lg transition-all cursor-pointer shrink-0"
                  >
                    {tokenCopied ? "Copied!" : "Copy Token"}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 font-mono leading-relaxed">
                  WARNING: Keep your credentials secure. Exposure of secret tokens could let third parties manipulate your redirect URLs.
                </p>
              </div>

              {/* Programmatic request codes display */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-xs uppercase tracking-wider font-mono">
                  <Terminal className="h-4 w-4" /> CLI Curl Request Sample
                </div>
                
                <div className="bg-white border border-slate-200 rounded-2xl p-5 text-slate-700 font-mono text-xs overflow-x-auto">
                  <pre>
                    <code>{`curl -X POST https://api.short.url/v1/links \\
  -H "Authorization: Bearer ${user?.apiKey || "YOUR_API_KEY"}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "originalUrl": "https://stripe.com/payments",
    "customAlias": "stripe-checkout",
    "aiEnabled": true
  }'`}</code>
                  </pre>
                </div>
              </div>

            </div>
          )}

          {/* TAB 7: WORKSPACE SETTINGS */}
          {activeTab === "settings" && (
            <div className="space-y-8 text-left max-w-4xl">
              <div className="text-left">
                <span className="text-xs text-slate-500 font-mono tracking-widest font-bold uppercase block">Configuration</span>
                <h3 className="text-slate-900 font-medium text-lg mb-1">{user.role === 'admin' ? "All Active Links" : "My Active Links"}</h3>
              </div>

              <div className="glass-card rounded-[28px] border border-slate-200 p-6 space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 uppercase font-mono tracking-wider text-slate-500 mb-4">Workspace Identity</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-500 block mb-1.5 font-semibold">Workspace Title:</label>
                      <input
                        type="text"
                        defaultValue="John Doe's Org"
                        className="bg-slate-50 border border-slate-200 rounded-xl p-3 w-full text-xs text-slate-900 focus:outline-none focus:border-brand-primary"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-500 block mb-1.5 font-semibold">Corporate Email Address:</label>
                      <input
                        type="email"
                        defaultValue="johndoe@personal.com"
                        className="bg-slate-50 border border-slate-200 rounded-xl p-3 w-full text-xs text-slate-900 focus:outline-none focus:border-brand-primary"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-200">
                  <h4 className="text-sm font-bold text-slate-900 uppercase font-mono tracking-wider text-slate-500 mb-4">Redirect Rules</h4>
                  
                  <div className="space-y-4">
                    <label className="flex items-center gap-3 cursor-pointer select-none">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-9 h-5 bg-slate-100 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-primary relative" />
                      <span className="text-xs font-semibold text-slate-700">Allow search engine bots indexing redirect targets</span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer select-none">
                      <input type="checkbox" className="sr-only peer" />
                      <div className="w-9 h-5 bg-slate-100 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-primary relative" />
                      <span className="text-xs font-semibold text-slate-700">Force HTTPS on all custom subdomains automatically</span>
                    </label>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-200 flex justify-end gap-3">
                  <button className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold px-4 py-2.5 rounded-xl text-slate-700 hover:text-slate-900 transition-all cursor-pointer">
                    Cancel
                  </button>
                  <button className="bg-brand-primary hover:opacity-95 text-xs font-bold px-5 py-2.5 rounded-xl text-slate-900 transition-all cursor-pointer">
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* MODAL 1: CREATE SHORT LINK DRAWER */}
      <AnimatePresence>
        {createOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card border border-slate-200 rounded-[28px] w-full max-w-lg p-6 overflow-hidden relative shadow-2xl glow-purple"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-5">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-brand-secondary animate-pulse" />
                  <h3 className="text-base font-bold text-slate-900 uppercase font-mono tracking-wider">Shorten New Link</h3>
                </div>
                <button
                  onClick={() => {
                    setCreateOpen(false);
                    setSuccessLink(null);
                    setErrorMsg("");
                  }}
                  className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-all"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Form Content */}
              {!successLink ? (
                <form onSubmit={handleCreateSubmit} className="space-y-4 text-left">
                  <div>
                    <label className="text-xs text-slate-500 block mb-1.5 font-bold">Long destination URL (required):</label>
                    <input
                      type="url"
                      required
                      placeholder="e.g. https://github.com/my-org/my-project/actions"
                      value={inputUrl}
                      onChange={(e) => setInputUrl(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl p-3 w-full text-xs text-slate-900 placeholder-slate-500 focus:outline-none focus:border-brand-primary"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-500 block mb-1.5 font-bold">Custom Alias (optional):</label>
                      <input
                        type="text"
                        placeholder="e.g. actions-ci"
                        value={customAlias}
                        onChange={(e) => setCustomAlias(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-xl p-3 w-full text-xs text-slate-900 placeholder-slate-500 focus:outline-none focus:border-brand-primary"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-500 block mb-1.5 font-bold">Domain (optional):</label>
                      <select
                        value={customDomain}
                        onChange={(e) => setCustomDomain(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-xl p-3 w-full text-xs text-slate-900 focus:outline-none focus:border-brand-primary"
                      >
                        <option value="">short.url</option>
                        <option value="checkout.short.url">checkout.short.url</option>
                        <option value="mybrand.link">mybrand.link</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-500 block mb-1.5 font-bold">Access Passcode Challenge (optional):</label>
                    <input
                      type="password"
                      placeholder="Blank for public redirects"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl p-3 w-full text-xs text-slate-900 placeholder-slate-500 focus:outline-none focus:border-brand-primary"
                    />
                  </div>

                  <div className="pt-2">
                    <label className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={aiEnabled}
                        onChange={(e) => setAiEnabled(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-100 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-primary relative animate-pulse" />
                      <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                        🪄 Gemini AI smart alias, title & description
                      </span>
                    </label>
                  </div>

                  {errorMsg && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-semibold">
                      {errorMsg}
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-200 flex justify-end gap-3.5">
                    <button
                      type="button"
                      onClick={() => setCreateOpen(false)}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs px-4 py-2.5 text-slate-700 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="bg-brand-primary text-slate-900 rounded-xl text-xs px-5 py-2.5 font-bold transition-all disabled:opacity-40"
                    >
                      {submitting ? "Shortening..." : "Shorten URL"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-5 text-left">
                  <div className="p-3.5 bg-brand-primary/10 border border-brand-primary/20 rounded-2xl flex items-center gap-2.5 text-brand-secondary text-xs font-bold">
                    <CheckCircle2 className="h-5 w-5" /> Link created successfully!
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold font-mono">Branded path</span>
                    <a
                      href={successLink.shortUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-base font-black text-slate-900 hover:text-brand-secondary flex items-center gap-1"
                    >
                      <span className="truncate">{successLink.customDomain || "urlshortener.co"}{successLink.shortUrl}</span> <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  </div>

                  <div className="h-40 w-40 bg-white p-3 rounded-2xl mx-auto flex items-center justify-center shadow-lg border border-slate-100">
                    <QRCode 
                      value={getQrUrl(successLink.id, successLink.customDomain)} 
                      style={{ height: "auto", maxWidth: "100%", width: "100%" }} 
                    />
                  </div>
                  <div className="flex justify-center pt-1">
                    <button
                      onClick={() => window.open(`/api/v1/qr/${successLink.id}/qr`, "_blank")}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg px-3 py-1.5 font-semibold text-xs flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Download className="h-3 w-3" /> Download High-Res PNG
                    </button>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold font-mono">Original Destination URL</span>
                    <span className="text-xs text-slate-500 block truncate">{successLink.originalUrl}</span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold font-mono">AI generated metadata title</span>
                    <span className="text-xs text-slate-700 block">{successLink.title}</span>
                  </div>

                  <div className="pt-4 border-t border-slate-200 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setCreateOpen(false);
                        setSuccessLink(null);
                      }}
                      className="bg-brand-primary text-slate-900 text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
                    >
                      Done Workspace
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: QR CODE VIEWER MODAL */}
      <AnimatePresence>
        {selectedQrLink && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card border border-slate-200 rounded-[28px] w-full max-w-sm p-6 overflow-hidden relative shadow-2xl text-center space-y-6 glow-purple"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider text-slate-500">QR Code</h3>
                <button
                  onClick={() => setSelectedQrLink(null)}
                  className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-all"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* QR Block */}
              <div className="h-44 w-44 bg-white p-3.5 rounded-2xl mx-auto flex items-center justify-center shadow-xl">
                <QRCode 
                  value={getQrUrl(selectedQrLink.id, selectedQrLink.customDomain)} 
                  style={{ height: "auto", maxWidth: "100%", width: "100%" }} 
                />
              </div>

              {/* Meta */}
              <div className="text-xs space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Mapped Shortcode</span>
                <span className="text-sm font-black text-slate-900 font-mono">{selectedQrLink.shortUrl}</span>
                <span className="text-[10px] text-slate-500 block line-clamp-1 truncate max-w-xs">{selectedQrLink.title}</span>
              </div>
              <div className="pt-2">
                <button
                  onClick={() => window.open(`/api/v1/qr/${selectedQrLink.id}/qr`, "_blank")}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-2.5 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Download className="h-3.5 w-3.5" /> Download High-Res PNG
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
