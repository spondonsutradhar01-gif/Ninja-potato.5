import { motion } from "motion/react";
import { Flame, Users, Heart, MessageSquare, Instagram, Facebook, Search, ShoppingBag, Plus, Minus, Check, Star, Sparkles, Zap, ArrowDown } from "lucide-react";
import { useState, useMemo } from "react";
import Logo from "./Logo";
import { INITIAL_MENU } from "../data";
import { MenuItem, CartItem } from "../types";
import confetti from "canvas-confetti";
import shawarmaDaggerImg from "../assets/images/shawarma_dagger_poutine_1786560236602.jpg";

interface HomeViewProps {
  onNavigate: (tab: string) => void;
  followerCount: number;
  cart: CartItem[];
  onAddToCart: (item: MenuItem) => void;
  onUpdateCartQty: (itemId: string, change: number) => void;
}

const CHEESE_FACTS = [
  "A true ninja can complete a 1.5-meter cheese pull without breaking sweet concentration. 🧀🥷",
  "We blend premium high-stretch mozzarella and creamy cheddar lava daily in Banani! 🌋",
  "Ninja Potato was founded after a stealthy mission to discover the crunchiest potato coat in the world! 🍟",
  "Our signature white sauce is a closely guarded scroll hidden deep within the cheese vaults. 📜"
];

export default function HomeView({ onNavigate, followerCount, cart, onAddToCart, onUpdateCartQty }: HomeViewProps) {
  const [factIndex, setFactIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Rotate interesting cheese facts
  const rotateFact = () => {
    setFactIndex((prev) => (prev + 1) % CHEESE_FACTS.length);
  };

  // Extract regular menu items (excluding Add Ons)
  const mainMenuItems = useMemo(() => {
    return INITIAL_MENU.filter((item) => item.category !== "Add Ons");
  }, []);

  // Extract only Add Ons
  const addOnItems = useMemo(() => {
    return INITIAL_MENU.filter((item) => item.category === "Add Ons");
  }, []);

  // Top 6 Bestseller Items for the Home Section
  const bestSellerItems = useMemo(() => {
    const popular = mainMenuItems.filter((item) => item.isPopular);
    if (popular.length >= 6) {
      return popular.slice(0, 6);
    }
    const remaining = mainMenuItems.filter((item) => !item.isPopular);
    return [...popular, ...remaining].slice(0, 6);
  }, [mainMenuItems]);

  // Filter top 6 best sellers based on search query
  const filteredMainItems = useMemo(() => {
    return bestSellerItems.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesSearch;
    });
  }, [bestSellerItems, searchQuery]);

  // Handle local add to cart effect
  const handleAddToCartWithEffect = (item: MenuItem) => {
    onAddToCart(item);
    
    // Confetti burst for delicious interaction
    confetti({
      particleCount: 40,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ["#FFD166", "#E63946", "#FFFFFF"]
    });

    setSuccessMessage(`"${item.name}" added to your stealth order! 🥷🍟`);
    setTimeout(() => {
      setSuccessMessage(null);
    }, 2500);
  };

  const handleScrollToMenu = () => {
    document.getElementById("homepage-menu-grid")?.scrollIntoView({ behavior: "smooth" });
  };

  // Find item quantity in current cart
  const getItemQty = (itemId: string) => {
    const item = cart.find((c) => c.menuItem.id === itemId);
    return item ? item.quantity : 0;
  };

  return (
    <div id="home-view" className="space-y-16">
      {/* CSS Injected Keyframes for subtle Flame, Smoke, and Splashes */}
      <style>{`
        @keyframes drift-smoke {
          0% { transform: translateY(0px) translateX(0px) scale(0.9) rotate(0deg); opacity: 0; }
          10% { opacity: 0.15; }
          50% { transform: translateY(-60px) translateX(15px) scale(1.15) rotate(90deg); opacity: 0.25; }
          90% { opacity: 0.05; }
          100% { transform: translateY(-120px) translateX(-10px) scale(1.4) rotate(180deg); opacity: 0; }
        }
        @keyframes spark-rising {
          0% { transform: translateY(0px) scale(1); opacity: 0.8; }
          100% { transform: translateY(-80px) scale(0.4); opacity: 0; }
        }
        @keyframes shuriken-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .smoke-particle-1 {
          animation: drift-smoke 9s infinite linear;
        }
        .smoke-particle-2 {
          animation: drift-smoke 7s infinite linear;
          animation-delay: 2s;
        }
        .smoke-particle-3 {
          animation: drift-smoke 11s infinite linear;
          animation-delay: 4s;
        }
        .spark-particle {
          animation: spark-rising 4s infinite ease-out;
        }
        .spin-shuriken-slow {
          animation: shuriken-spin 12s infinite linear;
        }
        .animate-bounce-subtle {
          animation: bounce-subtle 4s infinite ease-in-out;
        }
      `}</style>

      {/* HERO SECTION WITH FLAME & SMOKE EFFECTS */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#121212] via-[#0D0D0D] to-black py-10 px-4 sm:py-16 sm:px-12 shadow-2xl">
        {/* Animated Smoke Particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
          {/* Smoke 1 */}
          <div className="smoke-particle-1 absolute bottom-4 left-1/4 w-32 h-32 bg-zinc-800/10 rounded-full filter blur-2xl" />
          {/* Smoke 2 */}
          <div className="smoke-particle-2 absolute bottom-12 right-1/3 w-40 h-40 bg-zinc-700/10 rounded-full filter blur-3xl" />
          {/* Smoke 3 */}
          <div className="smoke-particle-3 absolute bottom-2 left-1/2 w-28 h-28 bg-red-950/5 rounded-full filter blur-xl" />
          
          {/* Orange/Red glowing sparks rising */}
          <div className="spark-particle absolute bottom-8 left-1/3 w-2 h-2 bg-ninja-yellow rounded-full filter blur-xs" style={{ animationDelay: '0.5s' }} />
          <div className="spark-particle absolute bottom-16 right-1/4 w-3 h-3 bg-ninja-red rounded-full filter blur-xs" style={{ animationDelay: '1.2s' }} />
          <div className="spark-particle absolute bottom-4 left-1/2 w-1.5 h-1.5 bg-yellow-500 rounded-full filter blur-xs" style={{ animationDelay: '2s' }} />
          <div className="spark-particle absolute bottom-24 right-1/3 w-2 h-2 bg-red-400 rounded-full filter blur-xs" style={{ animationDelay: '2.8s' }} />
        </div>

        {/* Ambient glow backgrounds */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-ninja-yellow/5 rounded-full blur-3xl -z-20" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-ninja-red/5 rounded-full blur-3xl -z-20" />

        <div className="grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-6 text-center md:text-left relative z-10">
            {/* Energy flash banner */}
            <div className="inline-flex items-center gap-1.5 bg-[#E63946] text-black text-[10px] md:text-xs px-3.5 py-1.5 font-bold uppercase tracking-widest rounded-xl shadow-md">
              <Flame size={12} fill="black" className="animate-pulse" />
              HOT SELLING IN BANANI | DHAKA
            </div>

            {/* Comic Splat Indicator */}
            <div className="absolute -top-12 right-12 hidden lg:flex bg-ninja-yellow text-black font-display font-black text-xs px-4 py-2 uppercase rotate-12 rounded-xl shadow-lg tracking-wider scale-110 z-20">
              ⚡ STRETCHY CHEESE!
            </div>

            <h1 className="font-sans text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white uppercase tracking-tight leading-none drop-shadow-md select-none">
              NINJA <span className="text-[#e63946]">POTATO</span>
            </h1>

            {/* Subheading Tagline */}
            <h2 className="font-sans text-lg sm:text-xl md:text-2xl font-extrabold text-white tracking-wide uppercase leading-snug">
              FRESH. CRISPY. <span className="text-[#e63946]">VICTORIOUS!</span>
            </h2>

            <p className="text-gray-100 text-sm md:text-base max-w-xl font-semibold italic leading-relaxed bg-zinc-950/80 px-4 py-3 rounded-2xl shadow-inner">
              Welcome to Dhaka's happiest flavor headquarters! From crispy, noodle-wrapped golden threaded chicken and savory ramen to hot melted cheesy poutines & loaded jacket potatoes — every bite brings 100% pure joy & satisfaction!
            </p>

            {/* Call To Actions */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-4">
              <button
                onClick={handleScrollToMenu}
                className="geom-btn-primary px-8 py-4 cursor-pointer text-sm tracking-wider flex items-center gap-2 group shadow-xl"
              >
                Order Now 🍟
                <ArrowDown size={14} className="group-hover:translate-y-1 transition-transform" />
              </button>
              <button
                onClick={handleScrollToMenu}
                className="geom-btn-secondary px-8 py-4 cursor-pointer text-sm tracking-wider flex items-center gap-2 shadow-xl"
              >
                View Menu 📜
              </button>
            </div>
          </div>

          {/* Right Mascot Visual Section */}
          <div className="md:col-span-5 relative flex justify-center">
            {/* Animated Brand Mascot Container */}
            <div className="relative w-72 h-72 md:w-96 md:h-96 flex flex-col items-center justify-center">
              
              {/* Splashes / Energy Rings behind mascot */}
              <div className="absolute inset-0 bg-radial from-ninja-red/15 via-transparent to-transparent pointer-events-none rounded-full blur-2xl animate-pulse" />

              {/* Spinning Shuriken Background Decors */}
              <div className="absolute top-2 left-4 w-10 h-10 bg-ninja-yellow hover:bg-ninja-red text-black rounded-xl flex items-center justify-center shadow-lg animate-spin cursor-pointer select-none" style={{ animationDuration: "4s" }}>
                <span className="text-sm font-black">🥷</span>
              </div>
              <div className="absolute bottom-10 right-2 w-12 h-12 bg-ninja-red hover:bg-ninja-yellow text-white rounded-xl flex items-center justify-center shadow-lg animate-spin cursor-pointer select-none" style={{ animationDuration: "6s" }}>
                <span className="text-base font-black">🔥</span>
              </div>
              
              {/* Dynamic Spark / Flame Graphics */}
              <div className="absolute top-8 right-8 flex flex-col items-center gap-1 animate-bounce" style={{ animationDuration: "2.5s" }}>
                <Flame className="text-[#E63946] animate-pulse" size={24} fill="#E63946" />
                <span className="text-[9px] font-display font-bold text-ninja-red uppercase bg-black/90 px-2.5 py-0.5 rounded-lg shadow-md">CRUNCH!</span>
              </div>
              <div className="absolute bottom-16 left-6 flex flex-col items-center gap-1 animate-bounce" style={{ animationDuration: "3.2s" }}>
                <Flame className="text-[#FFD166] animate-pulse" size={28} fill="#FFD166" />
                <span className="text-[9px] font-display font-black text-ninja-yellow uppercase bg-black px-2 py-0.5 rounded-lg shadow-md">HOT!</span>
              </div>

              {/* Custom SVG Logo with Tagline (Mascot potato with katanas) */}
              <Logo showTagline={true} size={195} className="relative z-10 animate-bounce-subtle" />

              {/* Action weapon effect trail */}
              <div className="absolute -bottom-2 w-48 h-1.5 bg-gradient-to-r from-transparent via-[#E63946] to-transparent animate-pulse" />
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING ACTION ALERT BAR FOR ADD TO CART FEEDBACK */}
      {successMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#FFD166] text-black px-5 py-3 rounded-2xl shadow-2xl font-display font-black text-xs md:text-sm uppercase tracking-wide flex items-center gap-2 animate-bounce">
          <Zap size={16} fill="black" className="animate-pulse" />
          {successMessage}
        </div>
      )}

      {/* DYNAMIC MENU GRID SECTION - TOP 6 BESTSELLERS */}
      <section id="homepage-menu-grid" className="space-y-8 scroll-mt-24">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Flame size={20} className="text-ninja-yellow" fill="#FFD166" />
              <span className="font-mono text-xs text-ninja-yellow tracking-[0.25em] uppercase font-bold">TOP 6 BESTSELLERS</span>
            </div>
            <h2 className="font-sans text-4xl md:text-5.5xl font-black uppercase tracking-tight text-white mt-1">
              BEST SELLING <span className="text-[#e63946]">WEAPONS OF FEAST</span>
            </h2>
            <p className="text-gray-200 font-sans text-xs md:text-sm max-w-xl mt-2 font-medium">
              Banani's most wanted, cheese-loaded, and crowd-favorite comfort dishes. Hand-crafted fresh daily!
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Search best sellers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#1A1A1A] text-white placeholder-gray-300 font-mono text-xs py-3.5 pl-10 pr-4 rounded-2xl outline-none shadow-lg focus:ring-2 focus:ring-ninja-yellow transition font-semibold"
            />
            <Search className="absolute left-3.5 top-3.5 text-ninja-yellow" size={16} />
          </div>
        </div>



        {/* Live Cart Brief Header */}
        {cart.length > 0 && (
          <div className="bg-zinc-900 rounded-2xl p-4 flex items-center justify-between text-xs font-mono shadow-lg">
            <div className="flex items-center gap-2 text-white">
              <ShoppingBag size={14} className="text-ninja-yellow shrink-0" />
              <span>YOU HAVE <strong className="text-ninja-yellow">{cart.reduce((acc, c) => acc + c.quantity, 0)} ITEMS</strong> READY IN CART</span>
            </div>
            <button
              onClick={() => onNavigate("menu")}
              className="text-[#E63946] hover:text-white transition font-black tracking-widest uppercase flex items-center gap-1 shrink-0"
            >
              GO TO CHECKOUT STATION 🛒
            </button>
          </div>
        )}

        {/* Main Menu Grid */}
        {filteredMainItems.length === 0 ? (
          <div className="text-center py-12 bg-zinc-900 rounded-2xl shadow-md">
            <p className="text-gray-400 font-mono text-sm">No ninja weapons matched your search. Try another query or reload!</p>
            <button onClick={() => { setSearchQuery(""); setSelectedCategory("All"); }} className="mt-4 text-xs font-mono font-bold text-ninja-yellow underline uppercase">Reset Filters</button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMainItems.map((item) => {
              const quantityInCart = getItemQty(item.id);
              return (
                <div
                  key={item.id}
                  className="bg-[#141416]/90 hover:bg-[#1a1a1e] rounded-2xl p-5 flex flex-col justify-between space-y-4 group transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-ninja-red/15 hover:-translate-y-1"
                >
                  {/* Photo Space - Frameless & Classy */}
                  <div className="relative rounded-xl overflow-hidden h-52 bg-zinc-950 border-none">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                    {/* Badging tags */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
                      <span className="px-2.5 py-1 bg-[#E63946] text-white font-mono text-[9px] font-black tracking-wider uppercase rounded-lg shadow-md">
                        {item.category}
                      </span>
                      {item.isPopular && (
                        <span className="px-2.5 py-1 bg-ninja-yellow text-black font-mono text-[9px] font-black tracking-wider uppercase rounded-lg shadow-md flex items-center gap-1">
                          <Star size={8} fill="black" /> BESTSELLER
                        </span>
                      )}
                    </div>

                    {/* Spicy/Cheese tags */}
                    <div className="absolute bottom-3 right-3 flex gap-1.5">
                      {item.isSpicy && (
                        <span className="p-1.5 bg-black/80 backdrop-blur-md rounded-full text-ninja-red shadow-md" title="Spicy">
                          <Flame size={12} fill="#E63946" />
                        </span>
                      )}
                      {item.cheeseLoaded && (
                        <span className="px-2.5 py-1 bg-black/80 backdrop-blur-md text-ninja-yellow font-mono text-[9px] font-bold rounded-lg shadow-md">
                          🧀 CHEESE
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-1.5">
                    <h3 className="font-sans text-xl font-bold text-white group-hover:text-[#e63946] transition-colors leading-tight uppercase">
                      {item.name}
                    </h3>
                    <p className="text-gray-200 text-xs leading-relaxed font-medium line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  {/* Bottom details & Cart triggers - Classy & Frameless Price */}
                  <div className="pt-2 flex items-center justify-between">
                    <div>
                      <span className="text-gray-500 font-mono text-[9px] uppercase font-bold block tracking-widest leading-none">PRICE</span>
                      <span className="text-[#FFD166] font-display font-black text-2xl leading-none drop-shadow-sm">BDT {item.price}</span>
                    </div>

                    {quantityInCart > 0 ? (
                      <div className="flex items-center gap-2 bg-zinc-900 rounded-xl p-1 shadow-inner">
                        <button
                          onClick={() => onUpdateCartQty(item.id, -1)}
                          className="w-7 h-7 flex items-center justify-center bg-zinc-800 text-white rounded-lg hover:bg-ninja-red hover:text-white transition cursor-pointer font-bold text-xs"
                        >
                          <Minus size={10} />
                        </button>
                        <span className="w-6 text-center text-xs font-mono font-black text-ninja-yellow">{quantityInCart}</span>
                        <button
                          onClick={() => onUpdateCartQty(item.id, 1)}
                          className="w-7 h-7 flex items-center justify-center bg-zinc-800 text-white rounded-lg hover:bg-ninja-yellow hover:text-black transition cursor-pointer font-bold text-xs"
                        >
                          <Plus size={10} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAddToCartWithEffect(item)}
                        className="px-4 py-2.5 bg-gradient-to-r from-ninja-yellow to-ninja-red text-black font-display font-black text-xs rounded-xl shadow-md hover:brightness-110 transition cursor-pointer uppercase tracking-wider"
                      >
                        + ADD TO ORDER
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* VIEW FULL MENU BUTTON */}
        <div className="text-center pt-4">
          <button
            onClick={() => onNavigate("menu")}
            className="px-8 py-4 bg-[#e63946] hover:bg-red-600 text-white font-mono text-xs font-bold uppercase tracking-widest rounded-2xl shadow-xl hover:shadow-red-600/30 transition-all transform hover:-translate-y-0.5 cursor-pointer inline-flex items-center gap-2 group"
          >
            <span>🗡️</span> EXPLORE ALL MENU WEAPONS
          </button>
        </div>
      </section>

      {/* DYNAMIC ADD-ONS SECTION */}
      <section className="bg-[#121212] rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden">
        {/* Crossed swords background graphic effect */}
        <div className="absolute right-4 top-4 text-zinc-900 font-display font-black text-7xl select-none pointer-events-none opacity-20">
          ADD-ONS
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start relative z-10">
          <div className="lg:max-w-xs space-y-4">
            <div className="inline-flex items-center gap-1 text-ninja-yellow font-mono text-[10px] font-black uppercase tracking-widest">
              <Sparkles size={12} className="animate-pulse" />
              UPGRADE YOUR WEAPONRY
            </div>
            <h3 className="font-sans text-3xl md:text-4.5xl font-black uppercase text-white leading-none">
              ADD‑ONS & <span className="text-ninja-red">EXTRAS</span>
            </h3>
            <p className="text-gray-400 text-xs md:text-sm leading-relaxed">
              Double the impact of your order. Squeeze extra molten cheese pools, stack house-made dill pickles, or load an extra bullet of seasoned minced beef or chicken chunks!
            </p>
            <div className="p-3 bg-black/60 rounded-xl text-gray-400 text-[10px] font-mono uppercase tracking-wide shadow-inner">
              *Add-ons can be customized and attached to any main item or enjoyed as a side companion!
            </div>
          </div>

          <div className="flex-1 w-full grid sm:grid-cols-2 gap-4">
            {addOnItems.map((addon) => {
              const qtyInCart = getItemQty(addon.id);
              return (
                <div
                  key={addon.id}
                  className="bg-[#1A1A1A] rounded-2xl p-4 flex items-center justify-between gap-4 transition group shadow-md hover:bg-zinc-800/80"
                >
                  <div className="flex items-center gap-3">
                    {/* Tiny thumbnail */}
                    <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 shadow">
                      <img src={addon.image} alt={addon.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <h4 className="font-display text-sm font-black text-[#FFD166] uppercase group-hover:text-white transition leading-none">
                        {addon.name}
                      </h4>
                      <p className="text-[10px] text-gray-400 mt-1 font-mono">BDT {addon.price}</p>
                    </div>
                  </div>

                  {qtyInCart > 0 ? (
                    <div className="flex items-center gap-1.5 bg-black rounded-xl p-1 shadow-inner">
                      <button
                        onClick={() => onUpdateCartQty(addon.id, -1)}
                        className="w-6 h-6 flex items-center justify-center bg-zinc-900 text-white hover:bg-ninja-red rounded-lg transition cursor-pointer text-[10px]"
                      >
                        -
                      </button>
                      <span className="w-5 text-center text-[10px] font-mono font-bold text-white">{qtyInCart}</span>
                      <button
                        onClick={() => onUpdateCartQty(addon.id, 1)}
                        className="w-6 h-6 flex items-center justify-center bg-zinc-900 text-white hover:bg-ninja-yellow hover:text-black rounded-lg transition cursor-pointer text-[10px]"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleAddToCartWithEffect(addon)}
                      className="px-3 py-1.5 bg-gradient-to-r from-ninja-yellow to-ninja-red text-black rounded-xl transition font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer shadow-sm"
                    >
                      + ADD
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SOCIAL MEDIA METRICS */}
      <section className="space-y-6">
        <div className="grid md:grid-cols-12 gap-8 items-center bg-zinc-900 p-8 rounded-3xl shadow-2xl">
          <div className="md:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-ninja-yellow font-mono text-[10px] font-black uppercase tracking-wider">
              <Users size={16} /> LIVE INSTANT SYNC
            </div>
            <h3 className="font-sans text-3xl md:text-4xl font-black uppercase tracking-tight text-white">
              DHAKA'S <span className="text-[#e63946]">CHEESE COMMUNITY</span>
            </h3>
            <p className="text-gray-200 text-sm font-medium leading-relaxed">
              Our ninja army is growing exponentially in Banani. We share our sticky cheese pulls, customer wins, and stealth monsoon updates daily! Join us and use <span className="text-ninja-yellow font-bold">#NinjaPotato</span> to get featured.
            </p>
            <div className="flex items-center gap-6 py-2">
              <div>
                <div className="text-3xl md:text-4xl font-sans font-black text-ninja-red">
                  {followerCount.toLocaleString()}
                </div>
                <div className="text-xs text-gray-300 font-mono font-bold">FOLLOWERS</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-sans font-black text-white">
                  98%
                </div>
                <div className="text-xs text-gray-300 font-mono font-bold">SATISFACTION</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-sans font-black text-[#FFD166] uppercase">
                  Banani
                </div>
                <div className="text-xs text-gray-300 font-mono font-bold">ORIGIN</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://instagram.com/YourNinjaPotato"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:opacity-90 rounded-sm text-white font-mono text-xs font-bold"
              >
                <Instagram size={14} /> Instagram
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded-sm text-white font-mono text-xs font-bold"
              >
                <Facebook size={14} /> Facebook
              </a>
            </div>
          </div>

          <div className="md:col-span-7">
            <div className="text-[10px] text-gray-500 font-mono font-black uppercase tracking-widest mb-3 flex justify-between">
              <span>📷 RECENT DISPATCHES (@yourninjapotato)</span>
              <span className="text-[#FFD166] animate-pulse">● STACKED FEED</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="relative group overflow-hidden rounded-2xl bg-zinc-900 aspect-square shadow-md">
                <img
                  src="https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=300&auto=format&fit=crop&q=80"
                  alt="Post 1"
                  className="w-full h-full object-cover transition duration-300 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition duration-300 flex flex-col items-center justify-center text-white text-xs gap-1">
                  <span className="flex items-center gap-1 font-bold"><Heart size={12} className="text-ninja-red" /> 420</span>
                  <span className="flex items-center gap-1"><MessageSquare size={12} /> 72</span>
                </div>
              </div>
              <div className="relative group overflow-hidden rounded-2xl bg-zinc-900 aspect-square shadow-md">
                <img
                  src="https://images.unsplash.com/photo-1586816001966-79b736744398?w=300&auto=format&fit=crop&q=80"
                  alt="Post 2"
                  className="w-full h-full object-cover transition duration-300 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition duration-300 flex flex-col items-center justify-center text-white text-xs gap-1">
                  <span className="flex items-center gap-1 font-bold"><Heart size={12} className="text-ninja-red" /> 290</span>
                  <span className="flex items-center gap-1"><MessageSquare size={12} /> 29</span>
                </div>
              </div>
              <div className="relative group overflow-hidden rounded-2xl bg-zinc-900 aspect-square shadow-md">
                <img
                  src={shawarmaDaggerImg}
                  alt="Shawarma Dagger Post 3"
                  className="w-full h-full object-cover transition duration-300 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition duration-300 flex flex-col items-center justify-center text-white text-xs gap-1">
                  <span className="flex items-center gap-1 font-bold"><Heart size={12} className="text-ninja-red" /> 512</span>
                  <span className="flex items-center gap-1"><MessageSquare size={12} /> 94</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
