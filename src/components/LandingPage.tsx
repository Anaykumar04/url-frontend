import React, { useState, useEffect } from "react";
import QRCode from "react-qr-code";
import { motion, AnimatePresence } from "motion/react";
import {
  Link2,
  Sparkles,
  ArrowRight,
  Check,
  Copy,
  Plus,
  Play,
  QrCode,
  TrendingUp,
  Globe,
  Lock,
  Code2,
  ChevronDown,
  Github,
  Twitter,
  MessageSquare,
  Shield,
  Activity,
  Terminal,
  ExternalLink,
  Laptop,
  Smartphone,
  CheckCircle,
  Menu,
  X,
  Layers,
  FileCode,
  ChevronRight,
  HelpCircle,
  Clock,
} from "lucide-react";
import { Link, GlobalAnalytics } from "../types";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from "recharts";

interface LandingPageProps {
  links: Link[];
  analytics: GlobalAnalytics | null;
  onShorten: (url: string, customAlias: string, aiEnabled: boolean, password?: string) => Promise<Link>;
  onNavigateToDashboard: () => void;
}

export default function LandingPage({
  links,
  analytics,
  onShorten,
  onNavigateToDashboard,
}: LandingPageProps) {
  // Navigation Mobile Menu
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Shortener State
  const [inputUrl, setInputUrl] = useState("");
  const [customAlias, setCustomAlias] = useState("");
  const [aiEnabled, setAiEnabled] = useState(true);
  const [shortening, setShortening] = useState(false);
  const [shortenedResult, setShortenedResult] = useState<Link | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Code Panel State
  const [selectedLanguage, setSelectedLanguage] = useState<"node" | "python" | "go">("node");


  // FAQ Accordion state
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Floating Mockup active tab
  const [mockupTab, setMockupTab] = useState<"analytics" | "qr" | "devices">("analytics");

  // Handle hero shortening action
  const handleShortenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl) return;
    setErrorMsg("");
    setShortenedResult(null);
    setShortening(true);

    try {
      const res = await onShorten(inputUrl, customAlias, aiEnabled);
      setShortenedResult(res);
      setInputUrl("");
      setCustomAlias("");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to shorten URL. Please check input.");
    } finally {
      setShortening(false);
    }
  };

  const handleCopyLink = (text: string) => {
    const fullUrl = text.startsWith("http") ? text : `${window.location.origin}${text}`;
    navigator.clipboard.writeText(fullUrl);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // Predefined code blocks
  const apiCodeSnippets = {
    node: `// Node.js - ES Modules
import { URL Shortener } from "@urlshortener/sdk";

const swift = new URL Shortener({ apiKey: "sl_sec_8f921a9c..." });

const link = await swift.links.create({
  originalUrl: "https://stripe.com/payments",
  customAlias: "stripe-checkout",
  aiEnabled: true,
  password: "secure-password-123"
});

console.log(\`Short link created: \${link.shortUrl}\`);`,
    python: `# Python SDK
from urlshortener import URL Shortener

swift = URL Shortener(api_key="sl_sec_8f921a9c...")

link = swift.links.create(
    original_url="https://stripe.com/payments",
    custom_alias="stripe-checkout",
    ai_enabled=True,
    password="secure-password-123"
)

print(f"Short link created: {link.short_url}")`,
    go: `// Go SDK
package main

import (
    "context"
    "fmt"
    "github.com/urlshortener/urlshortener-go"
)

func main() {
    client := urlshortener.NewClient("sl_sec_8f921a9c...")
    
    link, _ := client.Links.Create(context.Background(), urlshortener.CreateLinkParams{
        OriginalURL: "https://stripe.com/payments",
        CustomAlias: "stripe-checkout",
        AIEnabled:   true,
    })

    fmt.Printf("Short link created: %s\\n", link.ShortURL)
}`,
  };

  const apiResponseSnippet = `{
  "id": "stripe-checkout",
  "originalUrl": "https://stripe.com/payments/checkout",
  "shortUrl": "/s/stripe-checkout",
  "title": "Stripe Checkout Integration Docs",
  "description": "Pre-built payment page optimized for conversion rates.",
  "createdAt": "2026-07-13T23:45:00.000Z",
  "clicks": 0,
  "aiUsed": true,
  "analytics": {
    "clicksOverTime": [],
    "countries": [],
    "browsers": []
  }
}`;

  const faqs = [
    {
      q: "How does the Real-Time Click Redirect tracking work?",
      a: "When a visitor opens a URL Shortener, our lightning-fast edge servers intercept the request, log precise anonymized visitor telemetry (geographic region, device form factor, referrer source, browser engine), and redirect them to your destination with less than 15ms overhead.",
    },
    {
      q: "What is the Smart AI Alias & Summary generator?",
      a: "Powered by Gemini 3.5 Flash, URL Shortener analyzes your destination URL to automatically generate incredibly elegant, brand-aligned custom URL slugs and page descriptions, sparing you from random letters or manually writing titles.",
    },
    {
      q: "Can I connect my own Custom Branded Domains?",
      a: "Absolutely. With our Professional and Enterprise plans, you can map multiple custom branded domains (e.g. yourbrand.co/link) complete with automatic SSL certificates generated instantly on our global CDN.",
    },
    {
      q: "Is it possible to password protect links or rotate destinations?",
      a: "Yes, you can secure any link with end-to-end password challenges or update the destination URL of any active shortcode dynamically without breaking your already printed QR codes or shared links.",
    },
    {
      q: "Does URL Shortener support programmatic enterprise API integrations?",
      a: "Yes. Every account tier includes developer credentials. Our RESTful JSON APIs and official SDKs make programmatic link shorteners, QR generation pipelines, and webhook triggers completely trivial to configure.",
    },
  ];

  // Dummy analytics for Right Hero Preview
  const previewChartData = [
    { date: "Mon", count: 240 },
    { date: "Tue", count: 320 },
    { date: "Wed", count: 290 },
    { date: "Thu", count: 480 },
    { date: "Fri", count: 560 },
    { date: "Sat", count: 410 },
    { date: "Sun", count: 620 },
  ];

  return (
    <div id="landing-container" className="aurora-mesh bg-grid-lines min-h-screen relative selection:bg-purple-500/30 selection:text-slate-900">
      {/* 01. PREMIUM NAVIGATION BAR */}
      <nav id="navbar" className="sticky top-0 z-50 glass-card border-b border-slate-200 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-secondary p-2.5 flex items-center justify-center glow-purple">
                <Link2 className="text-slate-900 h-5 w-5 stroke-[2.5]" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-1.5">
                URL Shortener <span className="text-[10px] bg-brand-primary/20 text-brand-secondary px-2 py-0.5 rounded-full border border-brand-primary/30">v2.0</span>
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center gap-8">
              <a href="#features" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Features</a>
              <a href="#showcase" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Showcase</a>
              <a href="#smart-analytics" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Analytics</a>
              <a href="#api" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">API</a>
              <a href="#faq" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">FAQ</a>
            </div>

            {/* Action Buttons */}
            <div className="hidden lg:flex items-center gap-4">
              <button
                onClick={onNavigateToDashboard}
                className="text-sm text-slate-700 hover:text-slate-900 font-medium px-4 py-2 hover:bg-slate-50 rounded-xl transition-all"
              >
                Log In
              </button>
              <button
                onClick={onNavigateToDashboard}
                className="relative group overflow-hidden rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-lg transition-all hover:scale-[1.02] hover:shadow-purple-500/25 flex items-center gap-2"
              >
                <span className="relative z-10">Launch Console</span>
                <ArrowRight className="h-4 w-4 relative z-10 transition-transform group-hover:translate-x-1" />
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-0 bg-gradient-to-r from-indigo-600 to-purple-600 transition-transform duration-300" />
              </button>
            </div>

            {/* Mobile menu button */}
            <div className="flex lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-all"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-slate-200 bg-slate-50/95 backdrop-blur-lg"
            >
              <div className="px-4 pt-2 pb-6 space-y-2">
                <a
                  href="#features"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-3 rounded-lg text-base font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-all"
                >
                  Features
                </a>
                <a
                  href="#showcase"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-3 rounded-lg text-base font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-all"
                >
                  Showcase
                </a>
                <a
                  href="#smart-analytics"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-3 rounded-lg text-base font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-all"
                >
                  Analytics
                </a>
                <a
                  href="#api"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-3 rounded-lg text-base font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-all"
                >
                  API
                </a>
                <a
                  href="#faq"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-3 rounded-lg text-base font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-all"
                >
                  FAQ
                </a>
                <div className="pt-4 flex flex-col gap-3">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigateToDashboard();
                    }}
                    className="w-full text-center py-3 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-all border border-slate-200"
                  >
                    Log In
                  </button>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigateToDashboard();
                    }}
                    className="w-full text-center py-3 rounded-xl text-base font-semibold text-slate-900 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all flex items-center justify-center gap-2"
                  >
                    Launch Console
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* 02. HERO SECTION */}
      <section id="hero" className="relative pt-12 pb-24 md:pt-20 md:pb-36 overflow-hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-8 text-left">
            {/* Trust badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-full px-4.5 py-1.5"
            >
              <Sparkles className="h-4 w-4 text-brand-secondary animate-pulse" />
              <span className="text-xs font-semibold text-slate-700 tracking-wide">
                Loved by <span className="text-slate-900 font-bold">100K+ developers</span> & enterprises
              </span>
            </motion.div>

            {/* Giant Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-6xl lg:text-[72px] font-black tracking-tight leading-none text-slate-900 text-gradient-purple"
            >
              Shorten Links.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary via-purple-400 to-brand-secondary">Share Everywhere.</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-base sm:text-lg md:text-xl text-slate-500 max-w-xl font-normal leading-relaxed"
            >
              Meet URL Shortener, the modern URL infrastructure. Build branded links, generate vector-perfect QR codes, and monitor real-time conversions.
            </motion.p>

            {/* URL INPUT & SHORTENER ENGINE CARD */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="glass-card border border-slate-200 rounded-3xl p-6 glow-purple relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-primary/10 rounded-full filter blur-2xl pointer-events-none" />
              
              <form onSubmit={handleShortenSubmit} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Link2 className="absolute left-4.5 top-1/2 -translate-y-1/2 text-slate-500 h-5 w-5" />
                    <input
                      type="url"
                      required
                      placeholder="Paste your long destination URL here..."
                      value={inputUrl}
                      onChange={(e) => setInputUrl(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-base text-slate-900 placeholder-slate-500 focus:outline-none focus:border-brand-primary/50 focus:ring-1 focus:ring-brand-primary/50 transition-all font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={shortening}
                    className="bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-90 text-slate-900 rounded-2xl px-8 py-4 text-base font-semibold shadow-lg shadow-purple-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {shortening ? (
                      <>
                        <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Shortening...</span>
                      </>
                    ) : (
                      <>
                        <span>Shorten Link</span>
                        <Sparkles className="h-4.5 w-4.5" />
                      </>
                    )}
                  </button>
                </div>

                {/* Advanced Quick Settings Toggles */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200">
                  <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={aiEnabled}
                        onChange={(e) => setAiEnabled(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-100 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-primary relative" />
                      <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-brand-secondary" /> Gemini AI smart alias & title
                      </span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Custom Domain:</span>
                    <select className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700 focus:outline-none">
                      <option className="bg-slate-50 text-slate-900">urlshortener.co</option>
                      <option className="bg-slate-50 text-slate-900">checkout.urlshortener.co</option>
                      <option className="bg-slate-50 text-slate-900">mybrand.link</option>
                    </select>
                  </div>
                </div>
              </form>

              {/* Success Result Showcase */}
              <AnimatePresence>
                {shortenedResult && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-6 p-4 rounded-2xl bg-brand-primary/10 border border-brand-primary/30 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-brand-secondary font-bold text-sm">
                        <CheckCircle className="h-4.5 w-4.5" />
                        <span>Link created successfully!</span>
                        {shortenedResult.customDomain && <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-900 font-mono">Custom Domain</span>}
                      </div>
                      {shortenedResult.password && (
                        <div className="flex items-center gap-1 text-[11px] bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-2 py-0.5 rounded-full font-mono">
                          <Lock className="h-3 w-3" /> Protected
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                      <div className="text-left">
                        <span className="text-xs text-slate-500 block">Short link path:</span>
                        <a
                          href={shortenedResult.shortUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-base font-bold text-slate-900 hover:text-brand-secondary flex items-center gap-1.5"
                        >
                          <span className="truncate">{shortenedResult.customDomain || "urlshortener.co"}{shortenedResult.shortUrl}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      </div>
                      
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button
                          onClick={() => handleCopyLink(shortenedResult.shortUrl)}
                          className="flex-1 sm:flex-none py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 font-semibold text-xs border border-slate-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {copySuccess ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-brand-secondary" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy Link</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-left text-slate-500">
                      <div>
                        <span className="text-slate-500 font-semibold block">AI generated Title:</span>
                        <span className="text-slate-200 line-clamp-1">{shortenedResult.title}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-semibold block">AI smart Description:</span>
                        <span className="text-slate-200 line-clamp-1">{shortenedResult.description}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Error messages */}
              <AnimatePresence>
                {errorMsg && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-semibold flex items-center gap-2"
                  >
                    <HelpCircle className="h-4.5 w-4.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Quick CTAs / Badges */}
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={onNavigateToDashboard}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-900 border border-slate-200 rounded-2xl px-6 py-3.5 text-sm font-semibold transition-all hover:scale-[1.01] active:scale-95 flex items-center gap-2 shrink-0 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-white" />
                  <span>Watch Demo Video</span>
                </button>
              </div>

              <div className="flex items-center gap-3 border-l border-slate-200 pl-6 text-slate-500 text-xs py-1">
                <div className="flex -space-x-2">
                  <div className="h-7 w-7 rounded-full bg-slate-800 border border-slate-950 flex items-center justify-center font-bold text-[9px] text-slate-900">JD</div>
                  <div className="h-7 w-7 rounded-full bg-slate-700 border border-slate-950 flex items-center justify-center font-bold text-[9px] text-slate-900">AM</div>
                  <div className="h-7 w-7 rounded-full bg-slate-600 border border-slate-950 flex items-center justify-center font-bold text-[9px] text-slate-900">SK</div>
                </div>
                <div>
                  <span className="font-bold text-slate-700 block">4.9/5 Rating</span>
                  <span>from 150+ Enterprise buyers</span>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Right Floating Dashboard Mockup */}
          <div className="lg:col-span-5 relative w-full flex justify-center">
            {/* Soft backdrop neon glows */}
            <div className="absolute -top-10 -left-10 w-72 h-72 bg-brand-primary/20 rounded-full filter blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 -right-10 w-72 h-72 bg-brand-secondary/15 rounded-full filter blur-3xl pointer-events-none animate-pulse" />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="w-full max-w-[420px] glass-card rounded-[32px] border border-slate-200 p-6 shadow-2xl glow-purple relative flex flex-col justify-between"
            >
              {/* Header inside mockup */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500/80" />
                  <div className="h-3 w-3 rounded-full bg-yellow-500/80" />
                  <div className="h-3 w-3 rounded-full bg-green-500/80" />
                </div>
                <div className="bg-slate-50 rounded-full py-1 px-3 border border-slate-200 flex items-center gap-1">
                  <span className="text-[10px] text-slate-500 font-mono">dashboard.urlshortener.co</span>
                </div>
                <div className="h-5 w-5 bg-slate-50 rounded flex items-center justify-center cursor-pointer">
                  <Plus className="h-3 w-3 text-slate-500" />
                </div>
              </div>

              {/* Sub tabs inside mockup */}
              <div className="flex items-center gap-1.5 bg-slate-100/80 border border-slate-200 p-1 rounded-xl mb-4">
                <button
                  onClick={() => setMockupTab("analytics")}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mockupTab === "analytics" ? "bg-white text-slate-900 shadow" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Live Clicks
                </button>
                <button
                  onClick={() => setMockupTab("qr")}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mockupTab === "qr" ? "bg-white text-slate-900 shadow" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Vector QR
                </button>
                <button
                  onClick={() => setMockupTab("devices")}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mockupTab === "devices" ? "bg-white text-slate-900 shadow" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Browsers
                </button>
              </div>

              {/* Content box based on mockup tabs */}
              <div className="bg-slate-100/50 rounded-2xl border border-slate-200 p-4 min-h-[180px] flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  {mockupTab === "analytics" && (
                    <motion.div
                      key="analytics"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-4 text-left flex-1 flex flex-col justify-between"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider font-bold">Total Clicks</span>
                          <h4 className="text-3xl font-black text-slate-900 mt-1">{analytics?.totalClicks?.toLocaleString() || "25,860"}</h4>
                        </div>
                        <div className="bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" /> +14.2%
                        </div>
                      </div>

                      {/* Small visual line chart */}
                      <div className="h-24 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={analytics?.clicksOverTime && analytics.clicksOverTime.length > 0 ? analytics.clicksOverTime : previewChartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                            <defs>
                              <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <Tooltip contentStyle={{ background: "#0B1120", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", fontSize: "10px" }} />
                            <Area type="monotone" dataKey="count" stroke="#a855f7" strokeWidth={2.5} fillOpacity={1} fill="url(#colorClicks)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </motion.div>
                  )}

                  {mockupTab === "qr" && (
                    <motion.div
                      key="qr"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-center py-2 flex flex-col items-center justify-center space-y-4"
                    >
                      <div className="h-24 w-24 bg-white p-1 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/10">
                        <QRCode value="https://urlshortener.co/demo" style={{ height: "auto", maxWidth: "100%", width: "100%" }} />
                      </div>
                      <div className="text-left w-full text-xs">
                        <span className="text-slate-500 block text-center font-semibold">Branded QR code with center logo</span>
                        <div className="flex gap-2 justify-center mt-3">
                          <span className="bg-slate-50 border border-slate-200 text-[10px] px-2 py-0.5 rounded text-slate-700">SVG</span>
                          <span className="bg-slate-50 border border-slate-200 text-[10px] px-2 py-0.5 rounded text-slate-700">PNG</span>
                          <span className="bg-slate-50 border border-slate-200 text-[10px] px-2 py-0.5 rounded text-slate-700">PDF</span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {mockupTab === "devices" && (
                    <motion.div
                      key="devices"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-3.5 text-left flex-1 flex flex-col justify-center"
                    >
                      <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider font-bold">Traffic by Browser</span>
                      
                      <div className="space-y-2">
                        {analytics?.browsers && analytics.browsers.length > 0 ? (
                          analytics.browsers.slice(0, 3).map((b, idx) => (
                            <div key={idx}>
                              <div className="flex justify-between text-[11px] text-slate-700 mb-1">
                                <span>{b.browser}</span>
                                <span className="font-bold">{Math.round((b.count / Math.max(analytics.totalClicks || 1, 1)) * 100)}%</span>
                              </div>
                              <div className="w-full bg-slate-50 h-1.5 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${idx === 0 ? 'bg-brand-primary' : idx === 1 ? 'bg-brand-secondary' : 'bg-brand-blue'}`} style={{ width: `${Math.round((b.count / Math.max(analytics.totalClicks || 1, 1)) * 100)}%` }} />
                              </div>
                            </div>
                          ))
                        ) : (
                          <>
                            <div>
                              <div className="flex justify-between text-[11px] text-slate-700 mb-1">
                                <span>Chrome (V8 Engine)</span>
                                <span className="font-bold">64%</span>
                              </div>
                              <div className="w-full bg-slate-50 h-1.5 rounded-full overflow-hidden">
                                <div className="h-full bg-brand-primary rounded-full" style={{ width: "64%" }} />
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-[11px] text-slate-700 mb-1">
                                <span>Safari (WebKit)</span>
                                <span className="font-bold">22%</span>
                              </div>
                              <div className="w-full bg-slate-50 h-1.5 rounded-full overflow-hidden">
                                <div className="h-full bg-brand-secondary rounded-full" style={{ width: "22%" }} />
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-[11px] text-slate-700 mb-1">
                                <span>Firefox (Gecko)</span>
                                <span className="font-bold">14%</span>
                              </div>
                              <div className="w-full bg-slate-50 h-1.5 rounded-full overflow-hidden">
                                <div className="h-full bg-brand-cyan rounded-full" style={{ width: "14%" }} />
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Live activity feed card inside mockup */}
              <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between text-left text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-brand-secondary animate-ping" />
                  <span className="font-mono text-[10px] text-slate-700 font-bold">Live Visitor Redirect:</span>
                </div>
                <div className="flex items-center gap-1 font-mono text-[10px] bg-slate-50 border border-slate-200 rounded-md px-1.5 py-0.5">
                  <span>US-West</span>
                  <ChevronRight className="h-2.5 w-2.5" />
                  <span className="text-slate-900">macOS</span>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </section>

      {/* 03. COMPANY LOGOS INFINITE SCROLL */}
      <section id="logos" className="relative py-12 border-y border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 text-center mb-6">
          <span className="text-xs uppercase font-mono tracking-widest text-slate-500 font-bold">Trusted by tech leaders globally</span>
        </div>
        <div className="relative flex items-center">
          <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
          
          <div className="animate-marquee gap-16 py-4 flex">
            {["Google", "Microsoft", "Adobe", "Netflix", "Airbnb", "Spotify", "OpenAI", "Uber", "Discord", "Google", "Microsoft", "Adobe", "Netflix", "Airbnb", "Spotify", "OpenAI", "Uber", "Discord"].map((logo, idx) => (
              <span key={idx} className="text-2xl font-extrabold tracking-wider text-slate-600 hover:text-slate-700 transition-colors cursor-default select-none font-mono flex items-center gap-2">
                <Layers className="h-5 w-5 text-purple-900/40" /> {logo}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 04. SIX PREMIUM FEATURE CARDS */}
      <section id="features" className="relative py-24 md:py-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-20">
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-brand-secondary text-xs rounded-full px-4 py-1">
            <Layers className="h-3.5 w-3.5" />
            <span className="font-semibold tracking-wide uppercase">Enterprise Features</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 text-gradient-purple">
            Everything you need. Zero compromises.
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto text-base sm:text-lg">
            A full suite of enterprise-grade link management solutions designed to run on the absolute bleeding edge.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          
          {/* Card 1: Lightning Fast */}
          <div className="glass-card glass-card-hover rounded-[24px] p-8 text-left relative overflow-hidden">
            <div className="h-12 w-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-6 text-brand-secondary">
              <Clock className="h-6 w-6 stroke-[2]" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Lightning Fast</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              Global redirection under 15 milliseconds. Powered by our multi-region edge router CDN layer.
            </p>
          </div>

          {/* Card 2: Advanced Analytics */}
          <div className="glass-card glass-card-hover rounded-[24px] p-8 text-left relative overflow-hidden">
            <div className="h-12 w-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6 text-brand-blue">
              <TrendingUp className="h-6 w-6 stroke-[2]" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Advanced Analytics</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              Real-time dashboards tracking browser engines, operating systems, referrers, and geolocation coordinates.
            </p>
          </div>

          {/* Card 3: QR Generator */}
          <div className="glass-card glass-card-hover rounded-[24px] p-8 text-left relative overflow-hidden">
            <div className="h-12 w-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-6 text-brand-cyan">
              <QrCode className="h-6 w-6 stroke-[2]" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">QR Code Generator</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              Generate vector-perfect QR codes. Customize dots, background glows, and insert custom branded center logos.
            </p>
          </div>

          {/* Card 4: Custom Domains */}
          <div className="glass-card glass-card-hover rounded-[24px] p-8 text-left relative overflow-hidden">
            <div className="h-12 w-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-6 text-amber-500">
              <Globe className="h-6 w-6 stroke-[2]" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Custom Domains</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              Brand your links. Set up custom domains or subdomains with automatic high-speed SSL provisioning.
            </p>
          </div>

          {/* Card 5: Password Protection */}
          <div className="glass-card glass-card-hover rounded-[24px] p-8 text-left relative overflow-hidden">
            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-6 text-emerald-500">
              <Lock className="h-6 w-6 stroke-[2]" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Password Protection</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              Configure end-to-end access gateways, requiring custom passcodes or temporary authentication walls.
            </p>
          </div>

          {/* Card 6: Developer API */}
          <div className="glass-card glass-card-hover rounded-[24px] p-8 text-left relative overflow-hidden">
            <div className="h-12 w-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6 text-indigo-400">
              <Code2 className="h-6 w-6 stroke-[2]" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Developer API</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              First-class API endpoints. Automate your operations using our highly documented Node, Go, and Python SDKs.
            </p>
          </div>

        </div>
      </section>

      {/* 05. PRODUCT SHOWCASE SECTION */}
      <section id="showcase" className="relative py-24 md:py-36 bg-slate-50/40 border-y border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-5 text-left space-y-6">
              <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-brand-secondary text-xs rounded-full px-4 py-1">
                <Activity className="h-3.5 w-3.5" />
                <span className="font-semibold tracking-wide uppercase">Command Center</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-slate-900 text-gradient-purple leading-tight">
                An active console at your fingertips
              </h2>
              <p className="text-slate-500 text-base leading-relaxed">
                Take control of your digital distribution footprint. The URL Shortener portal features highly detailed charts, rapid creation, and customizable link parameters designed for optimal user experiences.
              </p>
              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-brand-primary/10 flex items-center justify-center shrink-0 mt-0.5 text-brand-secondary">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-slate-900 block">Fully Interactive Demo Workspace</span>
                    <p className="text-xs text-slate-500">Create real links, view clicks, and inspect parameters in real time.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-brand-primary/10 flex items-center justify-center shrink-0 mt-0.5 text-brand-secondary">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-slate-900 block">Real Edge Analytics Redirect Logging</span>
                    <p className="text-xs text-slate-500">Every redirection logs instantly to your statistics panels without cache delays.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={onNavigateToDashboard}
                  className="bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-90 text-slate-900 rounded-xl px-6 py-3.5 text-sm font-semibold shadow-lg shadow-purple-500/15 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Launch Live Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right Image/Dashboard mockup */}
            <div className="lg:col-span-7 relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-brand-primary/5 rounded-full filter blur-3xl pointer-events-none" />
              
              <div className="glass-card rounded-[28px] border border-slate-200 p-5 shadow-2xl overflow-hidden relative">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold font-mono">
                    <Activity className="h-4 w-4 text-brand-secondary" /> URL Shortener Dashboard Live Preview
                  </div>
                  <span className="text-[10px] bg-green-500/10 text-green-400 border border-green-500/25 rounded px-2 py-0.5 font-bold font-mono">
                    ONLINE
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3.5 mb-5">
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-left">
                    <span className="text-[10px] text-slate-500 uppercase font-bold">Links Created</span>
                    <span className="text-xl font-bold block text-slate-900 mt-1">{analytics?.totalLinks?.toLocaleString() || "2,854"}</span>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-left">
                    <span className="text-[10px] text-slate-500 uppercase font-bold">Total Redirects</span>
                    <span className="text-xl font-bold block text-slate-900 mt-1">{analytics?.totalClicks?.toLocaleString() || "84,120"}</span>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-left">
                    <span className="text-[10px] text-slate-500 uppercase font-bold">API Status</span>
                    <span className="text-xl font-bold block text-brand-cyan mt-1">100%</span>
                  </div>
                </div>

                <div className="h-48 w-full bg-slate-50 rounded-2xl border border-slate-200 p-4 relative">
                  <div className="absolute top-4 left-4 text-left">
                    <span className="text-xs text-slate-500 font-bold block">Aggregated Daily Conversions</span>
                    <span className="text-sm font-semibold text-slate-200">Weekly Performance Index</span>
                  </div>
                  {/* Embedded bar chart */}
                  <div className="h-full pt-10">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics?.clicksOverTime && analytics.clicksOverTime.length > 0 ? analytics.clicksOverTime : previewChartData}>
                        <defs>
                          <linearGradient id="barGlow" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#7C3AED" />
                            <stop offset="100%" stopColor="#3B82F6" />
                          </linearGradient>
                        </defs>
                        <Bar dataKey="count" fill="url(#barGlow)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 06. SMART ANALYTICS & WORLD GEOLOCATION MAP */}
      <section id="smart-analytics" className="relative py-24 md:py-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-20">
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-brand-secondary text-xs rounded-full px-4 py-1">
            <Globe className="h-3.5 w-3.5" />
            <span className="font-semibold tracking-wide uppercase">Smart Telemetry</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 text-gradient-purple">
            Global coverage. Deep visitor insight.
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto text-base sm:text-lg">
            Understand exactly where your traffic comes from to optimize conversion tunnels and campaign placements.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left panel: Simulated World Map / Coordinates */}
          <div className="lg:col-span-7 glass-card rounded-[28px] border border-slate-200 p-6 flex flex-col justify-between">
            <div className="text-left mb-6">
              <span className="text-xs text-slate-500 font-mono tracking-widest font-bold uppercase">Real-Time Geolocation Heat Map</span>
              <h3 className="text-xl font-bold text-slate-900 mt-1">Global Locator Nodes</h3>
            </div>

            {/* Custom stylized map element */}
            <div className="h-64 w-full bg-slate-50 border border-slate-200 rounded-2xl relative overflow-hidden flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-grid-lines opacity-40" />
              
              {/* Floating locator nodes */}
              <div className="absolute top-1/4 left-1/4 h-3 w-3 bg-brand-primary rounded-full animate-ping" />
              <div className="absolute top-1/4 left-1/4 h-2.5 w-2.5 bg-brand-primary rounded-full" />
              <span className="absolute top-1/4 left-1/4 translate-x-3 -translate-y-3 bg-slate-100 border border-slate-200 text-[9px] px-1.5 py-0.5 rounded font-mono">
                {analytics?.countries?.[0]?.country || "San Francisco"}
              </span>

              <div className="absolute top-1/3 right-1/4 h-3 w-3 bg-brand-secondary rounded-full animate-ping" />
              <div className="absolute top-1/3 right-1/4 h-2.5 w-2.5 bg-brand-secondary rounded-full" />
              <span className="absolute top-1/3 right-1/4 translate-x-3 -translate-y-3 bg-slate-100 border border-slate-200 text-[9px] px-1.5 py-0.5 rounded font-mono">
                {analytics?.countries?.[1]?.country || "London"}
              </span>

              <div className="absolute bottom-1/3 right-1/3 h-3 w-3 bg-brand-cyan rounded-full animate-ping" />
              <div className="absolute bottom-1/3 right-1/3 h-2.5 w-2.5 bg-brand-cyan rounded-full" />
              <span className="absolute bottom-1/3 right-1/3 translate-x-3 -translate-y-3 bg-slate-100 border border-slate-200 text-[9px] px-1.5 py-0.5 rounded font-mono">
                {analytics?.countries?.[2]?.country || "Tokyo"}
              </span>

              <div className="absolute bottom-1/4 left-1/3 h-3 w-3 bg-amber-500 rounded-full animate-ping" />
              <div className="absolute bottom-1/4 left-1/3 h-2.5 w-2.5 bg-amber-500 rounded-full" />
              <span className="absolute bottom-1/4 left-1/3 translate-x-3 -translate-y-3 bg-slate-100 border border-slate-200 text-[9px] px-1.5 py-0.5 rounded font-mono">
                {analytics?.countries?.[3]?.country || "São Paulo"}
              </span>

              {/* Dynamic canvas mapping placeholder */}
              <div className="text-slate-500 text-xs text-center relative z-10 pointer-events-none opacity-40">
                [ Dynamic Geographic Edge Mapping CDN Node Active ]
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
              {analytics?.countries && analytics.countries.length > 0 ? (
                analytics.countries.slice(0, 4).map((country, idx) => (
                  <div key={idx} className="text-left">
                    <span className="text-[10px] text-slate-500 uppercase block font-semibold truncate" title={country.country}>
                      {country.country}
                    </span>
                    <span className="text-lg font-bold text-slate-900">
                      {Math.round((country.count / Math.max(analytics.totalClicks || 1, 1)) * 100)}%
                    </span>
                  </div>
                ))
              ) : (
                <>
                  <div className="text-left">
                    <span className="text-[10px] text-slate-500 uppercase block font-semibold">United States</span>
                    <span className="text-lg font-bold text-slate-900">45%</span>
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] text-slate-500 uppercase block font-semibold">United Kingdom</span>
                    <span className="text-lg font-bold text-slate-900">12%</span>
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] text-slate-500 uppercase block font-semibold">Germany</span>
                    <span className="text-lg font-bold text-slate-900">10%</span>
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] text-slate-500 uppercase block font-semibold">Japan</span>
                    <span className="text-lg font-bold text-slate-900">8%</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right panel: OS, Browser, Device breakdown */}
          <div className="lg:col-span-5 glass-card rounded-[28px] border border-slate-200 p-6 flex flex-col justify-between">
            <div className="text-left mb-6">
              <span className="text-xs text-slate-500 font-mono tracking-widest font-bold uppercase">Visitor Distributions</span>
              <h3 className="text-xl font-bold text-slate-900 mt-1">Platform break down</h3>
            </div>

            <div className="space-y-6 flex-1 flex flex-col justify-center">
              {/* Operating System */}
              <div>
                <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider font-mono block text-left mb-3">Operating Systems</span>
                <div className="space-y-3">
                  {analytics?.os && analytics.os.length > 0 ? (
                    analytics.os.slice(0, 4).map((o, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <div className={`h-2 w-2 rounded-full ${idx === 0 ? 'bg-brand-primary' : idx === 1 ? 'bg-brand-secondary' : idx === 2 ? 'bg-brand-blue' : 'bg-brand-cyan'}`} />
                          <span>{o.os}</span>
                        </div>
                        <span className="font-semibold">{Math.round((o.count / Math.max(analytics.totalClicks || 1, 1)) * 100)}%</span>
                      </div>
                    ))
                  ) : (
                    <>
                      <div className="flex items-center justify-between text-xs text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <div className="h-2 w-2 rounded-full bg-brand-primary" />
                          <span>macOS</span>
                        </div>
                        <span className="font-semibold">50%</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <div className="h-2 w-2 rounded-full bg-brand-secondary" />
                          <span>Windows</span>
                        </div>
                        <span className="font-semibold">30%</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <div className="h-2 w-2 rounded-full bg-brand-blue" />
                          <span>iOS / Mobile OS</span>
                        </div>
                        <span className="font-semibold">15%</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <div className="h-2 w-2 rounded-full bg-brand-cyan" />
                          <span>Linux</span>
                        </div>
                        <span className="font-semibold">5%</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Referrer breakdown */}
              <div className="pt-4 border-t border-slate-200">
                <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider font-mono block text-left mb-3">Top Campaign Referrers</span>
                <div className="flex flex-wrap gap-2 justify-start">
                  {analytics?.referrers && analytics.referrers.length > 0 ? (
                    analytics.referrers.slice(0, 4).map((r, idx) => (
                      <span key={idx} className="bg-slate-50 border border-slate-200 text-xs px-3 py-1 rounded-full text-slate-700 flex items-center gap-1">
                        {idx === 0 ? <Twitter className="h-3.5 w-3.5 text-brand-blue" /> : idx === 1 ? <Github className="h-3.5 w-3.5 text-slate-900" /> : idx === 2 ? <MessageSquare className="h-3.5 w-3.5 text-green-400" /> : <Globe className="h-3.5 w-3.5 text-amber-500" />} {r.referrer} ({Math.round((r.count / Math.max(analytics.totalClicks || 1, 1)) * 100)}%)
                      </span>
                    ))
                  ) : (
                    <>
                      <span className="bg-slate-50 border border-slate-200 text-xs px-3 py-1 rounded-full text-slate-700 flex items-center gap-1">
                        <Twitter className="h-3.5 w-3.5 text-brand-blue" /> Twitter/X (38%)
                      </span>
                      <span className="bg-slate-50 border border-slate-200 text-xs px-3 py-1 rounded-full text-slate-700 flex items-center gap-1">
                        <Github className="h-3.5 w-3.5 text-slate-900" /> GitHub (24%)
                      </span>
                      <span className="bg-slate-50 border border-slate-200 text-xs px-3 py-1 rounded-full text-slate-700 flex items-center gap-1">
                        <MessageSquare className="h-3.5 w-3.5 text-green-400" /> WhatsApp (18%)
                      </span>
                      <span className="bg-slate-50 border border-slate-200 text-xs px-3 py-1 rounded-full text-slate-700 flex items-center gap-1">
                        <Globe className="h-3.5 w-3.5 text-amber-500" /> Direct (20%)
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 07. REST API & SDK DOCUMENTATION */}
      <section id="api" className="relative py-24 md:py-36 bg-slate-50/40 border-y border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Left code selector & box */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-t-2xl p-4">
                <div className="flex items-center gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-500/60" />
                  <div className="h-3 w-3 rounded-full bg-yellow-500/60" />
                  <div className="h-3 w-3 rounded-full bg-green-500/60" />
                  <span className="text-xs text-slate-500 font-mono font-semibold ml-2">SDK Client Call</span>
                </div>
                
                {/* Selector */}
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5">
                  <button
                    onClick={() => setSelectedLanguage("node")}
                    className={`px-2.5 py-1 text-xs rounded-md font-semibold transition-all cursor-pointer ${
                      selectedLanguage === "node" ? "bg-brand-primary text-slate-900" : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Node.js
                  </button>
                  <button
                    onClick={() => setSelectedLanguage("python")}
                    className={`px-2.5 py-1 text-xs rounded-md font-semibold transition-all cursor-pointer ${
                      selectedLanguage === "python" ? "bg-brand-primary text-slate-900" : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Python
                  </button>
                  <button
                    onClick={() => setSelectedLanguage("go")}
                    className={`px-2.5 py-1 text-xs rounded-md font-semibold transition-all cursor-pointer ${
                      selectedLanguage === "go" ? "bg-brand-primary text-slate-900" : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Go Lang
                  </button>
                </div>
              </div>

              {/* Code Panel Display */}
              <div className="bg-white/95 border-x border-b border-slate-200 rounded-b-2xl p-6 text-left font-mono text-xs sm:text-sm text-slate-700 shadow-2xl overflow-x-auto min-h-[220px]">
                <pre className="leading-relaxed">
                  <code>{apiCodeSnippets[selectedLanguage]}</code>
                </pre>
              </div>

              {/* Response Code Box */}
              <div className="mt-4 text-left space-y-1">
                <span className="text-[10px] text-slate-500 font-mono font-semibold block uppercase">API JSON Return Payload:</span>
                <div className="bg-white/80 border border-slate-200 rounded-2xl p-4 font-mono text-[11px] text-slate-500 max-h-36 overflow-y-auto">
                  <pre>
                    <code>{apiResponseSnippet}</code>
                  </pre>
                </div>
              </div>
            </div>

            {/* Right Side Info Panel */}
            <div className="lg:col-span-5 text-left space-y-6">
              <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-brand-secondary text-xs rounded-full px-4 py-1">
                <Code2 className="h-3.5 w-3.5" />
                <span className="font-semibold tracking-wide uppercase">Developer Core</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-slate-900 text-gradient-purple leading-tight">
                Designed for speed. Integrated in seconds.
              </h2>
              <p className="text-slate-500 text-base leading-relaxed">
                Developer satisfaction is our priority. With official language-specific library packages, comprehensive API documentation, and detailed payload structures, you can initiate high-volume shortening loops seamlessly.
              </p>
              
              <div className="pt-2">
                <a
                  href="#api"
                  onClick={onNavigateToDashboard}
                  className="inline-flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-900 font-semibold text-sm px-5 py-3.5 rounded-xl transition-all"
                >
                  <Terminal className="h-4.5 w-4.5" />
                  <span>Interactive API Explorer</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>


      {/* 09. TESTIMONIALS CAROUSEL */}
      <section id="testimonials" className="relative py-24 bg-slate-50/40 border-y border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-20">
            <span className="text-xs uppercase font-mono tracking-widest text-brand-secondary font-bold">Client Success Stories</span>
            <h2 className="text-3xl sm:text-5xl font-black text-slate-900 text-gradient-purple">
              What corporate leaders say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            
            {/* Testimonial 1 */}
            <div className="glass-card rounded-[24px] p-8 border border-slate-200 flex flex-col justify-between">
              <p className="text-sm text-slate-700 leading-relaxed italic mb-8">
                "URL Shortener completely altered our link management strategy. Integrating custom domains with their rest API is extremely clean, and their redirection latency is incredibly imperceptible."
              </p>
              <div className="flex items-center gap-3.5 pt-4 border-t border-slate-200">
                <div className="h-10 w-10 rounded-full bg-purple-900/50 flex items-center justify-center font-bold text-xs text-slate-900">
                  SR
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-900 block">Sarah Rogers</span>
                  <span className="text-xs text-slate-500">VP of Growth at Linear</span>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="glass-card rounded-[24px] p-8 border border-slate-200 flex flex-col justify-between">
              <p className="text-sm text-slate-700 leading-relaxed italic mb-8">
                "Having built-in vector-perfect QR codes mapped automatically to our branded domains is absolute magic. Our marketing campaigns saw a solid 34% rise in click conversions."
              </p>
              <div className="flex items-center gap-3.5 pt-4 border-t border-slate-200">
                <div className="h-10 w-10 rounded-full bg-indigo-900/50 flex items-center justify-center font-bold text-xs text-slate-900">
                  MK
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-900 block">Marcus Kaelen</span>
                  <span className="text-xs text-slate-500">Technical Director at Vercel</span>
                </div>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="glass-card rounded-[24px] p-8 border border-slate-200 flex flex-col justify-between">
              <p className="text-sm text-slate-700 leading-relaxed italic mb-8">
                "The server-side Gemini AI alias generator is surprisingly robust. It saves our team hours of manual copywriting by delivering clean branded titles and relevant short slugs instantly."
              </p>
              <div className="flex items-center gap-3.5 pt-4 border-t border-slate-200">
                <div className="h-10 w-10 rounded-full bg-emerald-900/50 flex items-center justify-center font-bold text-xs text-slate-900">
                  HL
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-900 block">Helena Laveau</span>
                  <span className="text-xs text-slate-500">Head of UX at Framer</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 10. FAQ ACCORDION SECTION */}
      <section id="faq" className="relative py-24 md:py-36 max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center space-y-4 mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-brand-secondary font-bold">Answering Concerns</span>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 text-gradient-purple">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="glass-card rounded-2xl border border-slate-200 overflow-hidden transition-all duration-300"
            >
              <button
                onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                className="w-full text-left px-6 py-5 flex items-center justify-between text-base font-bold text-slate-900 hover:text-brand-secondary transition-all cursor-pointer"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`h-4.5 w-4.5 text-slate-500 transition-transform duration-300 ${
                    expandedFaq === idx ? "rotate-180 text-brand-secondary" : ""
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {expandedFaq === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="border-t border-slate-200 bg-slate-50 text-slate-500 text-sm leading-relaxed px-6 py-5 text-left"
                  >
                    {faq.a}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* 11. CTA HERO BANNER */}
      <section id="cta" className="relative py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="glass-card rounded-[36px] border-2 border-brand-primary/30 p-12 text-center relative overflow-hidden glow-purple">
          {/* Backdrops */}
          <div className="absolute inset-0 bg-gradient-to-tr from-purple-900/20 via-indigo-950/20 to-black/40 pointer-events-none" />
          <div className="absolute top-0 left-0 w-64 h-64 bg-brand-primary/10 rounded-full filter blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-brand-secondary/10 rounded-full filter blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-5xl font-black text-slate-900 leading-tight">
              Ready to shorten smarter?
            </h2>
            <p className="text-slate-700 text-base sm:text-lg">
              Unlock enterprise-grade branded shortcuts, deep visitor analytics, and programmatic API automation today.
            </p>
            <div className="pt-6 flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={onNavigateToDashboard}
                className="bg-white text-slate-950 hover:bg-slate-100 rounded-xl px-8 py-4 text-base font-bold shadow-xl transition-all hover:scale-[1.02] cursor-pointer"
              >
                Get Started Free
              </button>
              <button
                onClick={onNavigateToDashboard}
                className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-900 rounded-xl px-8 py-4 text-base font-bold transition-all hover:scale-[1.02] cursor-pointer"
              >
                Book Custom Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 12. PREMIUM FOOTER */}
      <footer id="footer" className="relative pt-20 pb-10 border-t border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-6 gap-10 text-left">
          
          {/* Footer Logo description */}
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-secondary p-2 flex items-center justify-center">
                <Link2 className="text-slate-900 h-4.5 w-4.5 stroke-[2.5]" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900">URL Shortener</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
              Corporate grade url shortening infrastructure. Harness intelligent redirects, custom branding, and real-time visitor profiling.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="https://github.com" target="_blank" rel="noreferrer" className="text-slate-500 hover:text-slate-900 transition-colors">
                <Github className="h-4.5 w-4.5" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="text-slate-500 hover:text-slate-900 transition-colors">
                <Twitter className="h-4.5 w-4.5" />
              </a>
              <a href="https://discord.com" target="_blank" rel="noreferrer" className="text-slate-500 hover:text-slate-900 transition-colors">
                <MessageSquare className="h-4.5 w-4.5" />
              </a>
            </div>
          </div>

          {/* Footer columns */}
          <div>
            <span className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono block mb-4">Product</span>
            <ul className="space-y-2.5 text-xs text-slate-500">
              <li><a href="#features" className="hover:text-slate-700">Features</a></li>
              <li><a href="#showcase" className="hover:text-slate-700">Showcase</a></li>
              <li><a href="#faq" className="hover:text-slate-700">FAQ</a></li>
            </ul>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono block mb-4">Developers</span>
            <ul className="space-y-2.5 text-xs text-slate-500">
              <li><a href="#api" className="hover:text-slate-700">REST API Docs</a></li>
              <li><a href="#api" className="hover:text-slate-700">SDK Libraries</a></li>
              <li><a href="#api" className="hover:text-slate-700">Status logs</a></li>
              <li><a href="https://github.com" className="hover:text-slate-700">Open source</a></li>
            </ul>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono block mb-4">Resources</span>
            <ul className="space-y-2.5 text-xs text-slate-500">
              <li><a href="/" className="hover:text-slate-700">Guides</a></li>
              <li><a href="/" className="hover:text-slate-700">Engineering blog</a></li>
              <li><a href="/" className="hover:text-slate-700">Branding assets</a></li>
              <li><a href="/" className="hover:text-slate-700">Careers</a></li>
            </ul>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono block mb-4">Legal</span>
            <ul className="space-y-2.5 text-xs text-slate-500">
              <li><a href="/" className="hover:text-slate-700">Privacy Policy</a></li>
              <li><a href="/" className="hover:text-slate-700">Terms of Service</a></li>
              <li><a href="/" className="hover:text-slate-700">GDPR Compliancy</a></li>
              <li><a href="/" className="hover:text-slate-700">SLA terms</a></li>
            </ul>
          </div>

        </div>

        {/* Footer bottom bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <span>&copy; 2026 URL Shortener Inc. All rights reserved.</span>
          <div className="flex items-center gap-1.5 font-mono text-[10px] bg-slate-50 px-2 py-1 rounded-full border border-slate-200 text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" /> All Systems Operating Perfectly (99.99%)
          </div>
        </div>
      </footer>

    </div>
  );
}
