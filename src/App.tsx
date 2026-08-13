import { useState, useEffect } from "react";
import { INITIAL_ANALYTICS } from "./data";
import { MenuItem, CartItem } from "./types";
import { initializeDbIfEmpty } from "./lib/dbService";

// Sub-components
import HomeView from "./components/HomeView";
import MenuView from "./components/MenuView";
import CustomerHubView from "./components/CustomerHubView";
import AboutView from "./components/AboutView";
import AuthModal from "./components/AuthModal";
import Logo from "./components/Logo";

// Icons
import { Phone, MapPin, Mail, Award, ShoppingBag, Star, Menu, LogOut, Key, UserCheck, Instagram } from "lucide-react";

export interface UserSession {
  username: string;
  email: string;
  role: "admin" | "customer";
}

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("home");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [followerCount, setFollowerCount] = useState<number>(INITIAL_ANALYTICS.followers);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // User session state
  const [currentUser, setCurrentUser] = useState<UserSession | null>(() => {
    const savedUser = localStorage.getItem("ninjapotato_user_session");
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // Handle Login Success
  const handleLoginSuccess = (user: UserSession) => {
    setCurrentUser(user);
    localStorage.setItem("ninjapotato_user_session", JSON.stringify(user));
  };

  // Handle Logout
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("ninjapotato_user_session");
  };

  // Initialize Firestore collections if empty on mount
  useEffect(() => {
    initializeDbIfEmpty();
  }, []);

  // Cart Handlers
  const handleAddToCart = (menuItem: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItem.id === menuItem.id);
      if (existing) {
        return prev.map((c) =>
          c.menuItem.id === menuItem.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { menuItem, quantity: 1 }];
    });
  };

  const handleUpdateCartQty = (itemId: string, change: number) => {
    setCart((prev) => {
      return prev
        .map((c) => {
          if (c.menuItem.id === itemId) {
            return { ...c, quantity: c.quantity + change };
          }
          return c;
        })
        .filter((c) => c.quantity > 0);
    });
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Callback to update analytics if feedback is sent (re-fetch reviews or trigger KPI update)
  const handleReviewAdded = () => {
    console.log("Feedback registered successfully. System recalculating sentiment metrics.");
  };

  return (
    <div id="ninja-potato-root" className="min-h-screen bg-[#0a0a0a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/20 via-[#0a0a0a] to-[#0a0a0a] text-gray-200 flex flex-col justify-between selection:bg-ninja-red selection:text-white">
      
      {/* TOP HEADER BRANDING & NAVIGATION - Sleek Dark Theme Restaurant Header */}
      <header className="sticky top-0 z-50 bg-[#0d0d0d]/95 backdrop-blur-md border-b border-zinc-800/80 shadow-2xl">
        {/* Subtle red top accent bar */}
        <div className="h-[2px] w-full bg-[#e63946]" />

        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          
          {/* Logo Brand Title (Left) - Round Ninja Potato Logo + Sleek Typography */}
          <div 
            onClick={() => {
              setActiveTab("home");
              setMobileMenuOpen(false);
            }} 
            className="flex items-center gap-2.5 sm:gap-3.5 cursor-pointer group select-none"
          >
            <div className="relative flex items-center justify-center p-1 rounded-full bg-zinc-950/80 border border-zinc-800 shadow-[0_0_16px_rgba(230,57,70,0.3)] group-hover:border-[#e63946] group-hover:shadow-[0_0_22px_rgba(230,57,70,0.55)] transition-all duration-300">
              <Logo showTagline={false} size={38} className="sm:w-[46px] sm:h-[46px] transform group-hover:scale-105 transition-transform duration-300" />
            </div>
            <div>
              <span className="font-sans font-black text-lg sm:text-2xl text-white tracking-tight uppercase block leading-none">
                NINJA <span className="text-[#e63946]">POTATO</span>
              </span>
              <span className="text-[8px] sm:text-[9.5px] font-mono font-bold text-gray-400 tracking-[0.14em] sm:tracking-[0.18em] leading-none block mt-1 sm:mt-1.5 uppercase">
                STEALTH GOURMET COMFORTS
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links (Center) - Evenly Spaced, Clean White with Red Hover */}
          <nav className="hidden md:flex items-center gap-8 lg:gap-10">
            <button
              onClick={() => setActiveTab("home")}
              className={`transition-colors duration-200 cursor-pointer text-sm font-sans font-bold tracking-wide py-1.5 px-3 rounded-lg ${
                activeTab === "home" 
                  ? "text-[#e63946] bg-[#e63946]/10 border border-[#e63946]/30" 
                  : "text-white hover:text-[#e63946]"
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setActiveTab("menu")}
              className={`transition-colors duration-200 cursor-pointer text-sm font-sans font-bold tracking-wide py-1.5 px-3 rounded-lg ${
                activeTab === "menu" 
                  ? "text-[#e63946] bg-[#e63946]/10 border border-[#e63946]/30" 
                  : "text-white hover:text-[#e63946]"
              }`}
            >
              Menu
            </button>
            <button
              onClick={() => setActiveTab("about")}
              className={`transition-colors duration-200 cursor-pointer text-sm font-sans font-bold tracking-wide py-1.5 px-3 rounded-lg ${
                activeTab === "about" 
                  ? "text-[#e63946] bg-[#e63946]/10 border border-[#e63946]/30" 
                  : "text-white hover:text-[#e63946]"
              }`}
            >
              About Us
            </button>
            <button
              onClick={() => setActiveTab("customer")}
              className={`transition-colors duration-200 cursor-pointer text-sm font-sans font-bold tracking-wide py-1.5 px-3 rounded-lg ${
                activeTab === "customer" 
                  ? "text-[#e63946] bg-[#e63946]/10 border border-[#e63946]/30" 
                  : "text-white hover:text-[#e63946]"
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Action Items (Right Side) */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Shopping Bag Icon Button with Red Notification Dot */}
            <button
              onClick={() => {
                setActiveTab("menu");
                setMobileMenuOpen(false);
              }}
              title="Shopping Bag"
              className="relative p-2 sm:p-2.5 bg-zinc-900 border border-zinc-800 rounded-xl hover:bg-zinc-800 hover:border-[#e63946]/50 transition duration-200 group text-white cursor-pointer shadow-md flex items-center justify-center min-w-[38px] min-h-[38px] sm:min-w-[42px] sm:min-h-[42px]"
            >
              <ShoppingBag size={18} className="sm:w-[20px] sm:h-[20px] group-hover:scale-110 transition-transform duration-200 text-white group-hover:text-[#e63946]" />
              <span className="sr-only">Shopping Bag</span>
              
              {/* Red notification dot (#e63946) */}
              <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e63946] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#e63946]"></span>
              </span>

              {/* Cart item quantity badge if items present */}
              {cart.length > 0 && (
                <span className="absolute -bottom-1 -right-1 min-w-[18px] h-4 px-1 bg-[#e63946] text-white rounded-full flex items-center justify-center text-[10px] font-mono font-bold shadow-md">
                  {cart.reduce((acc, c) => acc + c.quantity, 0)}
                </span>
              )}
            </button>

            {/* Solid Red (#e63946) Sign Up Button */}
            {currentUser ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-[11px] sm:text-xs font-mono font-bold text-white flex items-center gap-1.5 shadow-sm max-w-[120px] sm:max-w-none truncate">
                  {currentUser.role === "admin" ? (
                    <span className="text-[#e63946] font-bold flex items-center gap-1 truncate">👑 Admin</span>
                  ) : (
                    <span className="text-gray-200 flex items-center gap-1 truncate"><UserCheck size={13} className="text-[#e63946] shrink-0" /> <span className="truncate">{currentUser.username}</span></span>
                  )}
                </span>
                <button
                  onClick={handleLogout}
                  title="Log Out"
                  className="p-2 sm:p-2.5 bg-zinc-900 border border-zinc-800 hover:bg-[#e63946]/20 hover:border-[#e63946]/50 text-gray-300 hover:text-white rounded-xl transition cursor-pointer"
                >
                  <LogOut size={15} className="sm:w-[16px] sm:h-[16px]" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="px-3.5 py-2 sm:px-5 sm:py-2.5 bg-[#e63946] hover:bg-[#d62839] active:scale-95 text-white font-sans font-bold text-[11px] sm:text-xs uppercase tracking-wider rounded-xl flex items-center gap-1 cursor-pointer shadow-lg shadow-[#e63946]/25 transition-all duration-200"
              >
                Sign Up 🔑
              </button>
            )}

            {/* Mobile Burger Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 sm:p-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white cursor-pointer hover:bg-zinc-800 transition min-w-[38px] min-h-[38px] flex items-center justify-center"
              aria-label="Toggle Navigation Menu"
            >
              <Menu size={18} className="sm:w-[20px] sm:h-[20px]" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <>
            <div 
              className="md:hidden fixed inset-0 top-[65px] bg-black/80 backdrop-blur-sm z-40 animate-fade-in"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="md:hidden relative z-50 bg-[#0d0d0f]/98 backdrop-blur-xl border-b border-zinc-800/80 py-4 px-4 flex flex-col gap-2.5 text-sm sm:text-base font-display font-bold tracking-wide animate-fade-in shadow-2xl">
              <button
                onClick={() => { setActiveTab("home"); setMobileMenuOpen(false); }}
                className={`w-full text-left py-3 px-4 rounded-xl transition flex items-center justify-between ${
                  activeTab === "home" 
                    ? "bg-[#e63946] text-white shadow-md font-bold" 
                    : "text-white hover:bg-zinc-900 hover:text-[#e63946]"
                }`}
              >
                <span>Home</span> <span>🏠</span>
              </button>
              <button
                onClick={() => { setActiveTab("menu"); setMobileMenuOpen(false); }}
                className={`w-full text-left py-3 px-4 rounded-xl transition flex items-center justify-between ${
                  activeTab === "menu" 
                    ? "bg-[#e63946] text-white shadow-md font-bold" 
                    : "text-white hover:bg-zinc-900 hover:text-[#e63946]"
                }`}
              >
                <span>Menu</span> <span>🍔</span>
              </button>
              <button
                onClick={() => { setActiveTab("about"); setMobileMenuOpen(false); }}
                className={`w-full text-left py-3 px-4 rounded-xl transition flex items-center justify-between ${
                  activeTab === "about" 
                    ? "bg-[#e63946] text-white shadow-md font-bold" 
                    : "text-white hover:bg-zinc-900 hover:text-[#e63946]"
                }`}
              >
                <span>About Us</span> <span>👥</span>
              </button>
              <button
                onClick={() => { setActiveTab("customer"); setMobileMenuOpen(false); }}
                className={`w-full text-left py-3 px-4 rounded-xl transition flex items-center justify-between ${
                  activeTab === "customer" 
                    ? "bg-[#e63946] text-white shadow-md font-bold" 
                    : "text-white hover:bg-zinc-900 hover:text-[#e63946]"
                }`}
              >
                <span>Contact</span> <span>✉️</span>
              </button>

              <div className="pt-2 border-t border-zinc-800/80 flex flex-col gap-2">
                <button
                  onClick={() => { setActiveTab("menu"); setMobileMenuOpen(false); }}
                  className="w-full text-left py-3 px-4 rounded-xl bg-zinc-900 text-white flex items-center justify-between border border-zinc-800"
                >
                  <span>Shopping Bag</span>
                  <span className="flex items-center gap-1.5">
                    🛍️ {cart.length > 0 && <span className="bg-[#e63946] text-white px-2 py-0.5 rounded-full text-xs font-mono font-bold">{cart.reduce((acc, c) => acc + c.quantity, 0)}</span>}
                  </span>
                </button>

                {!currentUser && (
                  <button
                    onClick={() => { setIsAuthModalOpen(true); setMobileMenuOpen(false); }}
                    className="w-full py-3 px-4 rounded-xl bg-[#e63946] hover:bg-red-700 text-white font-bold text-center shadow-lg uppercase text-xs tracking-wider"
                  >
                    Sign Up 🔑
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </header>

      {/* CORE VIEWPORT SCROLL SPACE */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "home" && (
          <HomeView 
            onNavigate={(tab) => {
              setActiveTab(tab);
            }} 
            followerCount={followerCount} 
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateCartQty={handleUpdateCartQty}
          />
        )}
        {activeTab === "menu" && (
          <MenuView 
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateCartQty={handleUpdateCartQty}
            onClearCart={handleClearCart}
          />
        )}
        {activeTab === "customer" && (
          <CustomerHubView 
            onAddReviewCallback={handleReviewAdded}
          />
        )}
        {activeTab === "about" && (
          <AboutView />
        )}
      </main>

      {/* LOGIN MODAL */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* DARK-THEMED STEALTH FOOTER DESIGN */}
      <footer className="bg-[#0d0d0d] border-t border-zinc-800/80 mt-16 text-xs text-gray-300 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10 items-start">
          
          {/* Column 1: Brand Logo & Tagline */}
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="relative flex items-center justify-center p-1 rounded-full bg-zinc-950/80 border border-zinc-800 shadow-[0_0_16px_rgba(255,77,77,0.3)]">
                <Logo showTagline={false} size={44} />
              </div>
              <div>
                <span className="font-sans font-black text-xl text-white tracking-tight uppercase block leading-none">
                  NINJA <span className="text-[#ff4d4d]">POTATO</span>
                </span>
                <span className="text-[9.5px] font-mono text-[#ffcc00] tracking-[0.18em] leading-none block mt-1.5 uppercase font-bold">
                  STEALTH COMFORT FOOD
                </span>
              </div>
            </div>
            <p className="text-[#e0e0e0] text-xs leading-relaxed font-sans font-medium">
              Hand‑crafting Banani’s stickiest double cheese‑loaded comforts, crunchy nachos, and dynamic corn dog weaponry. Fast stealth deliveries daily!
            </p>
          </div>

          {/* Column 2: Useful Link Section */}
          <div className="space-y-3">
            <h3 className="font-mono text-white font-bold uppercase text-xs tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ffcc00]" />
              Useful Link
            </h3>
            <ul className="flex flex-col gap-2.5 font-sans text-xs">
              <li>
                <button
                  onClick={() => { setActiveTab("home"); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="text-[#e0e0e0] hover:text-[#ffcc00] transition-colors duration-200 cursor-pointer text-left font-medium flex items-center gap-1.5 group"
                >
                  <span className="text-zinc-600 group-hover:text-[#ffcc00] transition-colors">›</span>
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setActiveTab("menu"); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="text-[#e0e0e0] hover:text-[#ffcc00] transition-colors duration-200 cursor-pointer text-left font-medium flex items-center gap-1.5 group"
                >
                  <span className="text-zinc-600 group-hover:text-[#ffcc00] transition-colors">›</span>
                  Menu
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setActiveTab("about"); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="text-[#e0e0e0] hover:text-[#ffcc00] transition-colors duration-200 cursor-pointer text-left font-medium flex items-center gap-1.5 group"
                >
                  <span className="text-zinc-600 group-hover:text-[#ffcc00] transition-colors">›</span>
                  About Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setActiveTab("customer"); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="text-[#e0e0e0] hover:text-[#ffcc00] transition-colors duration-200 cursor-pointer text-left font-medium flex items-center gap-1.5 group"
                >
                  <span className="text-zinc-600 group-hover:text-[#ffcc00] transition-colors">›</span>
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Hideout Coordinates */}
          <div className="space-y-3">
            <h3 className="font-sans text-[#ffcc00] font-bold uppercase text-xs tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff4d4d] animate-ping" />
              HIDEOUT COORDINATES
            </h3>
            <div className="flex items-start gap-3 bg-zinc-900/80 border border-zinc-800 p-3.5 rounded-2xl group hover:border-[#ff4d4d]/50 transition-colors duration-300 shadow-md">
              <MapPin size={20} className="text-[#ff4d4d] shrink-0 mt-0.5 group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_rgba(255,77,77,0.8)] transition-all duration-300" />
              <p className="text-gray-200 text-xs leading-relaxed font-sans font-medium">
                Block C, House 93, Road No 6,<br />
                Banani Model Town, Dhaka, Bangladesh.
              </p>
            </div>
          </div>

          {/* Column 4: Contact & Socials */}
          <div className="space-y-3">
            <h3 className="font-sans text-[#ffcc00] font-bold uppercase text-xs tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ffcc00]" />
              CONTACT & SOCIALS
            </h3>
            <div className="space-y-2.5 font-sans text-xs">
              <a 
                href="tel:+8801401258028" 
                className="flex items-center gap-2.5 text-gray-200 hover:text-[#ff4d4d] transition-colors duration-200 group"
              >
                <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center group-hover:border-[#ff4d4d] group-hover:shadow-[0_0_10px_rgba(255,77,77,0.4)] transition-all">
                  <Phone size={14} className="text-[#ff4d4d]" />
                </div>
                <span className="font-bold">+8801401258028</span>
              </a>

              <a 
                href="mailto:yourninjapotato@gmail.com" 
                className="flex items-center gap-2.5 text-gray-200 hover:text-[#ff4d4d] transition-colors duration-200 group"
              >
                <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center group-hover:border-[#ff4d4d] group-hover:shadow-[0_0_10px_rgba(255,77,77,0.4)] transition-all">
                  <Mail size={14} className="text-[#ff4d4d]" />
                </div>
                <span className="font-medium">yourninjapotato@gmail.com</span>
              </a>

              <a 
                href="https://instagram.com/YourNinjaPotato" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center gap-2.5 text-[#ffcc00] hover:text-white transition-colors duration-200 group font-bold"
              >
                <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center group-hover:border-[#ffcc00] group-hover:shadow-[0_0_10px_rgba(255,204,0,0.4)] transition-all">
                  <Instagram size={14} className="text-[#ffcc00]" />
                </div>
                <span>@YourNinjaPotato</span>
              </a>
            </div>
          </div>

        </div>

        {/* Bottom line copyright bar */}
        <div className="border-t border-zinc-900 bg-black/90 py-4 text-center text-[11px] text-gray-400 font-mono tracking-wide">
          <p>© 2026 Ninja Potato Comfort Food. Crafted with Cheese &amp; Shurikens. Dhaka, Bangladesh.</p>
        </div>
      </footer>

    </div>
  );
}
