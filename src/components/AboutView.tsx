import { useState } from "react";
import { MapPin, Phone, Mail, Clock, ShieldCheck, Heart, ChefHat } from "lucide-react";

export default function AboutView() {
  const [coordsCopied, setCoordsCopied] = useState(false);

  const handleCopyCoordinates = () => {
    navigator.clipboard.writeText("23.7915571, 90.4035659");
    setCoordsCopied(true);
    setTimeout(() => setCoordsCopied(false), 3000);
  };

  return (
    <div id="about-view" className="space-y-12">
      {/* HEADER HERO */}
      <section className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-ninja-red/20 text-white text-xs font-mono font-bold rounded-xl tracking-widest uppercase shadow-sm">
          ⛩️ WELCOME TO OUR BANANI HIDEOUT
        </div>
        <h2 className="font-sans text-4xl md:text-5xl font-black text-white uppercase tracking-tight">
          THE LEGEND OF NINJA <span className="text-[#e63946]">POTATO</span>
        </h2>
        <p className="text-gray-200 text-sm md:text-base leading-relaxed font-medium">
          Born from a passion for ultimate comfort food, Ninja Potato was created to bring irresistible golden crunch, stretchy mozzarella perfection, and pure joy to foodies all across Dhaka!
        </p>
      </section>

      {/* THREE PILLARS (NINJA CODE) */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="bg-zinc-900 rounded-3xl p-6 text-center space-y-3 shadow-xl hover:shadow-2xl transition-all duration-300">
          <div className="mx-auto w-12 h-12 bg-ninja-red/20 flex items-center justify-center text-[#e63946] rounded-2xl">
            <ChefHat size={24} />
          </div>
          <h3 className="font-sans text-lg font-bold uppercase text-white tracking-wide">Handcrafted Quality</h3>
          <p className="text-gray-200 text-xs leading-relaxed font-medium">
            Every loaded fry box and corn dog is made fresh to order using premium cheeses and secret aromatic seasonings. No compromises, only perfection!
          </p>
        </div>

        <div className="bg-zinc-900 rounded-3xl p-6 text-center space-y-3 shadow-xl hover:shadow-2xl transition-all duration-300">
          <div className="mx-auto w-12 h-12 bg-ninja-yellow/20 flex items-center justify-center text-ninja-yellow rounded-2xl">
            <ShieldCheck size={24} />
          </div>
          <h3 className="font-sans text-lg font-bold uppercase text-white tracking-wide">Pristine Kitchen Standards</h3>
          <p className="text-gray-200 text-xs leading-relaxed font-medium">
            Our kitchen maintains strict hygiene standards. Every single ingredient is carefully inspected and prepared with utmost safety and love.
          </p>
        </div>

        <div className="bg-zinc-900 rounded-3xl p-6 text-center space-y-3 shadow-xl hover:shadow-2xl transition-all duration-300">
          <div className="mx-auto w-12 h-12 bg-orange-500/20 flex items-center justify-center text-orange-400 rounded-2xl">
            <Heart size={24} />
          </div>
          <h3 className="font-sans text-lg font-bold uppercase text-white tracking-wide">Dhaka Community First</h3>
          <p className="text-gray-200 text-xs leading-relaxed font-medium">
            From Banani to every corner of Dhaka, we are dedicated to bringing big smiles, memorable cheese pulls, and warm community vibes to everyone!
          </p>
        </div>
      </section>

      {/* LOCATION & CONTACT DETAILS SECTION */}
      <section className="grid lg:grid-cols-12 gap-8 items-stretch">
        {/* Contact/Location block */}
        <div className="lg:col-span-5 bg-zinc-900 rounded-3xl p-6 md:p-8 space-y-6 flex flex-col justify-between shadow-2xl">
          <div className="space-y-6">
            <h3 className="font-sans text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
              <span>📍</span> HEADQUARTERS INTEL
            </h3>

            <div className="space-y-5">
              <div className="flex gap-3.5 items-start">
                <div className="w-9 h-9 rounded-xl bg-ninja-red/20 flex items-center justify-center text-[#e63946] shrink-0 mt-0.5">
                  <MapPin size={18} />
                </div>
                <div className="text-xs space-y-1">
                  <span className="font-mono text-[9px] font-black text-ninja-yellow uppercase tracking-widest block">TACTICAL LOCATION</span>
                  <p className="text-gray-200 font-sans font-medium leading-relaxed">
                    Block C, House 93, Road No 6,<br />
                    Banani Model Town, Dhaka, Bangladesh.
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <div className="w-9 h-9 rounded-xl bg-ninja-yellow/20 flex items-center justify-center text-ninja-yellow shrink-0 mt-0.5">
                  <Phone size={18} />
                </div>
                <div className="text-xs space-y-1">
                  <span className="font-mono text-[9px] font-black text-ninja-yellow uppercase tracking-widest block">HOTLINE TELEPATHY</span>
                  <a href="tel:+8801401258028" className="text-white font-sans font-bold hover:text-ninja-yellow transition-colors text-sm inline-block">
                    +8801401258028
                  </a>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <div className="w-9 h-9 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-400 shrink-0 mt-0.5">
                  <Mail size={18} />
                </div>
                <div className="text-xs space-y-1">
                  <span className="font-mono text-[9px] font-black text-ninja-yellow uppercase tracking-widest block">DIGITAL SCROLL DISPATCH</span>
                  <a href="mailto:yourninjapotato@gmail.com" className="text-gray-200 font-sans hover:text-ninja-yellow font-medium transition-colors inline-block break-all">
                    yourninjapotato@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <div className="w-9 h-9 rounded-xl bg-green-500/20 flex items-center justify-center text-green-400 shrink-0 mt-0.5">
                  <Clock size={18} />
                </div>
                <div className="text-xs space-y-1">
                  <span className="font-mono text-[9px] font-black text-ninja-yellow uppercase tracking-widest block">MISSION HOURS</span>
                  <p className="text-gray-200 font-sans font-medium leading-relaxed">
                    Everyday: 12:00 PM – 11:30 PM (Dhaka Time)
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-zinc-800/80 flex flex-col gap-2.5">
            <a
              href="tel:+8801401258028"
              className="w-full py-3 bg-gradient-to-r from-ninja-yellow via-amber-500 to-[#E63946] text-black text-center font-sans font-black text-xs uppercase tracking-wider rounded-xl transition-all duration-300 shadow-md hover:brightness-110 flex items-center justify-center gap-2"
            >
              <Phone size={14} /> Call HQ Hotline Now
            </a>
            <a
              href="mailto:yourninjapotato@gmail.com"
              className="w-full py-3 bg-zinc-950 hover:bg-zinc-800 text-gray-200 hover:text-white text-center font-sans font-bold text-xs rounded-xl transition-all border border-zinc-800 flex items-center justify-center gap-2"
            >
              <Mail size={14} /> Transmit Email Scroll
            </a>
          </div>
        </div>

        {/* Tactical interactive map mockup */}
        <div className="lg:col-span-7 bg-zinc-900 rounded-3xl p-4 flex flex-col justify-between overflow-hidden relative min-h-80 shadow-2xl">
          <div className="absolute inset-0 bg-radial from-ninja-red/5 to-transparent pointer-events-none" />
          
          {/* Aesthetic map illustration background */}
          <div className="flex-1 bg-zinc-950 rounded-2xl relative overflow-hidden flex items-center justify-center">
            {/* Grid grid lines */}
            <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-10">
              {Array.from({ length: 36 }).map((_, i) => (
                <div key={i} className="border border-white/40" />
              ))}
            </div>

            {/* Simulated streets lines */}
            <div className="absolute w-full h-4 bg-zinc-800/60 top-1/4 transform -rotate-12" />
            <div className="absolute w-full h-6 bg-zinc-800/60 top-2/3 transform rotate-6" />
            <div className="absolute w-4 h-full bg-zinc-800/60 left-1/3 transform rotate-45" />
            <div className="absolute w-6 h-full bg-zinc-800/60 right-1/4 transform -rotate-12" />

            {/* Landmark tags */}
            <span className="absolute top-8 left-12 text-[8px] font-mono font-bold text-gray-400 uppercase tracking-widest bg-black/80 px-2 py-1 rounded-md">BANANI LAKE</span>
            <span className="absolute bottom-8 right-16 text-[8px] font-mono font-bold text-gray-400 uppercase tracking-widest bg-black/80 px-2 py-1 rounded-md">ROAD 11 SHOPPING HUB</span>

            {/* Pin Target */}
            <div className="relative z-10 flex flex-col items-center">
              <span className="w-12 h-12 bg-ninja-red/20 rounded-full animate-ping absolute -top-2" />
              <div className="w-10 h-10 bg-ninja-red rounded-2xl flex items-center justify-center shadow-lg relative z-10 transform hover:scale-110 transition duration-300 cursor-pointer">
                <span className="text-lg">🥷</span>
              </div>
              <div className="mt-2 bg-zinc-900 border border-ninja-yellow/50 rounded-xl py-1.5 px-3 text-[9px] font-mono font-bold tracking-wider text-white text-center shadow-xl">
                <span className="text-ninja-yellow font-bold">NINJA POTATO HQ</span><br />
                BANANI ROAD 6 HOUSE 93
              </div>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs">
              <span className="text-gray-400 font-mono font-bold tracking-wider text-[9px] block">MAP RADAR INTEL</span>
              <p className="text-white font-bold font-sans uppercase">Banani Model Town, Road 6 Sector</p>
            </div>
            <div className="flex items-center gap-2">
              {coordsCopied && (
                <span className="text-[10px] text-ninja-yellow font-mono font-bold uppercase tracking-wider bg-ninja-yellow/10 rounded-xl px-2.5 py-1">
                  COORDINATES SECURED!
                </span>
              )}
              <button
                onClick={handleCopyCoordinates}
                className="px-4 py-2 bg-ninja-yellow hover:bg-white text-black font-mono text-xs font-bold rounded-xl transition shrink-0 cursor-pointer shadow-md"
              >
                Copy Coordinates 🗺️
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
