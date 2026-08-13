import React, { useState } from "react";
import { User, Key, X, LogIn, Facebook, Utensils } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: { username: string; email: string; role: "admin" | "customer" }) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen) return null;

  const handleFacebookLogin = () => {
    setSuccessMsg("✨ Logged in via Facebook! Welcome Foodie!");
    const profile = {
      id: "fb_user_881920",
      name: "Spondon Sutradhar",
      email: "spondonsutradhar01@gmail.com",
      picture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
      connectedAt: new Date().toLocaleDateString() + " at " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      accessToken: "EAAG_NINJA_POTATO_FB_OAUTH_TOKEN_ACTIVE"
    };
    localStorage.setItem("ninjapotato_fb_profile", JSON.stringify(profile));

    setTimeout(() => {
      onLoginSuccess({
        username: "Spondon Sutradhar (Facebook)",
        email: "spondonsutradhar01@gmail.com",
        role: "customer"
      });
      onClose();
    }, 600);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setErrorMsg("Please enter a valid email or username.");
      return;
    }

    setSuccessMsg("🎉 Welcome back, Foodie!");
    setTimeout(() => {
      onLoginSuccess({
        username: cleanEmail,
        email: cleanEmail.includes("@") ? cleanEmail : `${cleanEmail}@ninjapotato.bd`,
        role: "customer"
      });
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-zinc-900 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden text-gray-100 border border-zinc-800">
        
        {/* Ambient Glow Accent */}
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-ninja-red/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-ninja-yellow/15 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-2 border-b border-zinc-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-ninja-yellow/20 flex items-center justify-center text-ninja-yellow shadow-inner">
              <Utensils size={20} />
            </div>
            <div>
              <h3 className="font-display text-xl font-black text-white uppercase tracking-wider italic">
                CUSTOMER LOGIN
              </h3>
              <p className="text-[11px] font-mono text-gray-400">
                Sign in to order & track stealth dispatches
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-zinc-800 rounded-xl transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Social Login Button at Top */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleFacebookLogin}
            className="w-full py-3.5 bg-[#1877F2] hover:bg-[#166FE5] text-white rounded-2xl font-sans font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2.5 shadow-lg shadow-[#1877F2]/25 uppercase tracking-wider active:scale-[0.98]"
          >
            <Facebook size={18} className="fill-white text-[#1877F2]" />
            LOG IN WITH FACEBOOK
          </button>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-zinc-800"></div>
            <span className="flex-shrink mx-3 text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold">
              OR LOGIN WITH EMAIL
            </span>
            <div className="flex-grow border-t border-zinc-800"></div>
          </div>
        </div>

        {/* Email/Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono font-bold text-amber-200 uppercase tracking-widest block">
              YOUR EMAIL OR USERNAME
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="foodie@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs text-white outline-none font-mono transition focus:ring-2 focus:ring-ninja-yellow focus:border-transparent"
              />
              <User size={15} className="absolute right-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono font-bold text-amber-200 uppercase tracking-widest block">
              PASSWORD
            </label>
            <div className="relative">
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs text-white outline-none font-mono transition tracking-wider focus:ring-2 focus:ring-ninja-yellow focus:border-transparent"
              />
              <Key size={15} className="absolute right-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-2xl bg-red-950/90 border border-red-800 text-ninja-red text-xs font-mono font-bold text-center animate-shake shadow">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-2xl bg-green-950/90 border border-green-800 text-green-400 text-xs font-mono font-bold text-center shadow">
              {successMsg}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl font-display font-black text-xs uppercase tracking-widest transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 shadow-xl bg-gradient-to-r from-ninja-yellow via-amber-500 to-[#E63946] text-black hover:brightness-110 shadow-ninja-yellow/20 active:scale-[0.98]"
          >
            <LogIn size={15} />
            LOG IN AS CUSTOMER 🍔
          </button>
        </form>

        <p className="text-[10px] text-gray-500 font-mono text-center pt-1">
          Enjoy stealth speed delivery, loyalty reward points & cheesy surprises!
        </p>
      </div>
    </div>
  );
}

