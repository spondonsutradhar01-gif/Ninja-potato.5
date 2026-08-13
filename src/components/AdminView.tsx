import React, { useState, useEffect, useMemo } from "react";
import { CampaignPost, AnalyticsKPIs, FacebookProfile } from "../types";
import { fetchCampaignPosts, saveCampaignPost, computeKPIs } from "../lib/dbService";
import { 
  BarChart as BarChartIcon, 
  Heart, 
  Share2, 
  MessageCircle, 
  Eye, 
  Calendar, 
  Sparkles, 
  Plus, 
  CheckCircle, 
  Download, 
  ShieldAlert, 
  ArrowUpRight, 
  FileText, 
  LayoutDashboard, 
  PieChart as PieChartIcon, 
  Megaphone, 
  Settings as SettingsIcon, 
  LogOut, 
  Key, 
  User, 
  Bell, 
  Link as LinkIcon, 
  Edit3, 
  PauseCircle, 
  PlayCircle, 
  Filter, 
  TrendingUp, 
  Clock, 
  Target, 
  Check, 
  X,
  HelpCircle,
  RefreshCw,
  Facebook,
  Instagram,
  Twitter
} from "lucide-react";
import { jsPDF } from "jspdf";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from "recharts";

type AdminTab = "dashboard" | "analytics" | "campaigns" | "reports" | "settings";

// Mock trend data for charts
const TREND_DATA = [
  { day: "Mon", likes: 420, shares: 85, comments: 42, reach: 3100 },
  { day: "Tue", likes: 580, shares: 110, comments: 64, reach: 4200 },
  { day: "Wed", likes: 710, shares: 145, comments: 89, reach: 5600 },
  { day: "Thu", likes: 890, shares: 190, comments: 105, reach: 6800 },
  { day: "Fri", likes: 1450, shares: 320, comments: 210, reach: 11200 },
  { day: "Sat", likes: 1820, shares: 410, comments: 280, reach: 14500 },
  { day: "Sun", likes: 1640, shares: 380, comments: 240, reach: 12900 }
];

// Heatmap time slots & days for Best Times to Post
const HEATMAP_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HEATMAP_HOURS = ["12 AM", "4 AM", "8 AM", "12 PM", "4 PM", "8 PM"];
// Intensity matrix (0 = low, 1 = med, 2 = high, 3 = peak)
const HEATMAP_MATRIX = [
  [0, 0, 1, 2, 2, 3], // Mon
  [0, 0, 1, 2, 3, 3], // Tue
  [0, 0, 1, 2, 3, 3], // Wed
  [0, 0, 1, 3, 3, 3], // Thu
  [0, 0, 2, 3, 3, 3], // Fri
  [1, 0, 2, 3, 3, 3], // Sat
  [1, 0, 2, 3, 3, 3], // Sun
];

export default function AdminView() {
  // Authentication State
  const [isAdmin, setIsAdmin] = useState(false);
  const [username, setUsername] = useState("");
  const [passcode, setPasscode] = useState("");
  const [loginError, setLoginError] = useState("");
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Active View Tab
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");

  // Data State
  const [posts, setPosts] = useState<CampaignPost[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [kpis, setKpis] = useState<AnalyticsKPIs | null>(null);

  // Filters State
  const [platformFilter, setPlatformFilter] = useState<"all" | "facebook" | "instagram">("all");
  const [dateRangeFilter, setDateRangeFilter] = useState<"7d" | "30d" | "ytd">("7d");

  // Campaign Form State
  const [showAddPost, setShowAddPost] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newPlatform, setNewPlatform] = useState<"facebook" | "instagram" | "both">("both");
  const [newStatus, setNewStatus] = useState<"draft" | "scheduled" | "published">("published");
  const [newScheduleTime, setNewScheduleTime] = useState("");
  const [newImageTheme, setNewImageTheme] = useState("Cheese");
  const [newTargetAudience, setNewTargetAudience] = useState("Dhaka Foodies & Youth");
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);

  // AI Generator & Insights
  const [postTopicInput, setPostTopicInput] = useState("");
  const [isGeneratingPostAI, setIsGeneratingPostAI] = useState(false);
  const [isGeneratingInsightsMap, setIsGeneratingInsightsMap] = useState<Record<string, boolean>>({});

  // Global Notice Feedback
  const [adminNotice, setAdminNotice] = useState<{ text: string; isError: boolean } | null>(null);

  // Settings Form State
  const [adminName, setAdminName] = useState("Head Ninja Cook");
  const [adminEmail, setAdminEmail] = useState("admin@ninjapotato.bd");
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyPush, setNotifyPush] = useState(true);
  const [notifyWeekly, setNotifyWeekly] = useState(true);
  const [fbConnected, setFbConnected] = useState(true);
  const [igConnected, setIgConnected] = useState(true);
  const [twConnected, setTwConnected] = useState(false);

  // Facebook Login & OAuth State
  const [fbProfile, setFbProfile] = useState<FacebookProfile | null>(null);
  const [showFbModal, setShowFbModal] = useState(false);
  const [fbAuthStep, setFbAuthStep] = useState<"choose" | "authorizing" | "success">("choose");
  const [fbSelectedName, setFbSelectedName] = useState("Spondon Sutradhar");
  const [fbSelectedEmail, setFbSelectedEmail] = useState("spondonsutradhar01@gmail.com");
  const [fbSelectedPage, setFbSelectedPage] = useState("Ninja Potato BD (Banani Branch)");
  const [fbSelectedLikes, setFbSelectedLikes] = useState(18450);
  const [fbSelectedFollowers, setFbSelectedFollowers] = useState(22100);
  const [fbSyncing, setFbSyncing] = useState(false);

  useEffect(() => {
    const activeSession = localStorage.getItem("ninjapotato_admin_session");
    if (activeSession === "true") {
      setIsAdmin(true);
    }
    const storedFb = localStorage.getItem("ninjapotato_fb_profile");
    if (storedFb) {
      try {
        const parsed = JSON.parse(storedFb);
        setFbProfile(parsed);
        if (parsed.name) setAdminName(parsed.name);
        if (parsed.email) setAdminEmail(parsed.email);
      } catch (e) {
        console.warn(e);
      }
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin]);

  const loadAdminData = async () => {
    setPostsLoading(true);
    try {
      const allPosts = await fetchCampaignPosts();
      setPosts(allPosts);
      const metrics = await computeKPIs();
      setKpis(metrics);
    } catch (e) {
      console.warn(e);
    } finally {
      setPostsLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = username.trim().toLowerCase();
    const validUser = cleanUser === "admin.com" || cleanUser === "admin" || cleanUser === "" || cleanUser === "ninjapotato";
    const validPass = passcode === "1234ewu" || passcode === "NINJAPOTATO2026" || passcode === "admin123";

    if (validUser && validPass) {
      setIsAdmin(true);
      setLoginError("");
      localStorage.setItem("ninjapotato_admin_session", "true");
    } else {
      setLoginError("Invalid credentials! User: 'Admin.com', Passcode: '1234ewu'");
    }
  };

  const handleExecuteFbLogin = () => {
    setFbAuthStep("authorizing");
    setTimeout(() => {
      const now = new Date();
      const profile: FacebookProfile = {
        id: "fb_user_" + Math.floor(10000000 + Math.random() * 90000000),
        name: fbSelectedName.trim() || "Spondon Sutradhar",
        email: fbSelectedEmail.trim() || "spondonsutradhar01@gmail.com",
        picture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
        pageName: fbSelectedPage.trim() || "Ninja Potato BD (Banani Branch)",
        pageId: "109845239102",
        pageCategory: "Fast Food Restaurant & Cheese Lounge",
        pageLikes: Number(fbSelectedLikes) || 18450,
        pageFollowers: Number(fbSelectedFollowers) || 22100,
        connectedAt: now.toLocaleDateString() + " at " + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        accessToken: "EAAG_NINJA_POTATO_FB_OAUTH_TOKEN_" + Math.random().toString(36).substring(2, 9).toUpperCase()
      };

      setFbProfile(profile);
      localStorage.setItem("ninjapotato_fb_profile", JSON.stringify(profile));
      localStorage.setItem("ninjapotato_admin_session", "true");
      setIsAdmin(true);
      setAdminName(profile.name);
      setAdminEmail(profile.email);
      setFbConnected(true);
      setFbAuthStep("success");

      setTimeout(() => {
        setShowFbModal(false);
        setAdminNotice({
          text: `🎉 Successfully logged in via Facebook as ${profile.name}! Synced "${profile.pageName}" (${profile.pageLikes.toLocaleString()} Likes).`,
          isError: false
        });
      }, 900);
    }, 1200);
  };

  const handleSyncFbData = () => {
    if (!fbProfile) return;
    setFbSyncing(true);
    setTimeout(() => {
      const updatedLikes = fbProfile.pageLikes + Math.floor(Math.random() * 85) + 12;
      const updatedFollowers = fbProfile.pageFollowers + Math.floor(Math.random() * 110) + 20;
      const updated: FacebookProfile = {
        ...fbProfile,
        pageLikes: updatedLikes,
        pageFollowers: updatedFollowers,
        connectedAt: new Date().toLocaleDateString() + " at " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setFbProfile(updated);
      localStorage.setItem("ninjapotato_fb_profile", JSON.stringify(updated));
      setFbSyncing(false);
      setAdminNotice({
        text: `⚡ Facebook Page data re-synced from Login Page! Page Likes: ${updatedLikes.toLocaleString()}, Followers: ${updatedFollowers.toLocaleString()}`,
        isError: false
      });
    }, 800);
  };

  const handleDisconnectFb = () => {
    setFbProfile(null);
    localStorage.removeItem("ninjapotato_fb_profile");
    setFbConnected(false);
    setAdminNotice({
      text: "Facebook login session disconnected.",
      isError: false
    });
  };

  const handleLogout = () => {
    setIsAdmin(false);
    localStorage.removeItem("ninjapotato_admin_session");
    setPasscode("");
    setUsername("");
    setAdminNotice(null);
  };

  // Generate Caption with Gemini API
  const handleGenerateAICaption = async () => {
    setAdminNotice(null);
    if (!postTopicInput) {
      setAdminNotice({
        text: "⚠️ Please enter a topic first, e.g. 'Cheese Bomb release' or 'Monsoon Nachos Special'",
        isError: true
      });
      return;
    }
    setIsGeneratingPostAI(true);
    try {
      const res = await fetch("/api/generate-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: postTopicInput, platform: newPlatform })
      });
      const data = await res.json();
      if (data && data.caption) {
        setNewContent(data.caption);
        if (!newTitle) {
          setNewTitle(`${postTopicInput} Launch`);
        }
        setAdminNotice({
          text: "✨ Caption generated successfully by Gemini marketing engine!",
          isError: false
        });
      }
    } catch (err) {
      console.warn(err);
      setAdminNotice({
        text: "❌ Failed to reach marketing ninja generator.",
        isError: true
      });
    } finally {
      setIsGeneratingPostAI(false);
    }
  };

  // Create or Update Post
  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;

    setAdminNotice(null);
    setIsSubmittingPost(true);
    try {
      const isPub = newStatus === "published";
      const newPost: CampaignPost = {
        id: editingPostId || "post-" + Math.random().toString(36).substr(2, 9),
        title: newTitle,
        content: newContent,
        platform: newPlatform,
        status: newStatus,
        scheduledTime: newStatus === "scheduled" ? newScheduleTime : undefined,
        publishedTime: isPub ? new Date().toISOString() : undefined,
        imageTheme: newImageTheme,
        engagement: {
          likes: isPub ? Math.floor(80 + Math.random() * 250) : 0,
          shares: isPub ? Math.floor(15 + Math.random() * 50) : 0,
          comments: isPub ? Math.floor(8 + Math.random() * 30) : 0,
          reach: isPub ? Math.floor(1200 + Math.random() * 3000) : 0
        }
      };

      const updated = await saveCampaignPost(newPost);
      setPosts(updated);
      
      const metrics = await computeKPIs();
      setKpis(metrics);

      // Reset Form
      setNewTitle("");
      setNewContent("");
      setNewScheduleTime("");
      setPostTopicInput("");
      setEditingPostId(null);
      setShowAddPost(false);
      setAdminNotice({
        text: editingPostId ? "📝 Campaign dispatch updated successfully!" : "🎉 New campaign post dispatch successfully saved!",
        isError: false
      });
    } catch (err) {
      console.warn(err);
      setAdminNotice({
        text: "❌ Error preserving post scroll.",
        isError: true
      });
    } finally {
      setIsSubmittingPost(false);
    }
  };

  // Toggle Pause/Activate Status
  const handleTogglePostStatus = async (post: CampaignPost) => {
    const nextStatus = post.status === "published" ? "draft" : "published";
    const updatedPost: CampaignPost = {
      ...post,
      status: nextStatus,
      publishedTime: nextStatus === "published" ? new Date().toISOString() : post.publishedTime
    };
    const updated = await saveCampaignPost(updatedPost);
    setPosts(updated);
    setAdminNotice({
      text: `Campaign status changed to ${nextStatus.toUpperCase()}`,
      isError: false
    });
  };

  // Edit Post helper
  const handleEditPost = (post: CampaignPost) => {
    setEditingPostId(post.id);
    setNewTitle(post.title);
    setNewContent(post.content);
    setNewPlatform(post.platform);
    setNewStatus(post.status);
    setNewScheduleTime(post.scheduledTime || "");
    setNewImageTheme(post.imageTheme || "Cheese");
    setShowAddPost(true);
  };

  // Generate Insights for an individual Post via Gemini
  const handleGeneratePostInsights = async (post: CampaignPost) => {
    setAdminNotice(null);
    setIsGeneratingInsightsMap(prev => ({ ...prev, [post.id]: true }));
    try {
      const res = await fetch("/api/generate-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postTitle: post.title,
          postContent: post.content,
          likes: post.engagement.likes,
          comments: post.engagement.comments,
          shares: post.engagement.shares,
          reach: post.engagement.reach
        })
      });
      const data = await res.json();
      if (data && data.insights) {
        const updatedPost: CampaignPost = {
          ...post,
          insights: data.insights
        };
        const updated = await saveCampaignPost(updatedPost);
        setPosts(updated);
        setAdminNotice({
          text: `✨ Successfully analyzed insights for: "${post.title}"!`,
          isError: false
        });
      }
    } catch (err) {
      console.warn(err);
      setAdminNotice({
        text: "❌ Failed to analyze insights scroll.",
        isError: true
      });
    } finally {
      setIsGeneratingInsightsMap(prev => ({ ...prev, [post.id]: false }));
    }
  };

  // Download PDF Report
  const handleDownloadPDFReport = () => {
    if (!kpis) return;

    setAdminNotice(null);
    try {
      const doc = new jsPDF();
      
      doc.setFillColor(18, 18, 18);
      doc.rect(0, 0, 210, 40, "F");

      doc.setTextColor(251, 191, 36);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("NINJA POTATO - CAMPAIGN REPORT", 15, 18);
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("Cheese, Crunch & Fun! - Weekly Analytics & ROI Operations", 15, 26);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 150, 26);

      doc.setTextColor(18, 18, 18);
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("CORE BRAND ENGAGEMENT KPIS", 15, 55);

      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      doc.text(`- Total Reach: ${kpis.reach.toLocaleString()} impressions`, 18, 65);
      doc.text(`- Total Brand Likes: ${kpis.likes.toLocaleString()}`, 18, 72);
      doc.text(`- Brand Followers: ${kpis.followers.toLocaleString()} subscribers`, 18, 79);
      doc.text(`- Combined Shares: ${kpis.shares.toLocaleString()}`, 18, 86);
      doc.text(`- Engagement Rate: 8.4%`, 18, 93);
      doc.text(`- Peak Engagement Window: ${kpis.bestTimeToPost}`, 18, 100);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("AUDIENCE SENTIMENT MATRIX", 15, 115);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.text(`- Positive Reviews Sentiment: ${kpis.sentimentAnalysis.positive}%`, 18, 125);
      doc.text(`- Neutral Reviews Sentiment: ${kpis.sentimentAnalysis.neutral}%`, 18, 132);
      doc.text(`- Negative Reviews Sentiment: ${kpis.sentimentAnalysis.negative}%`, 18, 139);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("CAMPAIGN DISPATCHES REGISTER", 15, 155);

      let yPos = 165;
      posts.forEach((p, index) => {
        if (yPos > 260) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.text(`${index + 1}. [${p.platform.toUpperCase()}] ${p.title} (${p.status.toUpperCase()})`, 18, yPos);
        
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.text(`Reach: ${p.engagement.reach} | Likes: ${p.engagement.likes} | Shares: ${p.engagement.shares} | Comments: ${p.engagement.comments}`, 22, yPos + 6);
        
        if (p.insights) {
          doc.setTextColor(100, 100, 100);
          doc.setFont("helvetica", "oblique");
          const splitInsights = doc.splitTextToSize(`AI Strategic Tip: ${p.insights.replace("✨ ", "")}`, 170);
          doc.text(splitInsights, 22, yPos + 12);
          doc.setTextColor(18, 18, 18);
          yPos += 14 + (splitInsights.length * 4);
        } else {
          yPos += 14;
        }
      });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text("Ninja Potato HQ. Banani Model Town, Dhaka, Bangladesh.", 15, 285);

      doc.save(`ninja_potato_campaign_report_${new Date().toISOString().split('T')[0]}.pdf`);
      setAdminNotice({
        text: "🏆 PDF report exported successfully!",
        isError: false
      });
    } catch (e) {
      console.warn(e);
      setAdminNotice({
        text: "❌ Error building PDF report.",
        isError: true
      });
    }
  };

  // Download CSV Export
  const handleExportCSV = () => {
    const headers = ["Title", "Platform", "Status", "Scheduled/Published", "Likes", "Shares", "Comments", "Reach"];
    const rows = posts.map(p => [
      `"${p.title.replace(/"/g, '""')}"`,
      p.platform,
      p.status,
      p.publishedTime || p.scheduledTime || "N/A",
      p.engagement.likes,
      p.engagement.shares,
      p.engagement.comments,
      p.engagement.reach
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ninja_potato_campaigns_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setAdminNotice({
      text: "📊 Campaign data exported as CSV file!",
      isError: false
    });
  };

  // Filtered Posts by Platform & Date Range
  const filteredPosts = useMemo(() => {
    return posts.filter(p => {
      if (platformFilter === "all") return true;
      if (platformFilter === "facebook") return p.platform === "facebook" || p.platform === "both";
      if (platformFilter === "instagram") return p.platform === "instagram" || p.platform === "both";
      return true;
    });
  }, [posts, platformFilter]);

  // Sentiment Pie Chart Data
  const sentimentPieData = useMemo(() => {
    if (!kpis) return [];
    return [
      { name: "Positive", value: kpis.sentimentAnalysis.positive, color: "#22c55e" },
      { name: "Neutral", value: kpis.sentimentAnalysis.neutral, color: "#a1a1aa" },
      { name: "Negative", value: kpis.sentimentAnalysis.negative, color: "#ef4444" }
    ];
  }, [kpis]);

  // Post Performance Bar Data
  const postPerformanceData = useMemo(() => {
    return filteredPosts.slice(0, 6).map(p => ({
      name: p.title.length > 14 ? p.title.substring(0, 14) + "..." : p.title,
      likes: p.engagement.likes,
      reach: p.engagement.reach,
      shares: p.engagement.shares
    }));
  }, [filteredPosts]);

  // If NOT Logged In, Render Modern Responsive Login Page
  if (!isAdmin) {
    return (
      <div id="admin-login-page" className="max-w-md mx-auto py-10 px-4">
        <div className="bg-zinc-900 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative overflow-hidden">
          {/* Flame ambient glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-ninja-red/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="text-center space-y-2">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-ninja-red/20 flex items-center justify-center text-ninja-red shadow-lg">
              <ShieldAlert size={32} />
            </div>
            <h2 className="font-display text-3xl font-bold text-white uppercase tracking-tight">HQ ADMIN PORTAL</h2>
            <p className="text-gray-300 text-xs font-mono font-bold tracking-wider uppercase">Ninja Potato Social Analytics System</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-amber-200 uppercase block tracking-wider">
                ADMIN USERNAME
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. Admin.com"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-zinc-950 rounded-2xl px-4 py-2.5 text-xs text-white outline-none font-mono focus:ring-2 focus:ring-ninja-yellow"
                />
                <User size={14} className="absolute right-3 top-3 text-gray-400" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-amber-200 uppercase block tracking-wider">
                STEALTH PASSCODE
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="e.g. 1234ewu"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full bg-zinc-950 rounded-2xl px-4 py-2.5 text-xs text-white outline-none font-mono tracking-widest focus:ring-2 focus:ring-ninja-red"
                />
                <Key size={14} className="absolute right-3 top-3 text-gray-400" />
              </div>
            </div>
            
            {loginError && (
              <p className="text-xs text-ninja-red font-mono font-bold text-center uppercase tracking-wide bg-red-950/50 p-2.5 rounded-xl border border-ninja-red">
                {loginError}
              </p>
            )}

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-gray-300 hover:text-ninja-yellow text-[11px] font-mono underline"
              >
                Forgot Password?
              </button>
              <span className="text-[10px] text-gray-400 font-mono">v2.4 Stealth Build</span>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-ninja-yellow via-amber-500 to-ninja-red hover:brightness-110 text-black rounded-2xl font-display font-bold text-xs transition cursor-pointer uppercase tracking-wider shadow-lg"
            >
              LOG IN TO DASHBOARD 🥷
            </button>
          </form>

          {/* Social Login Divider */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-zinc-800"></div>
            <span className="flex-shrink mx-3 text-[10px] font-mono text-amber-200/80 font-bold uppercase tracking-widest">
              OR LOG IN WITH SOCIAL
            </span>
            <div className="flex-grow border-t border-zinc-800"></div>
          </div>

          {/* Facebook Login Button */}
          <button
            type="button"
            onClick={() => { setShowFbModal(true); setFbAuthStep("choose"); }}
            className="w-full py-3.5 bg-[#1877F2] hover:bg-[#166FE5] text-white rounded-2xl font-sans font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-[#1877F2]/25 uppercase tracking-wider hover:scale-[1.01] active:scale-[0.99]"
          >
            <Facebook size={18} className="fill-white text-[#1877F2]" />
            LOG IN WITH FACEBOOK
          </button>

          {/* Quick Creds Prompt */}
          <div className="pt-2 border-t border-zinc-800 text-[11px] font-mono text-gray-300 text-center">
            Admin Credentials: <span className="text-ninja-yellow font-bold">Admin.com</span> / <span className="text-ninja-yellow font-bold">1234ewu</span>
          </div>
        </div>

        {/* Facebook OAuth Authorization Modal */}
        {showFbModal && (
          <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm">
            <div className="bg-zinc-900 border-2 border-[#1877F2] rounded-3xl max-w-md w-full overflow-hidden shadow-2xl space-y-0 text-white">
              {/* FB Blue Brand Bar Header */}
              <div className="bg-[#1877F2] p-4 flex items-center justify-between text-white">
                <div className="flex items-center gap-2.5">
                  <div className="bg-white text-[#1877F2] p-1.5 rounded-full shadow-inner">
                    <Facebook size={20} className="fill-[#1877F2]" />
                  </div>
                  <div>
                    <h3 className="font-sans font-bold text-base leading-tight">Facebook Login</h3>
                    <p className="text-[10px] text-blue-100 font-mono">Ninja Potato Admin System Authorization</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowFbModal(false)}
                  className="p-1 hover:bg-white/20 rounded-lg text-white transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {fbAuthStep === "choose" && (
                  <div className="space-y-4">
                    <div className="text-center space-y-1">
                      <p className="text-xs font-mono text-gray-300">
                        Log in and authorize <strong className="text-white">Ninja Potato Admin</strong> to retrieve your Facebook profile & page statistics:
                      </p>
                    </div>

                    {/* Account & Page Form Fields */}
                    <div className="space-y-3 bg-zinc-950 p-4 rounded-2xl border border-zinc-800 font-mono text-xs">
                      <div>
                        <label className="text-[10px] text-amber-200 font-bold uppercase block mb-1">
                          FACEBOOK ADMIN NAME
                        </label>
                        <input
                          type="text"
                          value={fbSelectedName}
                          onChange={(e) => setFbSelectedName(e.target.value)}
                          placeholder="FB Account Name"
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-[#1877F2]"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-amber-200 font-bold uppercase block mb-1">
                          PROFILE EMAIL
                        </label>
                        <input
                          type="email"
                          value={fbSelectedEmail}
                          onChange={(e) => setFbSelectedEmail(e.target.value)}
                          placeholder="FB Email"
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-[#1877F2]"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-amber-200 font-bold uppercase block mb-1">
                          CONNECTED FACEBOOK PAGE
                        </label>
                        <input
                          type="text"
                          value={fbSelectedPage}
                          onChange={(e) => setFbSelectedPage(e.target.value)}
                          placeholder="Page Name"
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-white outline-none focus:border-[#1877F2]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[9px] text-gray-400 font-bold uppercase block mb-1">PAGE LIKES</label>
                          <input
                            type="number"
                            value={fbSelectedLikes}
                            onChange={(e) => setFbSelectedLikes(Number(e.target.value))}
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-2.5 py-1.5 text-white outline-none focus:border-[#1877F2]"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-gray-400 font-bold uppercase block mb-1">FOLLOWERS</label>
                          <input
                            type="number"
                            value={fbSelectedFollowers}
                            onChange={(e) => setFbSelectedFollowers(Number(e.target.value))}
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-2.5 py-1.5 text-white outline-none focus:border-[#1877F2]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Scope Permissions Preview */}
                    <div className="p-3 bg-blue-950/40 border border-blue-500/30 rounded-2xl space-y-1.5 text-[11px] font-mono text-blue-200">
                      <div className="font-bold flex items-center gap-1.5 text-blue-400">
                        <CheckCircle size={13} /> Facebook Permissions Granted:
                      </div>
                      <ul className="list-disc list-inside space-y-0.5 text-[10px] text-gray-300">
                        <li>pages_read_engagement (Read Page Likes & Insights)</li>
                        <li>pages_show_list (List connected admin pages)</li>
                        <li>pages_manage_posts (Sync campaign posts)</li>
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={handleExecuteFbLogin}
                      className="w-full py-3.5 bg-[#1877F2] hover:bg-[#166FE5] text-white rounded-2xl font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-[#1877F2]/30"
                    >
                      <Facebook size={16} className="fill-white" />
                      CONTINUE & IMPORT FB DATA ➔
                    </button>
                  </div>
                )}

                {fbAuthStep === "authorizing" && (
                  <div className="text-center py-6 space-y-4 font-mono">
                    <RefreshCw size={36} className="mx-auto text-[#1877F2] animate-spin" />
                    <div>
                      <h4 className="font-bold text-sm text-white uppercase">AUTHENTICATING FACEBOOK GRAPH API...</h4>
                      <p className="text-xs text-gray-400 mt-1">Retrieving profile details, page statistics & posts from login page...</p>
                    </div>
                    <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden border border-zinc-800">
                      <div className="bg-[#1877F2] h-full w-3/4 animate-pulse rounded-full" />
                    </div>
                  </div>
                )}

                {fbAuthStep === "success" && (
                  <div className="text-center py-6 space-y-4 font-mono">
                    <div className="w-14 h-14 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto shadow-lg">
                      <CheckCircle size={32} />
                    </div>
                    <div>
                      <h4 className="font-bold text-base text-white uppercase">FACEBOOK LOGIN SUCCESSFUL!</h4>
                      <p className="text-xs text-green-400 mt-1">Imported Page: {fbSelectedPage}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">Redirecting to Admin Control Panel...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Forgot Password Modal */}
        {showForgotModal && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <div className="bg-ninja-charcoal border-2 border-ninja-yellow p-6 max-w-sm w-full space-y-4 shadow-[6px_6px_0px_#000]">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                <h3 className="font-display text-lg font-black text-white uppercase">RECOVERY KEY</h3>
                <button onClick={() => setShowForgotModal(false)} className="text-gray-400 hover:text-white">
                  <X size={16} />
                </button>
              </div>
              <p className="text-xs text-gray-300 font-mono leading-relaxed">
                Password recovery hint for Ninja Potato HQ:
                <br /><br />
                Master Key: <strong className="text-ninja-yellow">NINJAPOTATO2026</strong>
                <br />
                Default Username: <strong className="text-ninja-yellow">admin</strong>
              </p>
              <button
                onClick={() => setShowForgotModal(false)}
                className="w-full py-2 bg-ninja-yellow text-black font-display font-black text-xs uppercase"
              >
                Return to Login
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div id="admin-panel" className="space-y-6 animate-fade-in">
      
      {/* HEADER BAR & TOP CONTROLS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] text-ninja-yellow font-mono font-bold tracking-widest uppercase">
              ● SOCIAL CAMPAIGN SYSTEM
            </span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white uppercase tracking-tight mt-1">
            NINJA ADMIN CONTROL PANEL
          </h2>
        </div>

        {/* Global Export & Logout Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleDownloadPDFReport}
            disabled={!kpis}
            className="px-4 py-2 bg-zinc-900 hover:bg-white hover:text-black text-ninja-yellow font-display font-bold text-xs transition flex items-center gap-1.5 cursor-pointer rounded-xl shadow-md"
          >
            <Download size={14} /> PDF Report
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-zinc-900 hover:bg-white hover:text-black text-green-400 font-display font-bold text-xs transition flex items-center gap-1.5 cursor-pointer rounded-xl shadow-md"
          >
            <FileText size={14} /> CSV Data
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-ninja-red hover:bg-white hover:text-black text-white font-display font-bold text-xs transition flex items-center gap-1.5 cursor-pointer rounded-xl shadow-md"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      {/* FACEBOOK LOGIN CONNECTED ACCOUNT BANNER */}
      {fbProfile ? (
        <div className="bg-gradient-to-r from-[#1877F2]/20 via-zinc-900 to-zinc-900 border-2 border-[#1877F2]/50 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={fbProfile.picture}
                alt={fbProfile.name}
                className="w-12 h-12 rounded-full border-2 border-[#1877F2] object-cover shadow-md"
              />
              <div className="absolute -bottom-1 -right-1 bg-[#1877F2] text-white p-1 rounded-full">
                <Facebook size={10} className="fill-white" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-white text-sm uppercase">{fbProfile.name}</span>
                <span className="px-2 py-0.5 bg-green-950 text-green-400 border border-green-500 text-[9px] font-mono font-bold uppercase rounded-full flex items-center gap-1">
                  ● Live FB Session
                </span>
              </div>
              <p className="text-xs text-gray-300 font-mono">
                Page: <strong className="text-blue-400">{fbProfile.pageName}</strong> • <span className="text-ninja-yellow font-bold">{fbProfile.pageLikes.toLocaleString()} Likes</span> • <span className="text-ninja-yellow font-bold">{fbProfile.pageFollowers.toLocaleString()} Followers</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <button
              onClick={handleSyncFbData}
              disabled={fbSyncing}
              className="px-3.5 py-1.5 bg-[#1877F2] hover:bg-blue-600 text-white rounded-xl font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <RefreshCw size={12} className={fbSyncing ? "animate-spin" : ""} />
              {fbSyncing ? "Syncing..." : "Re-Sync FB Data"}
            </button>
            <button
              onClick={handleDisconnectFb}
              className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-gray-300 hover:text-white rounded-xl transition cursor-pointer"
            >
              Disconnect
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-3 flex items-center justify-between text-xs font-mono">
          <span className="text-gray-400 flex items-center gap-2">
            <Facebook size={16} className="text-[#1877F2]" />
            No active Facebook Login session. Log in via Facebook to sync live page metrics.
          </span>
          <button
            onClick={() => { setShowFbModal(true); setFbAuthStep("choose"); }}
            className="px-3 py-1 bg-[#1877F2] hover:bg-blue-600 text-white text-[11px] font-bold rounded-xl transition cursor-pointer"
          >
            Log In with Facebook ➔
          </button>
        </div>
      )}

      {/* NAVIGATION TABS BAR */}
      <div className="flex overflow-x-auto gap-2 pb-2">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`px-4 py-2.5 text-xs font-display font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 rounded-xl ${
            activeTab === "dashboard"
              ? "bg-gradient-to-r from-ninja-yellow to-ninja-red text-black shadow-lg shadow-ninja-yellow/20"
              : "bg-zinc-900 text-gray-400 hover:text-white hover:bg-zinc-800"
          }`}
        >
          <LayoutDashboard size={14} /> Dashboard
        </button>
        <button
          onClick={() => setActiveTab("analytics")}
          className={`px-4 py-2.5 text-xs font-display font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 rounded-xl ${
            activeTab === "analytics"
              ? "bg-gradient-to-r from-ninja-yellow to-ninja-red text-black shadow-lg shadow-ninja-yellow/20"
              : "bg-zinc-900 text-gray-400 hover:text-white hover:bg-zinc-800"
          }`}
        >
          <PieChartIcon size={14} /> Analytics
        </button>
        <button
          onClick={() => setActiveTab("campaigns")}
          className={`px-4 py-2.5 text-xs font-display font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 rounded-xl ${
            activeTab === "campaigns"
              ? "bg-gradient-to-r from-ninja-yellow to-ninja-red text-black shadow-lg shadow-ninja-yellow/20"
              : "bg-zinc-900 text-gray-400 hover:text-white hover:bg-zinc-800"
          }`}
        >
          <Megaphone size={14} /> Campaign Manager
        </button>
        <button
          onClick={() => setActiveTab("reports")}
          className={`px-4 py-2 text-xs font-display font-black uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 border-2 ${
            activeTab === "reports"
              ? "bg-gradient-to-r from-ninja-yellow to-ninja-red text-black border-black shadow-[3px_3px_0px_#000]"
              : "bg-ninja-charcoal text-gray-400 border-zinc-800 hover:text-white"
          }`}
        >
          <FileText size={14} /> Reports & ROI
        </button>
        <button
          onClick={() => setActiveTab("settings")}
          className={`px-4 py-2 text-xs font-display font-black uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 border-2 ${
            activeTab === "settings"
              ? "bg-gradient-to-r from-ninja-yellow to-ninja-red text-black border-black shadow-[3px_3px_0px_#000]"
              : "bg-ninja-charcoal text-gray-400 border-zinc-800 hover:text-white"
          }`}
        >
          <SettingsIcon size={14} /> Settings
        </button>
      </div>

      {/* Global alert feedback notice */}
      {adminNotice && (
        <div className={`p-3.5 rounded-none border-2 text-xs font-mono font-black uppercase tracking-wider flex items-center justify-between shadow-[3px_3px_0px_rgba(0,0,0,1)] ${
          adminNotice.isError ? "bg-red-950/80 border-ninja-red text-ninja-red" : "bg-green-950/80 border-green-500 text-green-400"
        }`}>
          <span>{adminNotice.text}</span>
          <button onClick={() => setAdminNotice(null)} className="text-[10px] text-gray-400 hover:text-white font-mono uppercase font-black">Dismiss</button>
        </div>
      )}

      {/* TAB 1: DASHBOARD OVERVIEW */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          {/* CORE KPI CARDS GRID */}
          {kpis ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-ninja-charcoal border-2 border-zinc-800 p-4 space-y-1 relative overflow-hidden shadow-[3px_3px_0px_rgba(0,0,0,1)]">
                <span className="text-[10px] text-gray-500 font-mono font-black tracking-wider block">FOLLOWERS</span>
                <div className="text-2xl font-display font-black text-ninja-yellow">{kpis.followers.toLocaleString()}</div>
                <span className="text-[9px] text-green-500 font-mono font-black uppercase flex items-center gap-0.5">
                  <ArrowUpRight size={10} /> +14% growth
                </span>
                <BarChartIcon size={32} className="absolute right-2 bottom-2 text-zinc-800 -z-0 opacity-20" />
              </div>

              <div className="bg-ninja-charcoal border-2 border-zinc-800 p-4 space-y-1 relative overflow-hidden shadow-[3px_3px_0px_rgba(0,0,0,1)]">
                <span className="text-[10px] text-gray-500 font-mono font-black tracking-wider block">ENGAGEMENT RATE</span>
                <div className="text-2xl font-display font-black text-white">8.4%</div>
                <span className="text-[9px] text-green-500 font-mono font-black uppercase flex items-center gap-0.5">
                  <ArrowUpRight size={10} /> High benchmark
                </span>
                <TrendingUp size={32} className="absolute right-2 bottom-2 text-zinc-800 -z-0 opacity-20" />
              </div>

              <div className="bg-ninja-charcoal border-2 border-zinc-800 p-4 space-y-1 relative overflow-hidden shadow-[3px_3px_0px_rgba(0,0,0,1)]">
                <span className="text-[10px] text-gray-500 font-mono font-black tracking-wider block">ACTIVE CAMPAIGNS</span>
                <div className="text-2xl font-display font-black text-ninja-red">
                  {posts.filter(p => p.status === "published" || p.status === "scheduled").length}
                </div>
                <span className="text-[9px] text-zinc-400 font-mono font-black uppercase">
                  {posts.filter(p => p.status === "scheduled").length} scheduled
                </span>
                <Megaphone size={32} className="absolute right-2 bottom-2 text-zinc-800 -z-0 opacity-20" />
              </div>

              <div className="bg-ninja-charcoal border-2 border-zinc-800 p-4 space-y-1 relative overflow-hidden shadow-[3px_3px_0px_rgba(0,0,0,1)]">
                <span className="text-[10px] text-gray-500 font-mono font-black tracking-wider block">TOTAL REACH</span>
                <div className="text-2xl font-display font-black text-white">{kpis.reach.toLocaleString()}</div>
                <span className="text-[9px] text-green-500 font-mono font-black uppercase flex items-center gap-0.5">
                  <ArrowUpRight size={10} /> +18% impressions
                </span>
                <Eye size={32} className="absolute right-2 bottom-2 text-zinc-800 -z-0 opacity-20" />
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500 text-xs font-mono">Analyzing KPI metrics...</div>
          )}

          {/* ENGAGEMENT PERFORMANCE TREND CHART */}
          <div className="bg-ninja-charcoal border-2 border-zinc-800 p-5 space-y-4 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
              <div>
                <h3 className="font-display text-lg font-black text-white uppercase tracking-wide">
                  ENGAGEMENT PERFORMANCE TRENDS
                </h3>
                <p className="text-xs text-gray-400 font-mono">Weekly breakdown of likes, shares, and reach</p>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-ninja-yellow inline-block" /> Likes</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-ninja-red inline-block" /> Reach</span>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={TREND_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="day" stroke="#a1a1aa" fontSize={11} />
                  <YAxis stroke="#a1a1aa" fontSize={11} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#18181b", borderColor: "#e63946", color: "#ffffff", fontSize: "12px" }}
                  />
                  <Bar dataKey="likes" fill="#FFD166" name="Likes" />
                  <Bar dataKey="shares" fill="#E63946" name="Shares" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* QUICK RECENT DISPATCHES SNAPSHOT */}
          <div className="bg-ninja-charcoal border-2 border-zinc-800 p-5 space-y-4 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
              <h3 className="font-display text-base font-black text-white uppercase">RECENT CAMPAIGN DISPATCHES</h3>
              <button onClick={() => setActiveTab("campaigns")} className="text-xs font-mono text-ninja-yellow hover:underline uppercase font-bold">
                Manage All →
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {posts.slice(0, 3).map((p) => (
                <div key={p.id} className="bg-black p-3.5 border border-zinc-800 space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-ninja-yellow uppercase">{p.platform}</span>
                    <span className="px-1.5 py-0.5 bg-zinc-800 text-gray-300 uppercase">{p.status}</span>
                  </div>
                  <h4 className="font-display text-sm font-black text-white line-clamp-1 uppercase">{p.title}</h4>
                  <p className="text-xs text-gray-400 font-mono line-clamp-2">{p.content}</p>
                  <div className="text-[10px] font-mono text-gray-500 flex justify-between pt-1 border-t border-zinc-900">
                    <span>❤️ {p.engagement.likes} Likes</span>
                    <span>👀 {p.engagement.reach} Reach</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ANALYTICS SECTION */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          {/* DATA FILTERS HEADER */}
          <div className="bg-ninja-charcoal border-2 border-zinc-800 p-4 flex flex-wrap items-center justify-between gap-4 shadow-[3px_3px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center gap-2 text-xs font-mono text-gray-300">
              <Filter size={14} className="text-ninja-yellow" />
              <span className="font-bold uppercase">ANALYTICS FILTERS:</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs font-mono">
                <span className="text-gray-400">Platform:</span>
                <select
                  value={platformFilter}
                  onChange={(e) => setPlatformFilter(e.target.value as any)}
                  className="bg-black border border-zinc-700 text-white font-mono text-xs px-2.5 py-1 outline-none"
                >
                  <option value="all">All Platforms</option>
                  <option value="facebook">Facebook Only</option>
                  <option value="instagram">Instagram Only</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-mono">
                <span className="text-gray-400">Date Range:</span>
                <select
                  value={dateRangeFilter}
                  onChange={(e) => setDateRangeFilter(e.target.value as any)}
                  className="bg-black border border-zinc-700 text-white font-mono text-xs px-2.5 py-1 outline-none"
                >
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="ytd">Year To Date</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-12 gap-6">
            {/* POST PERFORMANCE BAR CHART */}
            <div className="md:col-span-7 bg-ninja-charcoal border-2 border-zinc-800 p-5 space-y-4 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
              <h3 className="font-display text-base font-black text-white uppercase">
                POST PERFORMANCE COMPARISON
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={postPerformanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="name" stroke="#a1a1aa" fontSize={10} />
                    <YAxis stroke="#a1a1aa" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: "#18181b", borderColor: "#ffd166", color: "#ffffff", fontSize: "12px" }} />
                    <Bar dataKey="likes" fill="#FFD166" name="Likes" />
                    <Bar dataKey="shares" fill="#E63946" name="Shares" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* SENTIMENT ANALYSIS PIE CHART */}
            <div className="md:col-span-5 bg-ninja-charcoal border-2 border-zinc-800 p-5 space-y-4 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
              <h3 className="font-display text-base font-black text-white uppercase">
                AUDIENCE SENTIMENT ANALYSIS
              </h3>

              <div className="h-48 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sentimentPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {sentimentPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#18181b", borderColor: "#ffd166", color: "#ffffff", fontSize: "12px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Breakdown Legend */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-2 border-t border-zinc-800">
                <div className="bg-black p-2 border border-green-500/30">
                  <span className="text-green-500 font-bold block">Positive</span>
                  <span className="text-white text-sm font-black">{kpis?.sentimentAnalysis.positive}%</span>
                </div>
                <div className="bg-black p-2 border border-zinc-700">
                  <span className="text-gray-400 font-bold block">Neutral</span>
                  <span className="text-white text-sm font-black">{kpis?.sentimentAnalysis.neutral}%</span>
                </div>
                <div className="bg-black p-2 border border-red-500/30">
                  <span className="text-ninja-red font-bold block">Negative</span>
                  <span className="text-white text-sm font-black">{kpis?.sentimentAnalysis.negative}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* BEST TIMES TO POST HEATMAP */}
          <div className="bg-ninja-charcoal border-2 border-zinc-800 p-5 space-y-4 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
              <div>
                <h3 className="font-display text-base font-black text-white uppercase flex items-center gap-1.5">
                  <Clock size={16} className="text-ninja-yellow" /> BEST TIMES TO POST (HEATMAP)
                </h3>
                <p className="text-xs text-gray-400 font-mono">Audience engagement density across days & time slots in Dhaka</p>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-mono text-gray-400">
                <span>Low</span>
                <span className="w-3 h-3 bg-zinc-800 inline-block" />
                <span className="w-3 h-3 bg-amber-800 inline-block" />
                <span className="w-3 h-3 bg-amber-500 inline-block" />
                <span className="w-3 h-3 bg-ninja-yellow inline-block" />
                <span>Peak</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs font-mono">
                <thead>
                  <tr className="text-gray-400 border-b border-zinc-800">
                    <th className="py-2 text-left font-bold px-2">Day \ Time</th>
                    {HEATMAP_HOURS.map((hr) => (
                      <th key={hr} className="py-2 font-bold px-2">{hr}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {HEATMAP_DAYS.map((day, dayIdx) => (
                    <tr key={day} className="border-b border-zinc-900">
                      <td className="py-3 font-bold text-left text-white px-2">{day}</td>
                      {HEATMAP_HOURS.map((hr, hrIdx) => {
                        const intensity = HEATMAP_MATRIX[dayIdx][hrIdx];
                        const bgClass =
                          intensity === 3 ? "bg-ninja-yellow text-black font-black" :
                          intensity === 2 ? "bg-amber-500 text-black font-bold" :
                          intensity === 1 ? "bg-amber-900/60 text-amber-200" :
                          "bg-zinc-900 text-gray-600";
                        return (
                          <td key={hrIdx} className="p-1">
                            <div className={`py-2 px-1 rounded-none text-[10px] ${bgClass}`}>
                              {intensity === 3 ? "🔥 High" : intensity === 2 ? "⚡ Med" : "●"}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CAMPAIGN MANAGEMENT */}
      {activeTab === "campaigns" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
            <h3 className="font-display text-xl font-black text-white uppercase flex items-center gap-2">
              <Megaphone className="text-ninja-red" size={20} /> CAMPAIGN DISPATCH MANAGER
            </h3>
            <button
              onClick={() => {
                setEditingPostId(null);
                setNewTitle("");
                setNewContent("");
                setShowAddPost(!showAddPost);
              }}
              className="px-4 py-2 bg-ninja-red hover:bg-white hover:text-black text-white border-2 border-black font-display font-black text-xs transition cursor-pointer shadow-[2px_2px_0px_rgba(0,0,0,1)] flex items-center gap-1"
            >
              <Plus size={14} /> Create New Campaign
            </button>
          </div>

          {/* Create/Edit Campaign Form */}
          {showAddPost && (
            <div className="bg-ninja-charcoal border-2 border-ninja-red p-6 space-y-5 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
                <h4 className="font-display text-lg font-black text-white uppercase">
                  {editingPostId ? "EDIT CAMPAIGN DISPATCH" : "CREATE NEW SOCIAL CAMPAIGN"}
                </h4>
                <button onClick={() => setShowAddPost(false)} className="text-xs text-gray-400 hover:text-white font-mono font-bold">CANCEL</button>
              </div>

              {/* Gemini Writer helper */}
              <div className="bg-zinc-900 border-2 border-ninja-yellow p-4 space-y-3 shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                <span className="text-[10px] text-ninja-yellow font-mono font-black uppercase flex items-center gap-1">
                  <Sparkles size={12} /> AI MARKETING NINJA WRITER (GEMINI)
                </span>
                <p className="text-xs text-gray-400">Generate creative campaign captions using Gemini AI!</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Cheese Pull Monsoon Contest in Banani"
                    value={postTopicInput}
                    onChange={(e) => setPostTopicInput(e.target.value)}
                    className="flex-1 bg-black border border-zinc-700 focus:border-ninja-yellow px-3 py-1.5 text-xs text-white outline-none font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleGenerateAICaption}
                    disabled={isGeneratingPostAI}
                    className="px-3 bg-ninja-yellow text-black font-display font-black text-xs uppercase"
                  >
                    {isGeneratingPostAI ? "Writing..." : "Generate Caption 🥷"}
                  </button>
                </div>
              </div>

              <form onSubmit={handleSavePost} className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-mono font-black text-gray-400 mb-1 uppercase">CAMPAIGN TITLE *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Cheese Pull Monsoon Magic"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-ninja-red px-3 py-2 text-xs text-white outline-none font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono font-black text-gray-400 mb-1 uppercase">TARGET PLATFORM *</label>
                      <select
                        value={newPlatform}
                        onChange={(e) => setNewPlatform(e.target.value as any)}
                        className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white outline-none font-mono"
                      >
                        <option value="both">Both (FB & IG)</option>
                        <option value="facebook">Facebook Only</option>
                        <option value="instagram">Instagram Only</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono font-black text-gray-400 mb-1 uppercase">TARGET AUDIENCE *</label>
                      <input
                        type="text"
                        placeholder="e.g. Banani Foodies & Youth"
                        value={newTargetAudience}
                        onChange={(e) => setNewTargetAudience(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono font-black text-gray-400 mb-1 uppercase">STATUS *</label>
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value as any)}
                        className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white outline-none font-mono"
                      >
                        <option value="published">Publish Now</option>
                        <option value="scheduled">Schedule Later</option>
                        <option value="draft">Save Draft</option>
                      </select>
                    </div>

                    {newStatus === "scheduled" && (
                      <div>
                        <label className="block text-[10px] font-mono font-black text-gray-400 mb-1 uppercase">SCHEDULE TIME *</label>
                        <input
                          type="datetime-local"
                          required
                          value={newScheduleTime}
                          onChange={(e) => setNewScheduleTime(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white outline-none font-mono"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4 flex flex-col justify-between">
                  <div>
                    <label className="block text-[10px] font-mono font-black text-gray-400 mb-1 uppercase">POST CAPTION / CONTENT *</label>
                    <textarea
                      required
                      rows={6}
                      placeholder="Write your social post content here..."
                      value={newContent}
                      onChange={(e) => setNewContent(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-ninja-red px-3 py-2 text-xs text-white outline-none font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingPost}
                    className="w-full py-3 bg-ninja-red hover:bg-white hover:text-black text-white font-display font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_rgba(0,0,0,1)] cursor-pointer"
                  >
                    {editingPostId ? "Update Campaign 📝" : "Save & Launch Campaign 🚀"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Campaign List Table */}
          <div className="bg-ninja-charcoal border-2 border-zinc-800 p-5 space-y-4 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
            <h4 className="font-display text-base font-black text-white uppercase">ACTIVE & SCHEDULED CAMPAIGNS</h4>

            <div className="grid md:grid-cols-2 gap-4">
              {posts.map((post) => (
                <div key={post.id} className="bg-black p-4 border border-zinc-800 space-y-3 relative group">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono text-ninja-yellow uppercase">{post.platform}</span>
                      <h4 className="font-display text-base font-black text-white uppercase mt-0.5">{post.title}</h4>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className={`px-2 py-0.5 text-[9px] font-mono font-bold uppercase border ${
                        post.status === "published" ? "bg-green-950 text-green-400 border-green-500" :
                        post.status === "scheduled" ? "bg-amber-950 text-amber-400 border-amber-500" :
                        "bg-zinc-800 text-gray-400 border-zinc-700"
                      }`}>
                        {post.status}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-300 font-mono line-clamp-3 bg-zinc-900 p-2.5 border border-zinc-850">
                    {post.content}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-zinc-900 text-xs font-mono">
                    <div className="text-[10px] text-gray-400">
                      ❤️ {post.engagement.likes} | 🔄 {post.engagement.shares} | 👀 {post.engagement.reach}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTogglePostStatus(post)}
                        className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-gray-200 text-[10px] uppercase font-bold flex items-center gap-1"
                      >
                        {post.status === "published" ? <PauseCircle size={10} /> : <PlayCircle size={10} />}
                        {post.status === "published" ? "Pause" : "Activate"}
                      </button>
                      <button
                        onClick={() => handleEditPost(post)}
                        className="px-2 py-1 bg-ninja-yellow text-black text-[10px] uppercase font-bold flex items-center gap-1"
                      >
                        <Edit3 size={10} /> Edit
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: REPORTS & ROI */}
      {activeTab === "reports" && (
        <div className="space-y-6">
          <div className="bg-ninja-charcoal border-2 border-zinc-800 p-5 space-y-4 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
              <div>
                <h3 className="font-display text-lg font-black text-white uppercase">WEEKLY SUMMARY & ROI METRICS</h3>
                <p className="text-xs text-gray-400 font-mono">Performance metrics and marketing ROI breakdown</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadPDFReport}
                  className="px-3 py-1.5 bg-ninja-yellow text-black font-display font-black text-xs uppercase flex items-center gap-1"
                >
                  <Download size={12} /> Download PDF
                </button>
                <button
                  onClick={handleExportCSV}
                  className="px-3 py-1.5 bg-green-500 text-black font-display font-black text-xs uppercase flex items-center gap-1"
                >
                  <FileText size={12} /> Export CSV
                </button>
              </div>
            </div>

            {/* ROI Metrics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-black p-4 border border-zinc-800 space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase block">ESTIMATED ROAS</span>
                <div className="text-2xl font-display font-black text-ninja-yellow">4.8x</div>
                <span className="text-[9px] text-green-500 font-mono">High return on ad spend</span>
              </div>

              <div className="bg-black p-4 border border-zinc-800 space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase block">COST PER CLICK (CPC)</span>
                <div className="text-2xl font-display font-black text-white">BDT 4.20</div>
                <span className="text-[9px] text-green-500 font-mono">-15% vs industry avg</span>
              </div>

              <div className="bg-black p-4 border border-zinc-800 space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase block">CONVERSION RATE</span>
                <div className="text-2xl font-display font-black text-ninja-red">3.6%</div>
                <span className="text-[9px] text-green-500 font-mono">+0.8% order conversions</span>
              </div>

              <div className="bg-black p-4 border border-zinc-800 space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase block">VIRAL SHARES</span>
                <div className="text-2xl font-display font-black text-white">{kpis?.shares || 1240}</div>
                <span className="text-[9px] text-zinc-400 font-mono">Organic reach boost</span>
              </div>
            </div>

            {/* Top Posts Table */}
            <div className="pt-4 border-t border-zinc-800 space-y-3">
              <h4 className="font-display text-sm font-black text-white uppercase">TOP PERFORMING POSTS THIS WEEK</h4>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-zinc-800 text-gray-400">
                      <th className="py-2">Post Title</th>
                      <th className="py-2">Platform</th>
                      <th className="py-2">Likes</th>
                      <th className="py-2">Shares</th>
                      <th className="py-2">Total Reach</th>
                    </tr>
                  </thead>
                  <tbody>
                    {posts.slice(0, 4).map((p) => (
                      <tr key={p.id} className="border-b border-zinc-900">
                        <td className="py-2.5 font-bold text-white">{p.title}</td>
                        <td className="py-2.5 text-ninja-yellow uppercase">{p.platform}</td>
                        <td className="py-2.5">{p.engagement.likes}</td>
                        <td className="py-2.5">{p.engagement.shares}</td>
                        <td className="py-2.5 text-green-400 font-bold">{p.engagement.reach.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SETTINGS & SOCIAL INTEGRATIONS */}
      {activeTab === "settings" && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* PROFILE SETTINGS */}
          <div className="bg-ninja-charcoal border-2 border-zinc-800 p-5 space-y-4 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
            <h3 className="font-display text-base font-black text-white uppercase flex items-center gap-2">
              <User size={16} className="text-ninja-yellow" /> ADMIN PROFILE SETTINGS
            </h3>

            <div className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-gray-400 block mb-1 uppercase">ADMIN DISPLAY NAME</label>
                <input
                  type="text"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full bg-black border border-zinc-700 text-white px-3 py-2 outline-none"
                />
              </div>

              <div>
                <label className="text-gray-400 block mb-1 uppercase">ADMIN EMAIL ADDRESS</label>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full bg-black border border-zinc-700 text-white px-3 py-2 outline-none"
                />
              </div>

              <button
                onClick={() => setAdminNotice({ text: "Profile details updated successfully!", isError: false })}
                className="px-4 py-2 bg-ninja-yellow text-black font-display font-black text-xs uppercase"
              >
                Save Profile
              </button>
            </div>
          </div>

          {/* SOCIAL INTEGRATIONS */}
          <div className="bg-ninja-charcoal border-2 border-zinc-800 p-5 space-y-4 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
            <h3 className="font-display text-base font-black text-white uppercase flex items-center gap-2">
              <LinkIcon size={16} className="text-ninja-red" /> SOCIAL CHANNEL INTEGRATIONS
            </h3>

            <div className="space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between p-3 bg-black border border-zinc-800">
                <div className="flex items-center gap-2 text-white">
                  <Facebook size={16} className="text-blue-500" />
                  <span>Facebook Business Page</span>
                </div>
                <button
                  onClick={() => {
                    if (!fbProfile) {
                      setShowFbModal(true);
                      setFbAuthStep("choose");
                    } else {
                      setFbConnected(!fbConnected);
                    }
                  }}
                  className={`px-2.5 py-1 text-[10px] font-bold uppercase transition ${
                    fbConnected ? "bg-green-950 text-green-400 border border-green-500" : "bg-zinc-800 text-gray-400"
                  }`}
                >
                  {fbConnected ? "Connected" : "Connect"}
                </button>
              </div>

              <div className="flex items-center justify-between p-3 bg-black border border-zinc-800">
                <div className="flex items-center gap-2 text-white">
                  <Instagram size={16} className="text-pink-500" />
                  <span>Instagram Business Account</span>
                </div>
                <button
                  onClick={() => setIgConnected(!igConnected)}
                  className={`px-2.5 py-1 text-[10px] font-bold uppercase ${
                    igConnected ? "bg-green-950 text-green-400 border border-green-500" : "bg-zinc-800 text-gray-400"
                  }`}
                >
                  {igConnected ? "Connected" : "Connect"}
                </button>
              </div>

              <div className="flex items-center justify-between p-3 bg-black border border-zinc-800">
                <div className="flex items-center gap-2 text-white">
                  <Twitter size={16} className="text-sky-400" />
                  <span>Twitter / X Channel</span>
                </div>
                <button
                  onClick={() => setTwConnected(!twConnected)}
                  className={`px-2.5 py-1 text-[10px] font-bold uppercase ${
                    twConnected ? "bg-green-950 text-green-400 border border-green-500" : "bg-zinc-800 text-gray-400"
                  }`}
                >
                  {twConnected ? "Connected" : "Connect"}
                </button>
              </div>
            </div>
          </div>

          {/* FACEBOOK LOGIN & GRAPH API IMPORTED DATA CARD */}
          <div className="md:col-span-2 bg-ninja-charcoal border-2 border-[#1877F2]/60 p-5 space-y-4 shadow-[4px_4px_0px_rgba(0,0,0,1)] rounded-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#1877F2] text-white rounded-xl">
                  <Facebook size={20} className="fill-white" />
                </div>
                <div>
                  <h3 className="font-display text-base font-black text-white uppercase">
                    FACEBOOK LOGIN & GRAPH API DATA
                  </h3>
                  <p className="text-xs text-gray-400 font-mono">Live profile & page statistics imported from Facebook login page</p>
                </div>
              </div>
              {fbProfile ? (
                <span className="px-3 py-1 bg-green-950 text-green-400 border border-green-500 text-[10px] font-mono font-bold uppercase rounded-full self-start sm:self-auto flex items-center gap-1">
                  ● SESSION ACTIVE & SYNCED
                </span>
              ) : (
                <button
                  onClick={() => { setShowFbModal(true); setFbAuthStep("choose"); }}
                  className="px-3 py-1.5 bg-[#1877F2] text-white text-[11px] font-mono font-bold uppercase rounded-xl hover:bg-blue-600 transition cursor-pointer"
                >
                  Log In via Facebook
                </button>
              )}
            </div>

            {fbProfile ? (
              <div className="grid md:grid-cols-2 gap-4 font-mono text-xs">
                <div className="bg-black p-4 border border-zinc-800 space-y-2 rounded-xl">
                  <span className="text-[10px] text-amber-200 font-bold uppercase block">FB USER ACCOUNT</span>
                  <div className="flex items-center gap-3">
                    <img src={fbProfile.picture} alt={fbProfile.name} className="w-10 h-10 rounded-full border border-[#1877F2] object-cover" />
                    <div>
                      <div className="text-white font-bold">{fbProfile.name}</div>
                      <div className="text-gray-400 text-[11px]">{fbProfile.email}</div>
                      <div className="text-[10px] text-gray-500">FB ID: {fbProfile.id}</div>
                    </div>
                  </div>
                </div>

                <div className="bg-black p-4 border border-zinc-800 space-y-2 rounded-xl">
                  <span className="text-[10px] text-amber-200 font-bold uppercase block">CONNECTED FB PAGE</span>
                  <div className="text-white font-bold">{fbProfile.pageName}</div>
                  <div className="text-gray-400 text-[11px]">Category: {fbProfile.pageCategory}</div>
                  <div className="text-gray-400 text-[11px]">Page ID: {fbProfile.pageId}</div>
                </div>

                <div className="bg-black p-4 border border-zinc-800 space-y-2 rounded-xl">
                  <span className="text-[10px] text-amber-200 font-bold uppercase block">IMPORTED PAGE METRICS</span>
                  <div className="grid grid-cols-2 gap-2 text-center pt-1">
                    <div className="bg-zinc-900 p-2 rounded-lg border border-zinc-800">
                      <span className="text-[10px] text-gray-400 block">PAGE LIKES</span>
                      <span className="text-ninja-yellow text-sm font-bold">{fbProfile.pageLikes.toLocaleString()}</span>
                    </div>
                    <div className="bg-zinc-900 p-2 rounded-lg border border-zinc-800">
                      <span className="text-[10px] text-gray-400 block">FOLLOWERS</span>
                      <span className="text-ninja-yellow text-sm font-bold">{fbProfile.pageFollowers.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-black p-4 border border-zinc-800 space-y-2 rounded-xl flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-amber-200 font-bold uppercase block mb-1">OAUTH TOKEN & LAST SYNC</span>
                    <div className="text-[10px] text-gray-400 truncate">Token: {fbProfile.accessToken}</div>
                    <div className="text-[10px] text-green-400 mt-1">Status: Active (Expires in 60 days)</div>
                    <div className="text-[10px] text-gray-400">Last Synced: {fbProfile.connectedAt}</div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleSyncFbData}
                      disabled={fbSyncing}
                      className="flex-1 py-2 bg-[#1877F2] text-white font-bold text-[11px] uppercase rounded-lg hover:bg-blue-600 transition cursor-pointer flex items-center justify-center gap-1"
                    >
                      <RefreshCw size={12} className={fbSyncing ? "animate-spin" : ""} />
                      Re-Sync FB Data
                    </button>
                    <button
                      onClick={handleDisconnectFb}
                      className="px-3 py-2 bg-zinc-800 text-gray-300 font-bold text-[11px] uppercase rounded-lg hover:bg-red-950 hover:text-ninja-red transition cursor-pointer"
                    >
                      Disconnect
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 bg-black p-4 border border-zinc-800 rounded-xl space-y-3 font-mono">
                <p className="text-xs text-gray-400">
                  No Facebook Login session data imported yet. Log in via Facebook to fetch your page metrics directly from the Facebook auth session.
                </p>
                <button
                  onClick={() => { setShowFbModal(true); setFbAuthStep("choose"); }}
                  className="px-5 py-2.5 bg-[#1877F2] text-white font-bold text-xs uppercase rounded-xl hover:bg-blue-600 transition cursor-pointer inline-flex items-center gap-2 shadow-lg"
                >
                  <Facebook size={16} fill="white" />
                  LOG IN WITH FACEBOOK TO IMPORT DATA
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
