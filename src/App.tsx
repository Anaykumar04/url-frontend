import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link, GlobalAnalytics, UserData } from "./types";
import LandingPage from "./components/LandingPage";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";

export default function App() {
  const [activeView, setActiveView] = useState<"landing" | "dashboard">("landing");
  const [links, setLinks] = useState<Link[]>([]);
  const [globalAnalytics, setGlobalAnalytics] = useState<GlobalAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [user, setUser] = useState<UserData | null>(() => {
    try {
      const item = localStorage.getItem("user");
      return item && item !== "undefined" ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  });

  // Fetch initial workspace state
  const refreshData = useCallback(async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await fetch("/api/v1/dashboard/", { headers });

      if (response.ok) {
        const dashboardData = await response.json();
        
        // Map backend urls to frontend Link interface
        const mappedLinks: Link[] = dashboardData.urls.map((u: any) => ({
          id: u.short_code,
          originalUrl: u.original_url,
          shortUrl: `/s/${u.short_code}`, // Route through frontend proxy
          title: u.original_url,
          description: `Redirect to ${u.original_url}`,
          createdAt: u.created_at,
          clicks: u.clicks,
          analytics: u.analytics || {
            clicksOverTime: [], countries: [], browsers: [], os: [], devices: [], referrers: []
          }
        }));
        
        setLinks(mappedLinks);
        
        setGlobalAnalytics({
          totalLinks: dashboardData.total_links,
          totalClicks: dashboardData.total_clicks,
          ...(dashboardData.global_analytics || {
            clicksOverTime: [], countries: [], browsers: [], os: [], devices: [], referrers: []
          })
        });
      } else if (response.status === 401) {
        // Token expired or invalid
        setToken(null);
        setUser(null);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    } catch (error) {
      console.error("Error updating workspace data:", error);
    }
  }, [token]);

  useEffect(() => {
    const loadData = async () => {
      if (token && user) {
        setLoading(true);
        await refreshData();
        setLoading(false);
      } else {
        setLoading(false);
      }
    };
    loadData();
  }, [token, user, refreshData]);

  // Periodic polling for dashboard updates
  useEffect(() => {
    if (!token || !user) return;
    const interval = setInterval(() => {
      refreshData();
    }, 10000); // Poll every 10 seconds
    return () => clearInterval(interval);
  }, [token, user, refreshData]);

  // API Call: Shorten Link
  const handleShortenLink = async (
    url: string,
    customAlias: string,
    aiEnabled: boolean,
    password?: string,
    customDomain?: string
  ): Promise<Link> => {
    // Format URL properly to avoid Pydantic HttpUrl validation errors
    let formattedUrl = url.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = 'http://' + formattedUrl;
    }

    const response = await fetch("/api/shorten", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        original_url: formattedUrl
      }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        setToken(null);
        setUser(null);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        throw new Error("Your session expired or backend restarted. Please sign in again.");
      }
      let errData;
      try {
        errData = await response.json();
      } catch (e) {
        throw new Error("Backend server is not responding correctly. Please check if the server is running.");
      }
      
      if (errData && Array.isArray(errData.detail)) {
        throw new Error(errData.detail[0].msg);
      }
      throw new Error((errData && errData.detail) || "Failed to create shortened link.");
    }

    const data = await response.json();
    const newLink: Link = {
      id: data.short_code,
      originalUrl: data.original_url,
      shortUrl: `/s/${data.short_code}`,
      title: data.original_url,
      description: `Redirect to ${data.original_url}`,
      createdAt: data.created_at,
      clicks: data.clicks,
      analytics: {
        clicksOverTime: [], countries: [], browsers: [], os: [], devices: [], referrers: []
      }
    };
    
    // Optimistic / clean local updates
    setLinks((prev) => [newLink, ...prev]);
    await refreshData(); // Pull fresh aggregated totals
    return newLink;
  };

  // API Call: Delete Link
  const handleDeleteLink = async (id: string) => {
    try {
      const response = await fetch(`/api/urls/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.status === 401) {
        setToken(null);
        setUser(null);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        throw new Error("Your session expired or backend restarted. Please sign in again.");
      }
      if (!response.ok) {
        throw new Error("Failed to delete link on server.");
      }

      setLinks((prev) => prev.filter((l) => l.id !== id));
      await refreshData(); // Refresh analytics after deletions
    } catch (error) {
      console.error("Error deleting link:", error);
      alert("Failed to delete link. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-slate-900 flex flex-col items-center justify-center space-y-4">
        {/* Soft elegant neon spinner */}
        <div className="relative">
          <div className="h-14 w-14 rounded-full border-2 border-purple-500/10 border-t-brand-primary animate-spin" />
          <div className="absolute inset-0 bg-brand-primary/10 rounded-full filter blur animate-pulse" />
        </div>
        <div className="text-center">
          <span className="text-xs uppercase font-mono tracking-widest text-slate-500 font-bold block mb-1">
            Loading Platform
          </span>
          <span className="text-sm font-semibold text-slate-200">
            Establishing secure connection...
          </span>
        </div>
      </div>
    );
  }

  if (!token || !user) {
    return (
      <Login
        onLogin={(t, u) => {
          setToken(t);
          setUser(u);
          localStorage.setItem("token", t);
          localStorage.setItem("user", JSON.stringify(u));
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <AnimatePresence mode="wait">
        {activeView === "landing" ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <LandingPage
              links={links}
              analytics={globalAnalytics}
              onShorten={handleShortenLink}
              onNavigateToDashboard={() => setActiveTabOnViewAndTop("dashboard")}
            />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Dashboard
              user={user}
              links={links}
              analytics={globalAnalytics}
              onShorten={handleShortenLink}
              onDeleteLink={handleDeleteLink}
              onNavigateToLanding={() => setActiveTabOnViewAndTop("landing")}
              refreshData={refreshData}
              onLogout={() => {
                setToken(null);
                setUser(null);
                localStorage.removeItem("token");
                localStorage.removeItem("user");
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  // Helper to change view and reset scroll cleanly
  function setActiveTabOnViewAndTop(view: "landing" | "dashboard") {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}
