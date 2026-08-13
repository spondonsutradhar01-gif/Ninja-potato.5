export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number; // in BDT (Bangladesh Taka)
  description: string;
  image: string;
  isPopular?: boolean;
  isSpicy?: boolean;
  spicyLevel?: number; // 1 to 3
  cheeseLoaded?: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface FeedbackItem {
  id: string;
  name: string;
  phone?: string;
  rating: number;
  comment: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  timestamp: string;
}

export interface Poll {
  id: string;
  question: string;
  options: {
    id: string;
    text: string;
    votes: number;
  }[];
  totalVotes: number;
  active: boolean;
}

export interface CampaignPost {
  id: string;
  title: string;
  content: string;
  platform: 'facebook' | 'instagram' | 'both';
  status: 'draft' | 'scheduled' | 'published';
  scheduledTime?: string;
  publishedTime?: string;
  imageTheme: string; // Describes the generated/associated image
  engagement: {
    likes: number;
    shares: number;
    comments: number;
    reach: number;
  };
  insights?: string; // AI generated insights
}

export interface LoyaltyUser {
  phone: string;
  name: string;
  points: number;
  visits: number;
  history: {
    id: string;
    action: string;
    pointsChanged: number;
    timestamp: string;
  }[];
}

export interface AnalyticsKPIs {
  likes: number;
  followers: number;
  shares: number;
  comments: number;
  reach: number;
  bestTimeToPost: string;
  sentimentAnalysis: {
    positive: number;
    neutral: number;
    negative: number;
  };
}

export interface FacebookProfile {
  id: string;
  name: string;
  email: string;
  picture: string;
  pageName: string;
  pageId: string;
  pageCategory: string;
  pageLikes: number;
  pageFollowers: number;
  connectedAt: string;
  accessToken: string;
}

