import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import crypto from "crypto";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "links.json");
const USERS_FILE = path.join(process.cwd(), "users.json");
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-change-me";

app.use(express.json());

// Initialize Gemini SDK lazily if key is available
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Interfaces
interface Link {
  id: string;
  originalUrl: string;
  shortUrl: string;
  title: string;
  description: string;
  createdAt: string;
  clicks: number;
  password?: string;
  customDomain?: string;
  ownerId?: string;
  analytics: {
    clicksOverTime: { date: string; count: number }[];
    countries: { country: string; count: number }[];
    browsers: { browser: string; count: number }[];
    os: { os: string; count: number }[];
    devices: { device: string; count: number }[];
    referrers: { referrer: string; count: number }[];
  };
}

// Helpers for dates
function getPastNDays(n: number) {
  const dates = [];
  const baseDate = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() - i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

// Read/Write database
function readDatabase(): Link[] {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2));
      return [];
    }
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading database file, returning default data:", error);
    return [];
  }
}

function writeDatabase(data: Link[]) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error writing to database file:", error);
  }
}

// Read/Write Users
function readUsers(): any[] {
  try {
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
      return [];
    }
    const raw = fs.readFileSync(USERS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    return [];
  }
}

function writeUsers(data: any[]) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
}

// Auth Middleware
const authMiddleware = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token provided" });
  
  const token = authHeader.split(" ")[1];
  
  if (token.startsWith("sl_sec_")) {
    const users = readUsers();
    const user = users.find(u => u.apiKey === token);
    if (user) {
      req.user = user;
      return next();
    } else {
      return res.status(401).json({ error: "Invalid API Key" });
    }
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// Parse user-agent to extract browser/OS/device
function parseUserAgent(uaString: string | undefined) {
  if (!uaString) {
    return {
      browser: "Unknown",
      os: "Unknown",
      device: "Unknown",
    };
  }
  let browser = "Other";
  let os = "Other";
  let device = "Desktop";

  const ua = uaString.toLowerCase();

  if (ua.includes("macintosh") || ua.includes("mac os x")) os = "macOS";
  else if (ua.includes("windows")) os = "Windows";
  else if (ua.includes("iphone") || ua.includes("ipad")) { os = "iOS"; device = "Mobile"; }
  else if (ua.includes("android")) { os = "Android"; device = "Mobile"; }
  else if (ua.includes("linux")) os = "Linux";

  if (ua.includes("edg/")) browser = "Edge";
  else if (ua.includes("firefox") && !ua.includes("seamonkey")) browser = "Firefox";
  else if (ua.includes("chrome") && !ua.includes("chromium") && !ua.includes("edg/")) browser = "Chrome";
  else if (ua.includes("safari") && !ua.includes("chrome") && !ua.includes("chromium")) browser = "Safari";

  return { browser, os, device };
}

// Helper to generate a unique safe code slug
function generateUniqueCode(links: Link[]): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let attempt = "";
  let isUnique = false;
  while (!isUnique) {
    attempt = "";
    for (let i = 0; i < 6; i++) attempt += chars.charAt(Math.floor(Math.random() * chars.length));
    isUnique = !links.some((l) => l.id === attempt);
  }
  return attempt;
}

// ==========================================
// API ROUTES
// ==========================================

// Auth Routes
app.post("/api/auth/register", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password required" });
  
  const users = readUsers();
  if (users.some(u => u.email === email)) return res.status(400).json({ error: "User already exists" });

  const role = users.length === 0 ? "admin" : "user"; // First user is admin
  const apiKey = "sl_sec_" + crypto.randomBytes(16).toString("hex");
  const newUser = { email, password, role, apiKey };
  users.push(newUser);
  writeUsers(users);

  const token = jwt.sign({ email, role, apiKey }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { email, role, apiKey } });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const users = readUsers();
  const userIndex = users.findIndex(u => u.email === email && u.password === password);
  
  if (userIndex === -1) return res.status(401).json({ error: "Invalid credentials" });

  let user = users[userIndex];
  if (!user.apiKey) {
    user.apiKey = "sl_sec_" + crypto.randomBytes(16).toString("hex");
    users[userIndex] = user;
    writeUsers(users);
  }

  const token = jwt.sign({ email: user.email, role: user.role, apiKey: user.apiKey }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { email: user.email, role: user.role, apiKey: user.apiKey } });
});

// GET all links
app.get("/api/links", authMiddleware, (req: any, res) => {
  let db = readDatabase();
  if (req.user.role !== "admin") {
    db = db.filter((l) => l.ownerId === req.user.email);
  }
  res.json(db);
});

// DELETE a link
app.delete("/api/links/:id", authMiddleware, (req: any, res) => {
  const { id } = req.params;
  let db = readDatabase();
  const link = db.find((l) => l.id === id);
  
  if (!link) return res.status(404).json({ error: "Link not found" });

  if (req.user.role !== "admin" && link.ownerId !== req.user.email) {
    return res.status(403).json({ error: "Forbidden" });
  }

  db = db.filter((l) => l.id !== id);
  writeDatabase(db);
  res.json({ success: true, id });
});

// POST to create a shortened link
app.post("/api/links", authMiddleware, async (req: any, res) => {
  const { originalUrl, customAlias, password, customDomain, aiEnabled } = req.body;

  if (!originalUrl) return res.status(400).json({ error: "Original URL is required" });

  let db = readDatabase();
  let selectedAlias = customAlias ? customAlias.trim().toLowerCase().replace(/[^a-z0-9-_]/g, "") : "";

  if (selectedAlias && db.some((l) => l.id === selectedAlias)) {
    return res.status(400).json({ error: `The alias '${selectedAlias}' is already taken.` });
  }

  let title = "Shortened Destination link";
  let description = "Direct link to " + originalUrl;

  try {
    const urlObj = new URL(originalUrl);
    const domainParts = urlObj.hostname.replace("www.", "").split(".");
    const siteName = domainParts[0].charAt(0).toUpperCase() + domainParts[0].slice(1);
    title = `${siteName} Redirect`;
    description = `Professional shortened link redirecting to ${urlObj.hostname}.`;
  } catch (e) {}

  let aiUsed = false;
  if (aiEnabled) {
    const ai = getGeminiClient();
    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: `Analyze this URL: "${originalUrl}". Provide a JSON response describing a premium short URL alias (strictly alphanumeric or hyphens, no spaces, length 4-15 chars, relevant to the brand/contents of the site), a professional title (max 40 chars, extremely clean, descriptive), and a short, concise description (max 80 chars, summary of the site). Respond strictly in JSON format matching this schema:
{
  "suggestedAlias": "safe-brand-slug",
  "smartTitle": "Clean Elegant Title",
  "smartDescription": "Engaging descriptive summary of the URL destination."
}`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                suggestedAlias: { type: Type.STRING },
                smartTitle: { type: Type.STRING },
                smartDescription: { type: Type.STRING },
              },
              required: ["suggestedAlias", "smartTitle", "smartDescription"],
            },
          },
        });

        const text = response.text?.trim() || "";
        const parsed = JSON.parse(text);
        
        if (parsed.suggestedAlias) {
          const aiAlias = parsed.suggestedAlias.toLowerCase().replace(/[^a-z0-9-_]/g, "");
          if (!selectedAlias && aiAlias && !db.some((l) => l.id === aiAlias)) {
            selectedAlias = aiAlias;
          }
        }
        if (parsed.smartTitle) title = parsed.smartTitle;
        if (parsed.smartDescription) description = parsed.smartDescription;
        aiUsed = true;
      } catch (err) {
        console.error("Gemini smart generation failed, falling back safely:", err);
      }
    }
  }

  if (!selectedAlias) selectedAlias = generateUniqueCode(db);

  const newLink: Link = {
    id: selectedAlias,
    originalUrl,
    shortUrl: `/s/${selectedAlias}`,
    title,
    description,
    createdAt: new Date().toISOString(),
    clicks: 0,
    password: password || undefined,
    customDomain: customDomain || undefined,
    ownerId: req.user.email,
    analytics: {
      clicksOverTime: getPastNDays(14).map((date) => ({ date, count: 0 })),
      countries: [],
      browsers: [],
      os: [],
      devices: [],
      referrers: [],
    },
  };

  db.push(newLink);
  writeDatabase(db);
  res.json({ ...newLink, aiUsed });
});

// GET aggregated analytics report
app.get("/api/analytics", authMiddleware, (req: any, res) => {
  let db = readDatabase();
  
  if (req.user.role !== "admin") {
    db = db.filter((l) => l.ownerId === req.user.email);
  }

  let totalClicks = 0;
  const clicksOverTimeMap: Record<string, number> = {};
  const countriesMap: Record<string, number> = {};
  const browsersMap: Record<string, number> = {};
  const osMap: Record<string, number> = {};
  const devicesMap: Record<string, number> = {};
  const referrersMap: Record<string, number> = {};

  const days = getPastNDays(14);
  days.forEach((day) => { clicksOverTimeMap[day] = 0; });

  db.forEach((link) => {
    totalClicks += link.clicks;
    link.analytics.clicksOverTime.forEach((c) => {
      clicksOverTimeMap[c.date] = (clicksOverTimeMap[c.date] || 0) + c.count;
    });
    link.analytics.countries.forEach((c) => {
      countriesMap[c.country] = (countriesMap[c.country] || 0) + c.count;
    });
    link.analytics.browsers.forEach((b) => {
      browsersMap[b.browser] = (browsersMap[b.browser] || 0) + b.count;
    });
    link.analytics.os.forEach((o) => {
      osMap[o.os] = (osMap[o.os] || 0) + o.count;
    });
    link.analytics.devices.forEach((d) => {
      devicesMap[d.device] = (devicesMap[d.device] || 0) + d.count;
    });
    link.analytics.referrers.forEach((r) => {
      referrersMap[r.referrer] = (referrersMap[r.referrer] || 0) + r.count;
    });
  });

  const mapToArray = (map: Record<string, number>, key: string) => 
    Object.entries(map).map(([k, v]) => ({ [key]: k, count: v })).sort((a: any, b: any) => b.count - a.count);

  res.json({
    totalLinks: db.length,
    totalClicks,
    clicksOverTime: Object.entries(clicksOverTimeMap).map(([date, count]) => ({ date, count })),
    countries: mapToArray(countriesMap, "country"),
    browsers: mapToArray(browsersMap, "browser"),
    os: mapToArray(osMap, "os"),
    devices: mapToArray(devicesMap, "device"),
    referrers: mapToArray(referrersMap, "referrer"),
  });
});

// REAL REDIRECT ENGINE
app.get("/s/:code", (req, res) => {
  const { code } = req.params;
  const db = readDatabase();
  const linkIndex = db.findIndex((l) => l.id === code);

  if (linkIndex === -1) {
    return res.status(404).send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Link Not Found</title>
        <style>
          body { background: #050816; color: white; font-family: 'Inter', sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
          .card { text-align: center; border: 1px solid rgba(255,255,255,0.1); padding: 40px; border-radius: 20px; background: rgba(255,255,255,0.02); backdrop-filter: blur(20px); }
          h1 { font-size: 36px; margin-bottom: 10px; background: linear-gradient(to right, #7C3AED, #A855F7); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
          p { color: #94A3B8; font-size: 16px; margin-bottom: 30px; }
          a { display: inline-block; padding: 12px 24px; background: #7C3AED; color: white; text-decoration: none; border-radius: 8px; font-weight: 600; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>Link Not Found</h1>
          <p>The shortened link you are trying to visit does not exist or has expired.</p>
          <a href="/">Create a Link</a>
        </div>
      </body>
      </html>
    `);
  }

  const link = db[linkIndex];
  link.clicks += 1;

  const today = new Date().toISOString().split("T")[0];
  const timeIdx = link.analytics.clicksOverTime.findIndex((c) => c.date === today);
  if (timeIdx !== -1) link.analytics.clicksOverTime[timeIdx].count += 1;
  else link.analytics.clicksOverTime.push({ date: today, count: 1 });

  const userAgent = req.headers["user-agent"];
  const { browser, os, device } = parseUserAgent(userAgent);

  const updateStat = (arr: any[], keyName: string, val: string) => {
    const idx = arr.findIndex((x) => x[keyName] === val);
    if (idx !== -1) arr[idx].count += 1;
    else arr.push({ [keyName]: val, count: 1 });
  };

  updateStat(link.analytics.browsers, "browser", browser);
  updateStat(link.analytics.os, "os", os);
  updateStat(link.analytics.devices, "device", device);

  const countryHeader = req.headers["cf-ipcountry"] || req.headers["x-appengine-country"];
  const country = typeof countryHeader === "string" ? countryHeader.toUpperCase() : "Unknown";
  updateStat(link.analytics.countries, "country", country);

  const rawReferer = req.headers["referer"] || req.headers["referrer"];
  let referrer = "Direct";
  if (rawReferer && typeof rawReferer === "string") {
    try {
      const refUrl = new URL(rawReferer);
      referrer = refUrl.hostname;
    } catch (e) {
      referrer = "Direct";
    }
  }
  updateStat(link.analytics.referrers, "referrer", referrer);

  db[linkIndex] = link;
  writeDatabase(db);
  res.redirect(link.originalUrl);
});

// ==========================================
// SERVING STATIC ASSETS & VITE INTEGRATION
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[URL Shortener Backend] Server operating at http://localhost:${PORT}`);
  });
}

startServer();
