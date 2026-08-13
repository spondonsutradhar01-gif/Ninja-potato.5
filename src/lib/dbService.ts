import { db } from "./firebase";
import { 
  collection, 
  getDocs, 
  addDoc, 
  setDoc, 
  doc, 
  updateDoc, 
  getDoc,
  query,
  orderBy,
  onSnapshot
} from "firebase/firestore";
import { MenuItem, FeedbackItem, Poll, CampaignPost, LoyaltyUser, AnalyticsKPIs } from "../types";
import { INITIAL_MENU, INITIAL_ANALYTICS, INITIAL_CAMPAIGNS, INITIAL_POLLS } from "../data";

// Collection names
const REVIEWS_COLL = "reviews";
const POLLS_COLL = "polls";
const POSTS_COLL = "posts";
const LOYALTY_COLL = "loyalty";
const MENU_COLL = "menu";

// Ensure initial collections exist if empty
export async function initializeDbIfEmpty() {
  try {
    // Check polls
    const pollsSnap = await getDocs(collection(db, POLLS_COLL));
    if (pollsSnap.empty) {
      for (const p of INITIAL_POLLS) {
        await setDoc(doc(db, POLLS_COLL, p.id), p);
      }
    }

    // Check posts
    const postsSnap = await getDocs(collection(db, POSTS_COLL));
    if (postsSnap.empty) {
      for (const c of INITIAL_CAMPAIGNS) {
        await setDoc(doc(db, POSTS_COLL, c.id), c);
      }
    }
  } catch (err) {
    console.warn("Could not write initial Firestore seeds (likely security rules or permission delays). Using local state fallback.", err);
  }
}

// 1. REVIEWS / FEEDBACK WITH AI SENTIMENT
export async function fetchReviews(): Promise<FeedbackItem[]> {
  try {
    const q = query(collection(db, REVIEWS_COLL), orderBy("timestamp", "desc"));
    const snap = await getDocs(q);
    if (snap.empty) {
      return [];
    }
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as FeedbackItem));
  } catch (err) {
    console.warn("Error fetching reviews from Firestore, loading local state:", err);
    const local = localStorage.getItem("ninjapotato_reviews");
    return local ? JSON.parse(local) : [
      {
        id: "rev-1",
        name: "Sajid Banani",
        phone: "+8801712345678",
        rating: 5,
        comment: "The cheese pull on Moza-Rella Shuriken was insane! My friends and I did a 2-meter pull. Best comfort food in Dhaka!",
        sentiment: "positive",
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        id: "rev-2",
        name: "Maisha Rahman",
        phone: "+8801811223344",
        rating: 4,
        comment: "Stealth loaded fries are super crunchy and cheesy, but a bit spicy for me. Good quantity though!",
        sentiment: "positive",
        timestamp: new Date(Date.now() - 3600000 * 24).toISOString()
      },
      {
        id: "rev-3",
        name: "Imran Chowdhury",
        phone: "+8801999887766",
        rating: 2,
        comment: "Wait was too long on a Friday evening. The space is small, but the cheese bomb was tasty when it finally arrived.",
        sentiment: "neutral",
        timestamp: new Date(Date.now() - 3600000 * 48).toISOString()
      }
    ];
  }
}

export async function addReview(name: string, phone: string, rating: number, comment: string): Promise<FeedbackItem> {
  // First, call sentiment analyzer backend
  let sentiment: "positive" | "neutral" | "negative" = "neutral";
  try {
    const res = await fetch("/api/analyze-sentiment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ comment })
    });
    const data = await res.json();
    if (data && data.sentiment) {
      sentiment = data.sentiment;
    }
  } catch (e) {
    console.warn("Backend sentiment analysis failed, falling back to client-side detection.", e);
    const lc = comment.toLowerCase();
    if (lc.includes("love") || lc.includes("great") || lc.includes("best") || lc.includes("good") || lc.includes("delicious") || lc.includes("insane") || lc.includes("cheesy")) {
      sentiment = "positive";
    } else if (lc.includes("bad") || lc.includes("slow") || lc.includes("worst") || lc.includes("disappointed")) {
      sentiment = "negative";
    }
  }

  const newReview: Omit<FeedbackItem, "id"> = {
    name,
    phone,
    rating,
    comment,
    sentiment,
    timestamp: new Date().toISOString()
  };

  try {
    const docRef = await addDoc(collection(db, REVIEWS_COLL), newReview);
    return { id: docRef.id, ...newReview };
  } catch (err) {
    console.warn("Could not save review to Firestore, saving to localStorage:", err);
    const reviews = await fetchReviews();
    const created: FeedbackItem = { id: "local-" + Math.random().toString(36).substr(2, 9), ...newReview };
    localStorage.setItem("ninjapotato_reviews", JSON.stringify([created, ...reviews]));
    return created;
  }
}

// 2. POLLS
export async function fetchPolls(): Promise<Poll[]> {
  try {
    const snap = await getDocs(collection(db, POLLS_COLL));
    if (snap.empty) {
      return INITIAL_POLLS;
    }
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Poll));
  } catch (err) {
    console.warn("Error fetching polls, fallback to local storage:", err);
    const local = localStorage.getItem("ninjapotato_polls");
    return local ? JSON.parse(local) : INITIAL_POLLS;
  }
}

export async function voteInPoll(pollId: string, optionId: string): Promise<Poll[]> {
  try {
    const polls = await fetchPolls();
    const updated = polls.map(p => {
      if (p.id === pollId) {
        const updatedOptions = p.options.map(opt => {
          if (opt.id === optionId) {
            return { ...opt, votes: opt.votes + 1 };
          }
          return opt;
        });
        return {
          ...p,
          options: updatedOptions,
          totalVotes: p.totalVotes + 1
        };
      }
      return p;
    });

    // Try saving to Firestore
    try {
      const pollDoc = updated.find(p => p.id === pollId);
      if (pollDoc) {
        await setDoc(doc(db, POLLS_COLL, pollId), pollDoc);
      }
    } catch (e) {
      console.warn("Could not update poll in Firestore:", e);
    }

    localStorage.setItem("ninjapotato_polls", JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn("Error casting vote:", err);
    return INITIAL_POLLS;
  }
}

// 3. SOCIAL POSTS / CAMPAIGNS
export async function fetchCampaignPosts(): Promise<CampaignPost[]> {
  try {
    const snap = await getDocs(collection(db, POSTS_COLL));
    if (snap.empty) {
      return INITIAL_CAMPAIGNS;
    }
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as CampaignPost));
  } catch (err) {
    console.warn("Error fetching posts from Firestore, using local:", err);
    const local = localStorage.getItem("ninjapotato_posts");
    return local ? JSON.parse(local) : INITIAL_CAMPAIGNS;
  }
}

export async function saveCampaignPost(post: CampaignPost): Promise<CampaignPost[]> {
  try {
    await setDoc(doc(db, POSTS_COLL, post.id), post);
    return await fetchCampaignPosts();
  } catch (err) {
    console.warn("Could not write post to Firestore, saving locally:", err);
    const current = await fetchCampaignPosts();
    const existingIndex = current.findIndex(p => p.id === post.id);
    let updated;
    if (existingIndex > -1) {
      updated = [...current];
      updated[existingIndex] = post;
    } else {
      updated = [post, ...current];
    }
    localStorage.setItem("ninjapotato_posts", JSON.stringify(updated));
    return updated;
  }
}

// 4. LOYALTY CLUB
export async function fetchLoyaltyUser(phone: string): Promise<LoyaltyUser | null> {
  try {
    const docRef = doc(db, LOYALTY_COLL, phone);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as LoyaltyUser;
    }
    return null;
  } catch (err) {
    console.warn("Error fetching loyalty user from Firestore, loading local:", err);
    const local = localStorage.getItem(`ninjapotato_loyalty_${phone}`);
    return local ? JSON.parse(local) : null;
  }
}

export async function registerLoyaltyUser(phone: string, name: string): Promise<LoyaltyUser> {
  const newUser: LoyaltyUser = {
    phone,
    name,
    points: 100, // 100 Welcome Points!
    visits: 1,
    history: [
      {
        id: "act-1",
        action: "Stealth Entry - Welcome Reward",
        pointsChanged: 100,
        timestamp: new Date().toISOString()
      }
    ]
  };

  try {
    await setDoc(doc(db, LOYALTY_COLL, phone), newUser);
  } catch (err) {
    console.warn("Could not save loyalty user to Firestore, saving locally:", err);
    localStorage.setItem(`ninjapotato_loyalty_${phone}`, JSON.stringify(newUser));
  }
  return newUser;
}

export async function recordLoyaltyVisit(phone: string, billAmount: number): Promise<LoyaltyUser> {
  const existing = await fetchLoyaltyUser(phone);
  if (!existing) {
    throw new Error("User not found");
  }

  // 10% of bill amount is converted to points
  const pointsEarned = Math.round(billAmount * 0.1);
  const updatedUser: LoyaltyUser = {
    ...existing,
    visits: existing.visits + 1,
    points: existing.points + pointsEarned,
    history: [
      {
        id: "act-" + Math.random().toString(36).substr(2, 9),
        action: `Dined in Banani - Earned Points (10% of BDT ${billAmount})`,
        pointsChanged: pointsEarned,
        timestamp: new Date().toISOString()
      },
      ...existing.history
    ]
  };

  try {
    await setDoc(doc(db, LOYALTY_COLL, phone), updatedUser);
  } catch (err) {
    console.warn("Could not update loyalty user in Firestore, saving locally:", err);
    localStorage.setItem(`ninjapotato_loyalty_${phone}`, JSON.stringify(updatedUser));
  }
  return updatedUser;
}

export async function spendLoyaltyPoints(phone: string, pointsToSpend: number, rewardTitle: string): Promise<LoyaltyUser> {
  const existing = await fetchLoyaltyUser(phone);
  if (!existing) {
    throw new Error("User not found");
  }

  if (existing.points < pointsToSpend) {
    throw new Error("Insufficient ninja points");
  }

  const updatedUser: LoyaltyUser = {
    ...existing,
    points: existing.points - pointsToSpend,
    history: [
      {
        id: "act-" + Math.random().toString(36).substr(2, 9),
        action: `Redeemed: ${rewardTitle}`,
        pointsChanged: -pointsToSpend,
        timestamp: new Date().toISOString()
      },
      ...existing.history
    ]
  };

  try {
    await setDoc(doc(db, LOYALTY_COLL, phone), updatedUser);
  } catch (err) {
    console.warn("Could not spend loyalty points in Firestore, saving locally:", err);
    localStorage.setItem(`ninjapotato_loyalty_${phone}`, JSON.stringify(updatedUser));
  }
  return updatedUser;
}

// 5. LIVE MENU (managed by the Admin Dashboard site, shown on the customer site)
// The menu is written only by the trusted server (Firebase Admin SDK, see
// server.ts), which also seeds it from INITIAL_MENU the first time it's empty.
// Here we only ever READ it (firestore.rules blocks client-side writes).
export async function fetchMenu(): Promise<MenuItem[]> {
  try {
    const snap = await getDocs(collection(db, MENU_COLL));
    if (snap.empty) {
      return INITIAL_MENU;
    }
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as MenuItem));
  } catch (err) {
    console.warn("Error fetching live menu from Firestore, using bundled fallback menu:", err);
    return INITIAL_MENU;
  }
}

// Subscribes to live menu changes so that when the admin adds/edits/removes
// an item, the customer site updates instantly without a page refresh.
// Returns an unsubscribe function.
export function subscribeToMenu(
  onUpdate: (items: MenuItem[]) => void,
  onError?: (err: unknown) => void
): () => void {
  try {
    return onSnapshot(
      collection(db, MENU_COLL),
      (snap) => {
        if (snap.empty) {
          onUpdate(INITIAL_MENU);
          return;
        }
        onUpdate(snap.docs.map(d => ({ id: d.id, ...d.data() } as MenuItem)));
      },
      (err) => {
        console.warn("Menu subscription error, falling back to bundled menu:", err);
        onUpdate(INITIAL_MENU);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    console.warn("Could not subscribe to menu, using bundled fallback menu:", err);
    onUpdate(INITIAL_MENU);
    return () => {};
  }
}

// 6. COMBINE DYNAMIC KPIS
export async function computeKPIs(): Promise<AnalyticsKPIs> {
  const reviews = await fetchReviews();
  const posts = await fetchCampaignPosts();

  // Baseline metrics
  let totalLikes = INITIAL_ANALYTICS.likes;
  let totalShares = INITIAL_ANALYTICS.shares;
  let totalComments = INITIAL_ANALYTICS.comments;
  let totalReach = INITIAL_ANALYTICS.reach;

  // Add engagement from social posts
  posts.forEach(p => {
    totalLikes += p.engagement.likes;
    totalShares += p.engagement.shares;
    totalComments += p.engagement.comments;
    totalReach += p.engagement.reach;
  });

  // Calculate sentiment analysis based on active customer reviews
  let pos = 0;
  let neu = 0;
  let neg = 0;

  reviews.forEach(r => {
    if (r.sentiment === "positive") pos++;
    else if (r.sentiment === "negative") neg++;
    else neu++;
  });

  const totalReviews = reviews.length || 1;
  const positivePct = Math.round((pos / totalReviews) * 100);
  const negativePct = Math.round((neg / totalReviews) * 100);
  const neutralPct = 100 - positivePct - negativePct;

  return {
    likes: totalLikes,
    followers: INITIAL_ANALYTICS.followers,
    shares: totalShares,
    comments: totalComments,
    reach: totalReach,
    bestTimeToPost: INITIAL_ANALYTICS.bestTimeToPost,
    sentimentAnalysis: {
      positive: positivePct > 0 || negativePct > 0 || neutralPct > 0 ? positivePct : INITIAL_ANALYTICS.sentimentAnalysis.positive,
      neutral: positivePct > 0 || negativePct > 0 || neutralPct > 0 ? neutralPct : INITIAL_ANALYTICS.sentimentAnalysis.neutral,
      negative: positivePct > 0 || negativePct > 0 || neutralPct > 0 ? negativePct : INITIAL_ANALYTICS.sentimentAnalysis.negative
    }
  };
}
