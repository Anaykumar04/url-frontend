export interface UserData {
  email: string;
  role: "admin" | "user";
  apiKey?: string;
}

export interface Link {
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

export interface GlobalAnalytics {
  totalLinks: number;
  totalClicks: number;
  clicksOverTime: { date: string; count: number }[];
  countries: { country: string; count: number }[];
  browsers: { browser: string; count: number }[];
  os: { os: string; count: number }[];
  devices: { device: string; count: number }[];
  referrers: { referrer: string; count: number }[];
}
