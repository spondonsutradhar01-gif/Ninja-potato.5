import { useState, useEffect } from "react";
import { MenuItem, CartItem, LoyaltyUser } from "../types";
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  Search, 
  Flame, 
  Award, 
  MapPin, 
  Phone, 
  Banknote, 
  Copy, 
  Check, 
  QrCode, 
  CheckCircle2, 
  ShieldCheck, 
  AlertCircle,
  Star
} from "lucide-react";
import { INITIAL_MENU } from "../data";
import { fetchLoyaltyUser, registerLoyaltyUser, recordLoyaltyVisit, subscribeToMenu } from "../lib/dbService";
import confetti from "canvas-confetti";

// Safely parse an API response as JSON, even when the server returned
// something unexpected (a 404 HTML page, a 500 from a crashed function,
// a proxy error page, etc). Without this, `res.json()` throws a generic
// "Unexpected token <" SyntaxError that gets swallowed by the outer
// catch and shown to the customer as a useless "check your connection"
// message, hiding the real problem (wrong route, missing env var, ...).
async function readJsonResponse(res: Response): Promise<any> {
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    const text = await res.text();
    console.error(`Non-JSON API response (HTTP ${res.status}) from ${res.url}:`, text.slice(0, 500));
    throw new Error(`Order API returned HTTP ${res.status} ${res.statusText || ""}`.trim());
  }
  return res.json();
}

interface MenuViewProps {
  cart: CartItem[];
  onAddToCart: (item: MenuItem) => void;
  onUpdateCartQty: (itemId: string, change: number) => void;
  onClearCart: () => void;
}

export default function MenuView({ cart, onAddToCart, onUpdateCartQty, onClearCart }: MenuViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyCheese, setOnlyCheese] = useState(false);
  const [onlySpicy, setOnlySpicy] = useState(false);

  // Checkout modal flow states
  const [showCheckout, setShowCheckout] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");
  const [addressInput, setAddressInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bkash">("cod");
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // Live menu, kept in sync with the admin dashboard in real time
  const [liveMenu, setLiveMenu] = useState<MenuItem[]>(INITIAL_MENU);

  const [loyaltyMember, setLoyaltyMember] = useState<LoyaltyUser | null>(null);
  const [hasSearchedLoyalty, setHasSearchedLoyalty] = useState(false);
  const [checkoutComplete, setCheckoutComplete] = useState(false);
  const [earnedPoints, setEarnedPoints] = useState(0);

  const [completedOrderDetails, setCompletedOrderDetails] = useState<{
    orderId: string;
    name: string;
    phone: string;
    address: string;
    paymentMethod: "cod" | "bkash";
    trxId?: string;
    total: number;
    items: CartItem[];
    timestamp: string;
  } | null>(null);

  const cartTotal = cart.reduce((acc, c) => acc + c.menuItem.price * c.quantity, 0);

  // Subscribe to the live menu (managed by the admin dashboard). Falls back
  // to the bundled INITIAL_MENU if Firestore is briefly unreachable.
  useEffect(() => {
    const unsubscribe = subscribeToMenu((items) => setLiveMenu(items));
    return () => unsubscribe();
  }, []);

  // After paying with bKash, the customer's browser gets redirected back
  // here by our server with ?bkash=success&orderId=...&trx=... (or
  // ?bkash=failed / ?bkash=cancelled). Pick that up and show the right
  // confirmation screen, using the checkout details we stashed in
  // sessionStorage right before sending the customer to bKash.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const bkashResult = params.get("bkash");
    if (!bkashResult) return;

    if (bkashResult === "success") {
      const orderId = params.get("orderId") || "";
      const trx = params.get("trx") || "";
      const savedRaw = sessionStorage.getItem("ninjapotato_pending_checkout");
      const saved = savedRaw ? JSON.parse(savedRaw) : null;

      setCompletedOrderDetails({
        orderId,
        name: saved?.name || "Stealth Customer",
        phone: saved?.phone || "",
        address: saved?.address || "",
        paymentMethod: "bkash",
        trxId: trx,
        total: saved?.total || 0,
        items: saved?.items || [],
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });
      setEarnedPoints(saved?.pointsGained || 0);
      setShowCheckout(true);
      setCheckoutComplete(true);
      onClearCart();
      sessionStorage.removeItem("ninjapotato_pending_checkout");
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.5 }, colors: ["#fbbf24", "#e11d48", "#121212", "#e2136e"] });
    } else {
      setValidationError(
        bkashResult === "cancelled"
          ? "bKash payment was cancelled. Your cart is still here — try again when ready."
          : "bKash payment failed or wasn't completed. Please try again."
      );
      setShowCheckout(true);
      setPaymentMethod("bkash");
    }

    // Clean the URL so refreshing doesn't replay this
    window.history.replaceState({}, "", window.location.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const BKASH_NUMBER = "01889039742";

  const categories = [
    "All",
    "Mocktails",
    "Iced Tea",
    "Poutine",
    "Jacket Potatoes",
    "Corndogs",
    "Add Ons",
    "Threaded Chicken",
    "Ramen",
    "Fries & Croquettes"
  ];

  const filteredItems = liveMenu.filter((item) => {
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCheese = !onlyCheese || item.cheeseLoaded;
    const matchesSpicy = !onlySpicy || item.isSpicy;
    return matchesCategory && matchesSearch && matchesCheese && matchesSpicy;
  });

  // Copy bKash Number
  const handleCopyBkashNumber = () => {
    navigator.clipboard.writeText(BKASH_NUMBER);
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 2500);
  };

  // Search/Verify loyalty
  const handleCheckLoyalty = async () => {
    if (!phoneInput || phoneInput.trim().length < 6) return;
    const user = await fetchLoyaltyUser(phoneInput.trim());
    setLoyaltyMember(user);
    setHasSearchedLoyalty(true);
  };

  // Register loyalty
  const handleRegisterLoyalty = async () => {
    if (!phoneInput || !nameInput) return;
    const user = await registerLoyaltyUser(phoneInput.trim(), nameInput.trim());
    setLoyaltyMember(user);
    setHasSearchedLoyalty(true);
    // confetti splash!
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 },
      colors: ["#fbbf24", "#e11d48", "#121212"]
    });
  };

  // Confirm Order: Cash on Delivery saves straight to the shared database;
  // bKash redirects the customer to bKash's real hosted payment page.
  const handleConfirmOrder = async () => {
    if (cartTotal === 0) return;
    setValidationError("");

    // Validate Address
    if (!addressInput || addressInput.trim().length < 5) {
      setValidationError("Please enter your complete delivery address in Dhaka/Banani.");
      return;
    }

    // Validate Phone
    if (!phoneInput || phoneInput.trim().length < 8) {
      setValidationError("Please enter a valid phone number for stealth delivery.");
      return;
    }

    const finalTotal = Math.round(cartTotal * 1.05);
    const customerName = nameInput.trim() || loyaltyMember?.name || "Stealth Customer";
    const orderItems = cart.map((c) => ({
      id: c.menuItem.id,
      name: c.menuItem.name,
      price: c.menuItem.price,
      quantity: c.quantity,
    }));
    const pointsGained = Math.round(cartTotal * 0.1);

    setIsPlacingOrder(true);
    try {
      if (paymentMethod === "bkash") {
        // Stash the checkout details so we can show a confirmation once
        // bKash redirects the customer back to this page.
        sessionStorage.setItem(
          "ninjapotato_pending_checkout",
          JSON.stringify({
            name: customerName,
            phone: phoneInput.trim(),
            address: addressInput.trim(),
            total: finalTotal,
            items: cart,
            pointsGained,
          })
        );

        const res = await fetch("/api/bkash/create-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName,
            customerPhone: phoneInput.trim(),
            deliveryAddress: addressInput.trim(),
            items: orderItems,
            totalAmount: finalTotal,
          }),
        });
        const data = await readJsonResponse(res);

        if (data.status === "success" && data.bkashURL) {
          if (loyaltyMember) {
            // A loyalty-write failure must never block sending the
            // customer to the real bKash payment page.
            try {
              await recordLoyaltyVisit(loyaltyMember.phone, cartTotal);
            } catch (err) {
              console.warn("Loyalty update failed before bKash redirect:", err);
            }
          }
          // Send the customer to bKash's real payment page. They'll be
          // redirected right back here once they finish paying.
          window.location.href = data.bkashURL;
          return;
        }

        sessionStorage.removeItem("ninjapotato_pending_checkout");
        setValidationError(data.message || "Could not start bKash payment. Please try again.");
        return;
      }

      // Cash on Delivery
      const res = await fetch("/api/orders/cod", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone: phoneInput.trim(),
          deliveryAddress: addressInput.trim(),
          items: orderItems,
          totalAmount: finalTotal,
        }),
      });
      const data = await readJsonResponse(res);

      if (!res.ok || data.status !== "success") {
        setValidationError(data.message || `Could not place order (HTTP ${res.status}). Please try again.`);
        return;
      }

      // The order is already saved at this point. A loyalty-write failure
      // must never make a successful order look like it failed.
      if (loyaltyMember) {
        try {
          await recordLoyaltyVisit(loyaltyMember.phone, cartTotal);
        } catch (err) {
          console.warn("Loyalty update failed after successful order:", err);
        }
      }
      setEarnedPoints(pointsGained);
      setCompletedOrderDetails({
        orderId: data.order.id,
        name: customerName,
        phone: phoneInput.trim(),
        address: addressInput.trim(),
        paymentMethod: "cod",
        total: finalTotal,
        items: [...cart],
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });
      setCheckoutComplete(true);
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.5 },
        colors: ["#fbbf24", "#e11d48", "#121212", "#e2136e"],
      });
    } catch (err) {
      console.error("Checkout error:", err);
      setValidationError(
        err instanceof Error
          ? err.message
          : "Something went wrong placing your order. Please check your connection and try again."
      );
      sessionStorage.removeItem("ninjapotato_pending_checkout");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleResetCheckout = () => {
    onClearCart();
    setShowCheckout(false);
    setCheckoutComplete(false);
    setPhoneInput("");
    setNameInput("");
    setAddressInput("");
    setValidationError("");
    setLoyaltyMember(null);
    setHasSearchedLoyalty(false);
  };

  return (
    <div id="menu-view" className={`grid lg:grid-cols-12 gap-6 sm:gap-8 items-start relative ${cart.length > 0 ? "pb-24 lg:pb-0" : ""}`}>
      {/* MENU ITEMS COLUMN */}
      <div className={`${cart.length > 0 ? "lg:col-span-8" : "lg:col-span-12"} space-y-6 transition-all duration-300`}>
        {/* FILTERS & SEARCH */}
        <div className="bg-[#121215] border border-zinc-800/80 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 space-y-3.5 sm:space-y-4 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
            <h2 className="font-display text-base sm:text-xl font-black text-white flex items-center gap-2 uppercase tracking-tight">
              <span>🗡️</span> THE NINJA <span className="text-[#e63946]">POTATO</span> MENU
            </h2>
            <div className="relative w-full md:w-72">
              <input
                type="text"
                placeholder="Search cheesy weapons..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#18181c] border border-zinc-800/90 rounded-full py-2.5 sm:py-3 px-4 pl-10 text-xs sm:text-sm text-gray-200 placeholder:text-gray-500 outline-none focus:border-[#e63946]/70 focus:ring-1 focus:ring-[#e63946]/40 transition shadow-inner font-mono"
              />
              <Search size={16} className="absolute left-3.5 top-3 sm:top-3.5 text-gray-400" />
            </div>
          </div>

          {/* Categories Buttons - Responsive Grid Wrap & Touch Friendly */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`w-[calc(50%-0.25rem)] sm:w-auto px-4 py-2.5 text-[11px] sm:text-xs font-display font-black uppercase tracking-wider rounded-xl sm:rounded-2xl transition cursor-pointer text-center whitespace-nowrap min-h-[40px] shrink-0 active:scale-95 ${
                  selectedCategory === cat
                    ? "bg-gradient-to-r from-[#ff9f1c] via-[#ffbf69] to-[#e63946] text-black shadow-lg shadow-orange-500/20 font-black"
                    : "bg-[#18181c] border border-zinc-800/80 text-gray-300 hover:text-white hover:bg-zinc-800"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Toggle Badges (Spicy / Cheese) */}
          <div className="flex flex-wrap gap-4 pt-1 text-xs font-mono">
            <label className="flex items-center gap-2 text-gray-300 hover:text-white cursor-pointer font-black uppercase tracking-wider text-[11px] select-none">
              <input
                type="checkbox"
                checked={onlyCheese}
                onChange={(e) => setOnlyCheese(e.target.checked)}
                className="accent-ninja-yellow w-3.5 h-3.5 rounded"
              />
              🧀 CHEESE LOADED
            </label>
            <label className="flex items-center gap-2 text-gray-300 hover:text-white cursor-pointer font-black uppercase tracking-wider text-[11px] select-none">
              <input
                type="checkbox"
                checked={onlySpicy}
                onChange={(e) => setOnlySpicy(e.target.checked)}
                className="accent-ninja-red w-3.5 h-3.5 rounded"
              />
              🔥 SPICY ITEMS
            </label>
          </div>
        </div>

        {/* ITEMS GRID */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-12 sm:py-16 bg-ninja-charcoal border-2 border-dashed border-ninja-red rounded-2xl p-4">
            <span className="text-3xl sm:text-4xl">🥷💨</span>
            <p className="text-gray-400 mt-3 text-xs sm:text-sm font-bold uppercase tracking-wider">Our ninja master couldn't find any matches!</p>
          </div>
        ) : (
          <div className={`grid ${cart.length > 0 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"} gap-4 sm:gap-6`}>
            {filteredItems.map((item) => {
              const quantityInCart = cart.find((c) => c.menuItem.id === item.id)?.quantity || 0;
              return (
                <div
                  key={item.id}
                  className="bg-[#121215] hover:bg-[#18181c] border border-zinc-800/60 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between space-y-3.5 sm:space-y-4 group transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-ninja-red/15 w-full max-w-sm sm:max-w-none mx-auto"
                >
                  {/* Photo Space - High Impact Card Image */}
                  <div className="relative rounded-xl sm:rounded-2xl overflow-hidden h-48 sm:h-56 bg-zinc-950 border-none">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent opacity-60 group-hover:opacity-30 transition-opacity" />

                    {/* Badging tags matching screenshot */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
                      <span className="px-2.5 py-1 bg-[#E63946] text-white font-mono text-[9px] font-black tracking-wider uppercase rounded-md shadow-md">
                        {item.category}
                      </span>
                      {item.isPopular && (
                        <span className="px-2.5 py-1 bg-ninja-yellow text-black font-mono text-[9px] font-black tracking-wider uppercase rounded-md shadow-md flex items-center gap-1">
                          <Star size={9} fill="black" /> BESTSELLER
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
                        <span className="px-2.5 py-1 bg-black/80 backdrop-blur-md text-ninja-yellow font-mono text-[9px] font-bold rounded-md shadow-md">
                          🧀 CHEESE
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-1.5">
                    <h3 className="font-display text-lg sm:text-xl font-black text-white group-hover:text-[#e63946] transition-colors leading-tight uppercase tracking-tight">
                      {item.name}
                    </h3>
                    <p className="text-gray-300 text-xs sm:text-sm leading-relaxed font-normal line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  {/* Bottom details & Cart triggers - Matching Reference Screenshot */}
                  <div className="pt-2 flex items-center justify-between gap-2 border-t border-zinc-800/40">
                    <div className="shrink-0">
                      <span className="text-gray-500 font-mono text-[9px] uppercase font-bold block tracking-widest leading-none mb-0.5">PRICE</span>
                      <span className="text-[#FFD166] font-display font-black text-xl sm:text-2xl leading-none drop-shadow-sm whitespace-nowrap">BDT {item.price}</span>
                    </div>

                    {quantityInCart > 0 ? (
                      <div className="flex items-center gap-1.5 sm:gap-2 bg-zinc-900 rounded-xl p-1 shadow-inner shrink-0 border border-zinc-800">
                        <button
                          onClick={() => onUpdateCartQty(item.id, -1)}
                          className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-zinc-800 text-white rounded-lg hover:bg-ninja-red hover:text-white transition cursor-pointer font-bold text-xs active:scale-95"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="w-5 sm:w-6 text-center text-xs font-mono font-black text-ninja-yellow">{quantityInCart}</span>
                        <button
                          onClick={() => onUpdateCartQty(item.id, 1)}
                          className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-zinc-800 text-white rounded-lg hover:bg-ninja-yellow hover:text-black transition cursor-pointer font-bold text-xs active:scale-95"
                          aria-label="Increase quantity"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => onAddToCart(item)}
                        className="px-4 py-2.5 sm:px-5 sm:py-3 bg-gradient-to-r from-ninja-yellow via-amber-500 to-[#E63946] text-black hover:brightness-110 font-display font-black text-xs sm:text-xs flex items-center gap-1 transition cursor-pointer rounded-xl sm:rounded-2xl shadow-lg uppercase tracking-wider whitespace-nowrap shrink-0 active:scale-95 min-h-[40px]"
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
      </div>

      {/* SHOPPING CART PANEL - ONLY SHOWN WHEN CART HAS ITEMS */}
      {cart.length > 0 && (
        <div className="lg:col-span-4 bg-zinc-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4 sm:space-y-5 lg:sticky lg:top-24 shadow-2xl animate-fade-in">
          <h2 className="font-display text-base sm:text-lg font-black text-white flex items-center gap-2 pb-2 sm:pb-3 uppercase tracking-tight border-b border-zinc-800/80">
            <ShoppingBag className="text-ninja-red" size={18} /> NINJA COMBAT PACK
          </h2>

          <div className="space-y-4">
            {/* Cart Items List */}
            <div className="space-y-2.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1">
              {cart.map((c) => (
                <div key={c.menuItem.id} className="flex items-center gap-2.5 sm:gap-3 bg-black/60 p-2.5 sm:p-3 rounded-2xl shadow-inner">
                  <img
                    src={c.menuItem.image}
                    alt={c.menuItem.name}
                    className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-xl shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-white text-[11px] sm:text-xs font-black uppercase truncate">{c.menuItem.name}</h4>
                    <span className="text-ninja-yellow text-[11px] sm:text-xs font-mono font-black">BDT {c.menuItem.price}</span>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 bg-zinc-900 rounded-xl px-1.5 py-1 sm:px-2 sm:py-1 shadow-inner">
                    <button
                      onClick={() => onUpdateCartQty(c.menuItem.id, -1)}
                      className="p-1 hover:text-ninja-red transition text-gray-400 active:scale-95"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={10} />
                    </button>
                    <span className="text-xs text-white font-mono font-bold w-4 text-center">{c.quantity}</span>
                    <button
                      onClick={() => onUpdateCartQty(c.menuItem.id, 1)}
                      className="p-1 hover:text-ninja-yellow transition text-gray-400 active:scale-95"
                      aria-label="Increase quantity"
                    >
                      <Plus size={10} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="space-y-1.5 sm:space-y-2 pt-2 text-[11px] sm:text-xs font-mono">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal:</span>
                <span>BDT {cartTotal}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Vat (5%):</span>
                <span>BDT {Math.round(cartTotal * 0.05)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Stealth Delivery:</span>
                <span className="text-green-500 font-bold uppercase">FREE</span>
              </div>
              <div className="flex justify-between text-sm sm:text-base font-display font-black text-white pt-2 uppercase tracking-tight border-t border-zinc-800/80">
                <span>COMBAT TOTAL:</span>
                <span className="text-ninja-yellow font-black">BDT {Math.round(cartTotal * 1.05)}</span>
              </div>
            </div>

            {/* Checkout Action */}
            <div className="pt-1 flex gap-2">
              <button
                onClick={onClearCart}
                title="Empty Pack"
                className="p-3 bg-zinc-950 hover:bg-red-950 text-gray-400 hover:text-ninja-red rounded-xl sm:rounded-2xl transition cursor-pointer shadow-md"
              >
                <Trash2 size={16} />
              </button>
              <button
                onClick={() => setShowCheckout(true)}
                className="flex-1 py-3 sm:py-3.5 bg-gradient-to-r from-ninja-yellow to-ninja-red hover:brightness-110 text-black font-display font-black text-xs uppercase tracking-widest rounded-xl sm:rounded-2xl shadow-xl transition cursor-pointer text-center active:scale-95"
              >
                Assemble Mission 🧀
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHECKOUT & LOYALTY CLUB CONVERGENCE MODAL */}
      {showCheckout && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 z-50 animate-fade-in overflow-y-auto">
          <div className="bg-[#121215] border border-zinc-800/90 rounded-2xl sm:rounded-3xl p-4 sm:p-6 max-w-lg w-full shadow-2xl relative space-y-4 sm:space-y-6 max-h-[92vh] overflow-y-auto my-auto">
            <button
              onClick={() => setShowCheckout(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white font-mono text-lg font-black cursor-pointer bg-zinc-900 w-8 h-8 rounded-full flex items-center justify-center border border-zinc-800 transition"
            >
              ✕
            </button>

            {!checkoutComplete ? (
              <>
                {/* Modal Header */}
                <div className="text-center space-y-1.5 border-b border-zinc-800 pb-4">
                  <div className="inline-flex p-2.5 bg-ninja-yellow/10 text-ninja-yellow rounded-2xl mb-1">
                    <ShoppingBag size={28} />
                  </div>
                  <h3 className="font-display text-xl font-black text-white uppercase tracking-tight">STEALTH CHECKOUT STATION</h3>
                  <p className="text-gray-400 text-xs font-mono">
                    Order Total: <span className="text-[#ffcc00] font-bold">BDT {Math.round(cartTotal * 1.05)}</span> ({cart.reduce((a,c) => a + c.quantity, 0)} items)
                  </p>
                </div>

                {/* Validation Error Banner */}
                {validationError && (
                  <div className="bg-red-950/80 border border-red-500/50 p-3 rounded-2xl flex items-center gap-2 text-red-200 text-xs font-mono animate-shake">
                    <AlertCircle size={16} className="text-red-400 shrink-0" />
                    <span>{validationError}</span>
                  </div>
                )}

                {/* STEP 1: DELIVERY & CONTACT INFORMATION */}
                <div className="space-y-3 bg-black/50 p-4 rounded-2xl border border-zinc-800/80">
                  <h4 className="font-mono text-xs font-bold text-[#ffcc00] uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin size={14} className="text-[#e63946]" />
                    <span>1. Delivery & Contact Details</span>
                  </h4>

                  <div className="space-y-3 font-mono text-xs">
                    <div>
                      <label className="block text-[10px] text-gray-400 uppercase tracking-wider font-bold mb-1">
                        Phone Number (Dhaka / Banani) *
                      </label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type="tel"
                            placeholder="e.g. 01401258028"
                            value={phoneInput}
                            onChange={(e) => setPhoneInput(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-ninja-yellow transition"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleCheckLoyalty}
                          disabled={!phoneInput}
                          className="px-3 py-2.5 bg-zinc-800 hover:bg-ninja-yellow hover:text-black text-gray-200 font-bold text-[10px] uppercase tracking-wider rounded-xl transition cursor-pointer shrink-0"
                        >
                          Check Loyalty
                        </button>
                      </div>
                    </div>

                    {/* Loyalty Status Banner */}
                    {loyaltyMember && (
                      <div className="bg-amber-950/40 border border-amber-500/30 p-2.5 rounded-xl text-[11px] text-amber-200 flex items-center justify-between">
                        <div>
                          <span className="font-bold uppercase text-white block">{loyaltyMember.name}</span>
                          <span className="text-[10px] text-amber-400">Verified Ninja Member • {loyaltyMember.points} XP</span>
                        </div>
                        <span className="text-[9px] bg-amber-500 text-black px-2 py-0.5 rounded font-black">+10% XP</span>
                      </div>
                    )}

                    {!loyaltyMember && hasSearchedLoyalty && (
                      <div className="space-y-2 bg-zinc-900/80 p-2.5 rounded-xl border border-zinc-800">
                        <span className="text-[10px] text-ninja-yellow font-bold uppercase block">New Customer? Enter name for 100 Bonus XP:</span>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Your Name"
                            value={nameInput}
                            onChange={(e) => setNameInput(e.target.value)}
                            className="flex-1 bg-black border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleRegisterLoyalty}
                            className="px-3 py-1.5 bg-ninja-red text-white font-bold text-[10px] rounded-lg"
                          >
                            Claim XP
                          </button>
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] text-gray-400 uppercase tracking-wider font-bold mb-1">
                        Full Delivery Address *
                      </label>
                      <textarea
                        rows={2}
                        placeholder="House / Flat No, Road No, Block, Area (e.g. Block C, House 93, Road 6, Banani)"
                        value={addressInput}
                        onChange={(e) => setAddressInput(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-ninja-yellow transition resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* STEP 2: PAYMENT METHOD SELECTION */}
                <div className="space-y-3 bg-black/50 p-4 rounded-2xl border border-zinc-800/80">
                  <h4 className="font-mono text-xs font-bold text-[#ffcc00] uppercase tracking-wider flex items-center gap-1.5">
                    <Banknote size={14} className="text-[#e63946]" />
                    <span>2. Select Payment Method</span>
                  </h4>

                  <div className="grid grid-cols-2 gap-3">
                    {/* Cash on Delivery Option */}
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cod")}
                      className={`p-3.5 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                        paymentMethod === "cod"
                          ? "bg-zinc-900 border-ninja-yellow text-white shadow-lg shadow-ninja-yellow/10"
                          : "bg-zinc-950 border-zinc-800 text-gray-400 hover:border-zinc-700"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xl">💵</span>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === "cod" ? "border-ninja-yellow bg-ninja-yellow" : "border-zinc-700"}`}>
                          {paymentMethod === "cod" && <div className="w-1.5 h-1.5 rounded-full bg-black" />}
                        </div>
                      </div>
                      <div>
                        <span className="font-sans font-bold text-xs uppercase block text-white">Cash on Delivery</span>
                        <span className="text-[9px] font-mono text-gray-400 leading-tight block mt-0.5">Pay cash to ninja at door</span>
                      </div>
                    </button>

                    {/* bKash Payment Option */}
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("bkash")}
                      className={`p-3.5 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                        paymentMethod === "bkash"
                          ? "bg-zinc-900 border-[#e2136e] text-white shadow-lg shadow-[#e2136e]/20"
                          : "bg-zinc-950 border-zinc-800 text-gray-400 hover:border-zinc-700"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="w-6 h-6 rounded bg-[#e2136e] text-white font-black text-[10px] flex items-center justify-center">bK</span>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === "bkash" ? "border-[#e2136e] bg-[#e2136e]" : "border-zinc-700"}`}>
                          {paymentMethod === "bkash" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                      </div>
                      <div>
                        <span className="font-sans font-bold text-xs uppercase block text-white">bKash QR / Send</span>
                        <span className="text-[9px] font-mono text-[#e2136e] font-bold leading-tight block mt-0.5">Pay to 01889039742</span>
                      </div>
                    </button>
                  </div>

                  {/* bKash Secure Checkout Notice */}
                  {paymentMethod === "bkash" && (
                    <div className="bg-[#121216] border border-[#e2136e]/40 p-4 rounded-2xl relative overflow-hidden space-y-3 animate-fade-in mt-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-[#e2136e] flex items-center justify-center text-white font-black text-xs shadow-md shrink-0">
                          bK
                        </div>
                        <div>
                          <span className="font-bold text-xs text-white block leading-tight">bKash Secure Checkout</span>
                          <span className="text-[10px] text-gray-400 font-mono">You'll confirm payment on bKash's own secure page</span>
                        </div>
                      </div>
                      <div className="bg-black/90 border border-zinc-800 p-3 rounded-xl space-y-1.5 font-mono">
                        <p className="text-[11px] text-gray-300 leading-relaxed">
                          Tap the button below and you'll be sent straight to bKash to log in with your PIN and approve the payment. As soon as bKash confirms it, we'll bring you right back here with your order placed — no need to type any transaction ID yourself.
                        </p>
                        <p className="text-[11px] text-gray-200 font-bold pt-1">
                          Amount to pay: <span className="text-[#ffcc00] font-black">BDT {Math.round(cartTotal * 1.05)}</span>
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* SUMMIT / CONFIRM BUTTON */}
                <button
                  onClick={handleConfirmOrder}
                  disabled={isPlacingOrder}
                  className="w-full py-4 bg-gradient-to-r from-ninja-yellow via-amber-500 to-ninja-red hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed text-black font-display font-black text-xs uppercase tracking-widest rounded-2xl transition shadow-xl cursor-pointer"
                >
                  {isPlacingOrder
                    ? (paymentMethod === "bkash" ? "Redirecting to bKash…" : "Placing Order…")
                    : paymentMethod === "bkash"
                      ? `Pay BDT ${Math.round(cartTotal * 1.05)} with bKash 🚀`
                      : `Confirm & Dispatch BDT ${Math.round(cartTotal * 1.05)} Order 🚀`}
                </button>
              </>
            ) : (
              /* ORDER CONFIRMED RECEIPT VIEW */
              <div className="text-center space-y-5 py-3 animate-fade-in">
                <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                  <CheckCircle2 size={36} />
                </div>

                <div>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-widest block mb-1">
                    Order Confirmed • {completedOrderDetails?.timestamp}
                  </span>
                  <h3 className="font-display text-2xl font-black text-white uppercase italic tracking-tight">
                    DISPATCH ORDER #{completedOrderDetails?.orderId}
                  </h3>
                  <p className="text-xs text-gray-300 font-medium max-w-sm mx-auto mt-1">
                    Our dispatch ninjas are preparing your cheese ammunition! Stealth delivery is heading to your address.
                  </p>
                </div>

                {/* RECEIPT BREAKDOWN CARD */}
                <div className="bg-black/80 border border-zinc-800 p-4 rounded-2xl text-left space-y-3 font-mono text-xs">
                  <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                    <span className="text-gray-400 text-[10px] uppercase font-bold">Delivery Contact</span>
                    <span className="text-white font-bold">{completedOrderDetails?.phone}</span>
                  </div>

                  <div className="flex justify-between items-start border-b border-zinc-800 pb-2">
                    <span className="text-gray-400 text-[10px] uppercase font-bold shrink-0 mr-2">Address</span>
                    <span className="text-gray-200 text-right text-[11px] font-medium">{completedOrderDetails?.address}</span>
                  </div>

                  <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                    <span className="text-gray-400 text-[10px] uppercase font-bold">Payment Method</span>
                    {completedOrderDetails?.paymentMethod === "bkash" ? (
                      <span className="text-[#e2136e] font-bold text-[11px] flex items-center gap-1">
                        bKash Paid (Trx: {completedOrderDetails.trxId})
                      </span>
                    ) : (
                      <span className="text-ninja-yellow font-bold text-[11px]">Cash on Delivery</span>
                    )}
                  </div>

                  <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                    <span className="text-gray-400 text-[10px] uppercase font-bold">Items Ordered</span>
                    <span className="text-white text-right text-[11px]">
                      {completedOrderDetails?.items.map((i) => `${i.menuItem.name} x${i.quantity}`).join(", ")}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-1 text-sm font-bold">
                    <span className="text-white">TOTAL AMOUNT:</span>
                    <span className="text-[#ffcc00]">BDT {completedOrderDetails?.total}</span>
                  </div>
                </div>

                {loyaltyMember ? (
                  <div className="bg-amber-950/40 border border-amber-500/30 p-3 rounded-2xl text-amber-200 text-xs font-mono">
                    <span className="font-bold text-white block">LOYALTY XP EARNED</span>
                    <span>+{earnedPoints} XP added to {loyaltyMember.name}'s account!</span>
                  </div>
                ) : (
                  <p className="text-[10px] text-gray-400 font-mono uppercase tracking-widest">Placed as Stealth Guest</p>
                )}

                <button
                  onClick={handleResetCheckout}
                  className="w-full py-3.5 bg-ninja-red hover:bg-white text-white hover:text-black font-display font-black text-xs uppercase tracking-widest rounded-2xl transition cursor-pointer shadow-lg"
                >
                  Return to Feast Menu 🥷
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STICKY MOBILE BOTTOM CART FLOATING BAR */}
      {cart.length > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0d0d10]/95 backdrop-blur-xl border-t border-zinc-800 p-3 sm:p-4 flex items-center justify-between gap-3 shadow-[0_-10px_30px_rgba(0,0,0,0.9)] animate-fade-in">
          <div className="flex items-center gap-2.5">
            <div className="relative p-2 bg-ninja-yellow/10 border border-ninja-yellow/30 rounded-xl text-ninja-yellow">
              <ShoppingBag size={20} />
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-4 px-1 bg-[#e63946] text-white rounded-full flex items-center justify-center text-[10px] font-mono font-bold shadow-md">
                {cart.reduce((acc, c) => acc + c.quantity, 0)}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-mono text-gray-400 block uppercase font-bold leading-none">COMBAT TOTAL</span>
              <span className="text-[#ffcc00] font-display font-black text-base sm:text-lg leading-tight">BDT {Math.round(cartTotal * 1.05)}</span>
            </div>
          </div>
          <button
            onClick={() => setShowCheckout(true)}
            className="px-4 py-2.5 sm:px-5 sm:py-3 bg-gradient-to-r from-ninja-yellow via-amber-500 to-ninja-red text-black font-display font-black text-xs uppercase tracking-widest rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition cursor-pointer flex items-center gap-1.5"
          >
            Checkout 🧀
          </button>
        </div>
      )}
    </div>
  );
}
