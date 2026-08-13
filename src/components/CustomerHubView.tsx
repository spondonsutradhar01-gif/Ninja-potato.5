import React, { useState, useEffect } from "react";
import { FeedbackItem, Poll, LoyaltyUser } from "../types";
import { fetchReviews, addReview, fetchPolls, voteInPoll, fetchLoyaltyUser, spendLoyaltyPoints } from "../lib/dbService";
import { Award, Star, MessageSquare, PieChart, StarHalf, Phone, Sparkles, Send, Gift, Clock, History } from "lucide-react";
import confetti from "canvas-confetti";

interface CustomerHubViewProps {
  onAddReviewCallback: () => void;
}

const REWARDS_CATALOG = [
  { id: "rwd-1", title: "Free Classic Corn Dog 🌭", cost: 180, desc: "A crispy fried sausage and mozzarella weapon!" },
  { id: "rwd-2", title: "15% Combat Discount Code 🎫", cost: 150, desc: "Get 15% off your next checkout total." },
  { id: "rwd-3", title: "Free Ninja Signature Sauce Scroll 📜", cost: 60, desc: "A double serving of our stealth sauce." },
  { id: "rwd-4", title: "Banani Blast Platter upgrade 🏆", cost: 350, desc: "Turn any order into the massive 599 BDT feast!" }
];

export default function CustomerHubView({ onAddReviewCallback }: CustomerHubViewProps) {
  // Feedback reviews
  const [reviews, setReviews] = useState<FeedbackItem[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newComment, setNewComment] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Polls
  const [polls, setPolls] = useState<Poll[]>([]);
  const [votedPollIds, setVotedPollIds] = useState<string[]>([]);

  // Loyalty
  const [loyaltyPhone, setLoyaltyPhone] = useState("");
  const [loyaltyUser, setLoyaltyUser] = useState<LoyaltyUser | null>(null);
  const [hasSearchedLoyalty, setHasSearchedLoyalty] = useState(false);
  const [loyaltyMessage, setLoyaltyMessage] = useState("");
  const [redeemNotice, setRedeemNotice] = useState<{ text: string; isError: boolean } | null>(null);

  // Load reviews & polls on mount
  useEffect(() => {
    async function loadData() {
      try {
        const revs = await fetchReviews();
        setReviews(revs);
        const p = await fetchPolls();
        setPolls(p);
      } catch (err) {
        console.warn(err);
      } finally {
        setReviewsLoading(false);
      }
    }
    loadData();

    // Check localStorage for voted poll IDs
    const voted = localStorage.getItem("ninjapotato_voted_polls");
    if (voted) {
      setVotedPollIds(JSON.parse(voted));
    }
  }, []);

  // Submit Review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newComment) return;

    setSubmittingReview(true);
    try {
      const added = await addReview(newName, newPhone, newRating, newComment);
      setReviews(prev => [added, ...prev]);
      setNewName("");
      setNewPhone("");
      setNewComment("");
      setNewRating(5);
      onAddReviewCallback(); // Notify parent to update dynamic analytics KPIs!

      // Sparkle confetti!
      confetti({
        particleCount: 50,
        spread: 40,
        origin: { y: 0.8 },
        colors: ["#fbbf24", "#e11d48"]
      });
    } catch (err) {
      console.warn(err);
    } finally {
      setSubmittingReview(false);
    }
  };

  // Submit Vote
  const handleVote = async (pollId: string, optionId: string) => {
    if (votedPollIds.includes(pollId)) return;

    const updatedPolls = await voteInPoll(pollId, optionId);
    setPolls(updatedPolls);

    const newVotedList = [...votedPollIds, pollId];
    setVotedPollIds(newVotedList);
    localStorage.setItem("ninjapotato_voted_polls", JSON.stringify(newVotedList));

    confetti({
      particleCount: 30,
      angle: 60,
      spread: 55,
      origin: { x: 0 }
    });
    confetti({
      particleCount: 30,
      angle: 120,
      spread: 55,
      origin: { x: 1 }
    });
  };

  // Search Loyalty
  const handleSearchLoyalty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loyaltyPhone) return;

    setRedeemNotice(null);
    const user = await fetchLoyaltyUser(loyaltyPhone.trim());
    setLoyaltyUser(user);
    setHasSearchedLoyalty(true);
    setLoyaltyMessage(user ? "" : "We couldn't find a member registered with this phone. Drop by Banani to sign up or order first!");
  };

  // Spend Points
  const handleRedeemReward = async (rewardId: string, title: string, cost: number) => {
    if (!loyaltyUser) return;

    if (loyaltyUser.points < cost) {
      setRedeemNotice({
        text: `⚠️ Stealth block: You need ${cost} points, but you only have ${loyaltyUser.points} XP.`,
        isError: true
      });
      return;
    }

    try {
      const updated = await spendLoyaltyPoints(loyaltyUser.phone, cost, title);
      setLoyaltyUser(updated);
      setRedeemNotice({
        text: `🎉 REDEEMED! Show coupon code "STEALTH-${Math.floor(1000 + Math.random() * 9000)}" to the cashier in Banani!`,
        isError: false
      });
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err: any) {
      setRedeemNotice({
        text: err.message || "Redeem failed",
        isError: true
      });
    }
  };

  return (
    <div id="customer-hub" className="space-y-12">
      
      {/* SECTION 1: LOYALTY CLUB PLATFORM */}
      <section className="bg-zinc-900 rounded-3xl p-6 md:p-8 grid md:grid-cols-12 gap-8 items-start relative shadow-2xl">
        <div className="absolute top-4 right-4 text-ninja-yellow opacity-20">
          <Award size={48} />
        </div>

        <div className="md:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-500/20 text-white text-[10px] font-mono font-bold tracking-widest uppercase rounded-xl">
            <Award size={14} /> EXCLUSIVE DISPATCHES
          </div>
          <h2 className="font-display text-3xl font-bold text-white uppercase tracking-tight">NINJA LOYALTY CLUB</h2>
          <p className="text-gray-200 text-xs font-medium leading-relaxed">
            Our cheese-loving community values every guest! Log in with your phone number to check your reward points, claim delicious free treats, or level up your membership status!
          </p>
          
          <form onSubmit={handleSearchLoyalty} className="space-y-3 pt-2">
            <label className="block text-[9px] font-mono font-bold text-amber-200 uppercase tracking-widest">ENTER YOUR DHAKA PHONE NUMBER</label>
            <div className="flex gap-2">
              <input
                type="tel"
                required
                placeholder="e.g. +8801401258028"
                value={loyaltyPhone}
                onChange={(e) => setLoyaltyPhone(e.target.value)}
                className="flex-1 bg-zinc-950 rounded-2xl px-4 py-2.5 text-sm text-white outline-none font-mono focus:ring-2 focus:ring-ninja-yellow"
              />
              <button
                type="submit"
                className="px-5 bg-gradient-to-r from-ninja-yellow to-ninja-red hover:brightness-110 text-black font-display font-bold text-xs rounded-2xl transition cursor-pointer shadow-lg"
              >
                Infiltrate 🥷
              </button>
            </div>
            {loyaltyMessage && <p className="text-xs text-ninja-red font-mono font-bold uppercase tracking-tight">{loyaltyMessage}</p>}
          </form>
        </div>

        {/* LOYALTY MEMBER DASHBOARD */}
        <div className="md:col-span-7 bg-ninja-charcoal border-2 border-ninja-red rounded-none p-5 min-h-64 flex flex-col justify-between shadow-[4px_4px_0px_rgba(0,0,0,1)]">
          {!hasSearchedLoyalty ? (
            <div className="flex flex-col items-center justify-center text-center py-12 text-gray-500 space-y-3">
              <Phone className="text-ninja-yellow" size={32} />
              <p className="text-xs max-w-xs font-mono font-black tracking-wider uppercase text-[9px]">Verify your contact credentials to view your loyalty status, visit logs, and coupon inventory.</p>
            </div>
          ) : loyaltyUser ? (
            <div className="space-y-6">
              {/* Header profile info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                <div>
                  <h3 className="font-display text-xl font-black text-white flex items-center gap-1.5 uppercase tracking-wide">
                    {loyaltyUser.name} <Sparkles size={16} className="text-ninja-yellow animate-spin" style={{ animationDuration: '4s' }} />
                  </h3>
                  <span className="text-xs text-gray-400 font-mono">STEALTH AGENT: {loyaltyUser.phone}</span>
                </div>
                <div className="bg-ninja-yellow text-black border-2 border-black px-4 py-2 rounded-none text-center shadow-[2px_2px_0px_#E63946]">
                  <div className="text-[9px] font-mono font-black tracking-wider uppercase leading-none">TOTAL ENERGY</div>
                  <div className="text-2xl font-display font-black">{loyaltyUser.points} XP</div>
                </div>
              </div>

              {/* Redeem notification banner */}
              {redeemNotice && (
                <div className={`p-3 rounded-none border-2 text-xs font-bold uppercase tracking-wide ${
                  redeemNotice.isError ? "bg-red-950/80 border-ninja-red text-ninja-red" : "bg-green-950/80 border-green-500 text-green-400"
                }`}>
                  {redeemNotice.text}
                </div>
              )}

              {/* Reward Catalog */}
              <div className="space-y-3">
                <h4 className="text-[9px] font-mono font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5"><Gift size={14} /> LOYALTY REWARDS BOUNTY</h4>
                <div className="grid sm:grid-cols-2 gap-3">
                  {REWARDS_CATALOG.map((r) => (
                    <div key={r.id} className="bg-black border border-zinc-800 p-3 rounded-none flex flex-col justify-between space-y-3">
                      <div>
                        <h5 className="text-white text-xs font-black uppercase tracking-wide">{r.title}</h5>
                        <p className="text-gray-500 text-[10px] leading-tight mt-1">{r.desc}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-zinc-850">
                        <span className="text-ninja-yellow text-xs font-mono font-black">{r.cost} XP</span>
                        <button
                          onClick={() => handleRedeemReward(r.id, r.title, r.cost)}
                          disabled={loyaltyUser.points < r.cost}
                          className={`px-2.5 py-1 text-[10px] font-black rounded-none cursor-pointer border-2 ${
                            loyaltyUser.points >= r.cost
                              ? "bg-ninja-red text-white border-black hover:bg-white hover:text-black transition shadow-[2px_2px_0px_rgba(0,0,0,1)]"
                              : "bg-zinc-800 text-gray-500 border-zinc-700 cursor-not-allowed"
                          }`}
                        >
                          Redeem
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* History logs */}
              <div className="border-t border-zinc-800 pt-4 space-y-2">
                <h4 className="text-[9px] font-mono font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5"><History size={14} /> COMBAT ACTION LOG</h4>
                <div className="max-h-24 overflow-y-auto space-y-1.5 pr-1 text-xs">
                  {loyaltyUser.history.map((h) => (
                    <div key={h.id} className="flex justify-between bg-black p-1.5 rounded-none border border-zinc-800/80 text-[11px]">
                      <div className="text-gray-300 truncate pr-2 uppercase font-semibold text-[10px]">{h.action}</div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={h.pointsChanged >= 0 ? "text-green-500 font-bold" : "text-ninja-red font-bold"}>
                          {h.pointsChanged >= 0 ? `+${h.pointsChanged}` : h.pointsChanged} XP
                        </span>
                        <span className="text-[9px] text-gray-600 font-mono">{new Date(h.timestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* SECTION 2: DYNAMIC CUSTOMER POLLS & SURVEYS */}
      <section className="space-y-6">
        <div className="text-center md:text-left space-y-1">
          <h3 className="font-display text-2xl font-bold text-white flex items-center justify-center md:justify-start gap-2 uppercase tracking-tight">
            <PieChart className="text-ninja-yellow" size={24} /> CHEESY CUSTOMER POLLS
          </h3>
          <p className="text-gray-200 text-xs font-medium">Tell us what you love! Your votes shape our menu and inspire our next epic creations!</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {polls.map((poll) => {
            const hasVoted = votedPollIds.includes(poll.id);
            return (
              <div key={poll.id} className="bg-zinc-900 p-6 space-y-4 rounded-3xl shadow-2xl">
                <div className="flex justify-between items-start">
                  <span className={`px-2.5 py-1 rounded-xl text-[9px] font-mono font-bold ${
                    poll.active ? "bg-green-500/10 text-green-400" : "bg-zinc-800 text-gray-400"
                  }`}>
                    {poll.active ? "● ACTIVE DEPLOYMENT" : "ARCHIVED DECISION"}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono font-bold uppercase tracking-wider">{poll.totalVotes} responses</span>
                </div>

                <h4 className="text-white font-display text-lg font-bold uppercase tracking-wide">{poll.question}</h4>

                <div className="space-y-2">
                  {poll.options.map((opt) => {
                    const pct = poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                    return (
                      <div key={opt.id} className="relative">
                        <button
                          onClick={() => handleVote(poll.id, opt.id)}
                          disabled={hasVoted || !poll.active}
                          className={`w-full text-left p-3 rounded-none text-xs font-black relative overflow-hidden transition cursor-pointer border-2 ${
                            hasVoted 
                              ? "bg-zinc-900 border-zinc-800 text-white cursor-default" 
                              : poll.active 
                                ? "bg-ninja-dark border-zinc-700 hover:border-white text-gray-300 shadow-[2px_2px_0px_rgba(0,0,0,1)]"
                                : "bg-ninja-dark border-zinc-850 text-gray-500 cursor-not-allowed"
                          }`}
                        >
                          {/* Percent bar background */}
                          {hasVoted && (
                            <div 
                              className="absolute left-0 top-0 bottom-0 bg-ninja-red/20 transition-all duration-1000"
                              style={{ width: `${pct}%` }}
                            />
                          )}
                          <div className="relative flex justify-between items-center">
                            <span className="uppercase tracking-wide text-[11px]">{opt.text}</span>
                            {hasVoted && <span className="font-mono font-black text-ninja-yellow text-[11px]">{pct}% ({opt.votes})</span>}
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
                {hasVoted && <p className="text-[10px] text-ninja-yellow font-mono font-black text-center uppercase tracking-wider">✓ Thank you for voting, agent! Your opinion has been registered.</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: REVIEWS FEEDBACK FORM & SENTIMENT SHIELDS */}
      <section className="grid md:grid-cols-12 gap-8 items-start">
        {/* Review Form */}
        <div className="md:col-span-5 bg-zinc-900 rounded-3xl p-6 space-y-4 shadow-2xl">
          <h3 className="font-display text-xl font-bold text-white flex items-center gap-2 uppercase tracking-tight">
            <MessageSquare className="text-ninja-red" size={20} /> SEND US FEEDBACK
          </h3>
          <p className="text-gray-300 text-xs">
            How was your cheese pull? Leave us a review. Our AI sentiment sensor automatically reports reviews to the chef to secure quality!
          </p>

          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div>
              <label className="block text-[9px] font-mono font-bold text-amber-200 tracking-wider mb-1 uppercase">NINJA NAME *</label>
              <input
                type="text"
                required
                placeholder="e.g. Samiul Kabir"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full bg-zinc-950 rounded-2xl px-3.5 py-2.5 text-xs text-white outline-none focus:ring-2 focus:ring-ninja-yellow"
              />
            </div>

            <div>
              <label className="block text-[9px] font-mono font-bold text-amber-200 tracking-wider mb-1 uppercase">PHONE NUMBER (OPTIONAL)</label>
              <input
                type="tel"
                placeholder="e.g. +88017XXXXXXXX"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="w-full bg-zinc-950 rounded-2xl px-3.5 py-2.5 text-xs text-white outline-none focus:ring-2 focus:ring-ninja-yellow"
              />
            </div>

            <div>
              <label className="block text-[9px] font-mono font-bold text-amber-200 tracking-wider mb-1 uppercase">STRIKE RATING *</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewRating(star)}
                    className="p-1 text-ninja-yellow hover:scale-110 transition cursor-pointer"
                  >
                    <Star size={24} fill={star <= newRating ? "#fbbf24" : "none"} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-mono font-bold text-amber-200 tracking-wider mb-1 uppercase">COMMENTARY *</label>
              <textarea
                required
                rows={3}
                placeholder="Describe your cheesy mission experience..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full bg-zinc-950 rounded-2xl px-3.5 py-2.5 text-xs text-white outline-none focus:ring-2 focus:ring-ninja-yellow"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-3 bg-ninja-red hover:bg-white hover:text-black text-white font-display font-bold text-xs uppercase tracking-widest rounded-2xl transition flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
            >
              <Send size={12} /> {submittingReview ? "Analyzing Sentiment..." : "Transmit Review Scroll"}
            </button>
          </form>
        </div>

        {/* FEEDBACK FEED */}
        <div className="md:col-span-7 space-y-4">
          <h3 className="font-display text-xl font-bold text-white flex items-center gap-2 uppercase tracking-tight">
            💬 SOCIAL FEEDBACK CHRONICLES
          </h3>

          {reviewsLoading ? (
            <div className="text-center py-12 text-gray-500 font-mono text-xs">Loading feedback scrolls...</div>
          ) : (
            <div className="space-y-4 max-h-[460px] overflow-y-auto pr-2">
              {reviews.map((rev) => (
                <div key={rev.id} className="bg-ninja-charcoal border-2 border-zinc-850 p-4 rounded-none space-y-2 transition hover:border-ninja-red shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-white text-xs font-black uppercase font-mono tracking-wide">{rev.name}</h4>
                      <div className="flex gap-0.5 text-ninja-yellow mt-0.5">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} size={10} fill="#fbbf24" stroke="#fbbf24" />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-[8px] font-mono font-black uppercase rounded-none border border-zinc-700 bg-zinc-900 text-zinc-400`}>
                        AI: {rev.sentiment}
                      </span>
                      <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1"><Clock size={10} /> {new Date(rev.timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <p className="text-gray-300 text-xs italic font-sans leading-relaxed">
                    "{rev.comment}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
