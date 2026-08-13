import { MenuItem } from "./types";
import shawarmaDaggerImg from "./assets/images/shawarma_dagger_poutine_1786560236602.jpg";

export const INITIAL_MENU: MenuItem[] = [
  // --- MOCKTAILS ---
  {
    id: "mocktail-1",
    name: "Mint Mojito",
    category: "Mocktails",
    price: 220,
    description: "Ultra-refreshing premium mocktail made with muddled fresh mint leaves, zesty lime wedges, simple syrup, and sparkling soda.",
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop&q=80",
    isPopular: true
  },
  {
    id: "mocktail-2",
    name: "Passion Fruit Lemonade",
    category: "Mocktails",
    price: 230,
    description: "A tropical, tangy escape featuring fresh passion fruit pulp, freshly squeezed lemon juice, and a sparkling sweet finish.",
    image: "https://images.unsplash.com/photo-1536935338788-846bb9981813?w=600&auto=format&fit=crop&q=80",
    isPopular: true
  },
  {
    id: "mocktail-3",
    name: "Sunshine Mocktail",
    category: "Mocktails",
    price: 200,
    description: "A bright, multi-layered citrus burst combining orange juice, pineapple juice, and a sweet drop of grenadine syrup.",
    image: "https://images.unsplash.com/photo-1546171751-7097e3650201?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "mocktail-4",
    name: "Pina Colada",
    category: "Mocktails",
    price: 200,
    description: "Rich, creamy tropical classic blending sweet coconut cream and fresh pineapple juice, served ice-cold.",
    image: "https://images.unsplash.com/photo-1546171751-7097e3650201?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "mocktail-5",
    name: "Marvels Blue",
    category: "Mocktails",
    price: 200,
    description: "An eye-catching, cool citrus blend featuring blue curaçao flavor, lemon slice, and a refreshing premium soda lift.",
    image: "https://images.unsplash.com/photo-1497534446932-c925b458314e?w=600&auto=format&fit=crop&q=80"
  },

  // --- ICED TEA ---
  {
    id: "icedtea-1",
    name: "Lemon Iced Tea",
    category: "Iced Tea",
    price: 180,
    description: "Classic brewed black tea infused with natural lemon extract, lightly sweetened, and served over plenty of ice.",
    image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "icedtea-2",
    name: "Peach Iced Tea",
    category: "Iced Tea",
    price: 200,
    description: "Fragrant and sweet, featuring premium tea leaves cold-brewed and blended with juicy peach essence.",
    image: "https://images.unsplash.com/photo-1556881286-fc6915169721?w=600&auto=format&fit=crop&q=80",
    isPopular: true
  },
  {
    id: "icedtea-3",
    name: "Raspberry Iced Tea",
    category: "Iced Tea",
    price: 200,
    description: "Crisp iced tea blended with sweet and tart premium red raspberry syrup for a delicious fruity punch.",
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "icedtea-4",
    name: "Orange Iced Tea",
    category: "Iced Tea",
    price: 200,
    description: "Brewed black tea base combined with fresh orange juice and a splash of citrus zest for energy.",
    image: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=600&auto=format&fit=crop&q=80"
  },

  // --- POUTINE ---
  {
    id: "poutine-1",
    name: "Mac‑Master Poutine",
    category: "Poutine",
    price: 300,
    description: "Loaded fries topped with creamy, rich mac & cheese, melted cheese curds, and our specialty warm ninja gravy.",
    image: "https://images.unsplash.com/photo-1586816001966-79b736744398?w=600&auto=format&fit=crop&q=80",
    isPopular: true,
    cheeseLoaded: true
  },
  {
    id: "poutine-2",
    name: "Beef Shuriken Poutine",
    category: "Poutine",
    price: 300,
    description: "Golden crispy fries topped with dynamic spicy minced beef, cheese pull strings, and a rich, hot brown gravy.",
    image: "https://images.unsplash.com/photo-1585109649139-366815a0d713?w=600&auto=format&fit=crop&q=80",
    isSpicy: true,
    spicyLevel: 2,
    cheeseLoaded: true
  },
  {
    id: "poutine-3",
    name: "Shawarma Dagger Poutine",
    category: "Poutine",
    price: 250,
    description: "Stealth fries loaded with sliced spiced shawarma chicken, garlic sauce, pickles, and dynamic white cream drizzle.",
    image: shawarmaDaggerImg
  },
  {
    id: "poutine-4",
    name: "Cheese Samurai Poutine",
    category: "Poutine",
    price: 250,
    description: "A literal fortress of cheese. Classic poutine fries smothered in molten cheddar lava and melted mozzarella pulls.",
    image: "https://images.unsplash.com/photo-1544982503-9f984c14501a?w=600&auto=format&fit=crop&q=80",
    cheeseLoaded: true
  },

  // --- JACKET POTATOES ---
  {
    id: "jacket-1",
    name: "Chicken Jutsu",
    category: "Jacket Potatoes",
    price: 290,
    description: "A gigantic, fluffy oven-baked potato split open and stuffed with seasoned creamy chicken, melted cheese, and green onions.",
    image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "jacket-2",
    name: "Beef Strike",
    category: "Jacket Potatoes",
    price: 350,
    description: "Baked jacket potato loaded with seasoned minced beef, jalapeño rings, sour cream, and a volcano of cheddar cheese.",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80",
    isPopular: true,
    isSpicy: true,
    spicyLevel: 1,
    cheeseLoaded: true
  },

  // --- CORNDOGS ---
  {
    id: "corndog-1",
    name: "Potato Corndog",
    category: "Corndogs",
    price: 180,
    description: "Skewered chicken sausage dipped in signature sweet batter, rolled in crispy potato cubes, and fried golden brown.",
    image: "https://images.unsplash.com/photo-1627059313707-8e4123588265?w=600&auto=format&fit=crop&q=80",
    cheeseLoaded: true
  },
  {
    id: "corndog-2",
    name: "Ramen Corndog",
    category: "Corndogs",
    price: 180,
    description: "Coated with crunchy crushed ramen noodles on the outside, stuffed with stretchy mozzarella cheese and sausage.",
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "corndog-3",
    name: "Chocolate Caramel Corndog",
    category: "Corndogs",
    price: 220,
    description: "A dessert spin! Hot and sweet corndog drizzled with dynamic melted chocolate sauce and rich caramel.",
    image: "https://images.unsplash.com/photo-1511018556340-d16986a1c194?w=600&auto=format&fit=crop&q=80",
    isPopular: true
  },

  // --- ADD ONS ---
  {
    id: "addon-1",
    name: "Mac & Cheese",
    category: "Add Ons",
    price: 70,
    description: "Side portion of our super cheesy and creamy baked macaroni and cheese weapon.",
    image: "https://images.unsplash.com/photo-1543339494-b4cd4f7ba686?w=600&auto=format&fit=crop&q=80",
    cheeseLoaded: true
  },
  {
    id: "addon-2",
    name: "Pickles",
    category: "Add Ons",
    price: 40,
    description: "Crispy, tangy house-made dill pickle slices to balance out the cheese overload.",
    image: "https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "addon-3",
    name: "Extra Beef",
    category: "Add Ons",
    price: 80,
    description: "Add a generous extra strike of seasoned, juicy minced beef to any dish.",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "addon-4",
    name: "Extra Chicken",
    category: "Add Ons",
    price: 80,
    description: "An extra payload of sliced chicken jutsu cubes.",
    image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=600&auto=format&fit=crop&q=80"
  },

  // --- THREADED CHICKEN ---
  {
    id: "threaded-1",
    name: "Threaded Chicken (4 pcs)",
    category: "Threaded Chicken",
    price: 200,
    description: "Four pieces of crispy, crunchy chicken breast strips wrapped in fine, crispy noodle threads.",
    image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "threaded-2",
    name: "Threaded Chicken (6 pcs)",
    category: "Threaded Chicken",
    price: 250,
    description: "Six pieces of crispy, crunchy chicken breast strips wrapped in fine, crispy noodle threads.",
    image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=600&auto=format&fit=crop&q=80",
    isPopular: true
  },
  {
    id: "threaded-3",
    name: "Threaded Chicken (8 pcs)",
    category: "Threaded Chicken",
    price: 380,
    description: "Eight pieces of crispy, crunchy chicken breast strips wrapped in fine, crispy noodle threads.",
    image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=600&auto=format&fit=crop&q=80"
  },

  // --- RAMEN ---
  {
    id: "ramen-1",
    name: "Beef Ramen",
    category: "Ramen",
    price: 360,
    description: "Rich and spicy broth loaded with ramen noodles, grilled beef slices, soft-boiled egg, and green onion.",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&auto=format&fit=crop&q=80",
    isSpicy: true,
    spicyLevel: 2
  },
  {
    id: "ramen-2",
    name: "Chicken Ramen",
    category: "Ramen",
    price: 300,
    description: "Delicious comfort broth with premium ramen noodles, chicken cubes, corn kernels, and fresh herbs.",
    image: "https://images.unsplash.com/photo-1557872943-16a5ac26437e?w=600&auto=format&fit=crop&q=80"
  },

  // --- FRIES & CROQUETTES ---
  {
    id: "fries-1",
    name: "Fries",
    category: "Fries & Croquettes",
    price: 150,
    description: "Simple, golden shoestring potatoes tossed in standard sea salt seasoning.",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "fries-2",
    name: "Potato Croquettes",
    category: "Fries & Croquettes",
    price: 250,
    description: "Crispy-fried panko-crusted mashed potato rolls with a creamy herbs center. Served with ninja dip.",
    image: "https://images.unsplash.com/photo-1548340748-6d2b7d7db87d?w=600&auto=format&fit=crop&q=80",
    isPopular: true
  }
];

export const INITIAL_ANALYTICS = {
  likes: 12450,
  followers: 2400, // Explicitly 2.4K follower count requested!
  shares: 1840,
  comments: 3120,
  reach: 48900,
  bestTimeToPost: "7:00 PM - 9:00 PM (Dhaka Time)",
  sentimentAnalysis: {
    positive: 75,
    neutral: 18,
    negative: 7
  }
};

export const INITIAL_CAMPAIGNS = [
  {
    id: "post-1",
    title: "Friday Cheese Pull Challenge",
    content: "🔥 WARNING: Cheese pull of epic proportions! 🔥 Come down to Banani this Friday with your squads and take part in our signature Moza-Rella Shuriken pull challenge. The longest cheese pull wins a free Banani Blast Platter! 🧀🗡️\n\n🕒 When: Friday, starting 4 PM.\n📍 Location: Block C, House 93, Road No 6, Banani Model Town, Dhaka.\n\n#NinjaPotato #CheesePullDhaka #ComfortFood #DhakaEats #BananiFoodies",
    platform: "both" as const,
    status: "published" as const,
    publishedTime: "2026-06-25T17:00:00.000Z",
    imageTheme: "Cheese pull",
    engagement: {
      likes: 420,
      shares: 98,
      comments: 72,
      reach: 6500
    },
    insights: "✨ Ninja strategy analysis: Visualizing stretching cheese combined with direct community action (competitions) increases share rates by 40% in Bangladesh! Highly recommended for weekend promos."
  },
  {
    id: "post-2",
    title: "Monsoon Stealth Fry Loaded",
    content: "Raining outside? 🌧️ Time to activate stealth mode and treat yourself to our 'Stealth Loaded Fries' in Banani! Loaded with gooey cheddar melt, chicken chunks, and dynamic spices to warm up your rainy day! 🍟🔥🧀 Cozy, hot, and cheese-loaded!\n\n🛵 Available for take-out and delivery!\n\n#NinjaPotato #StealthFries #DhakaMonsoon #CheeseComfort #RainyDayBanani",
    platform: "facebook" as const,
    status: "published" as const,
    publishedTime: "2026-06-29T12:30:00.000Z",
    imageTheme: "Loaded Fries",
    engagement: {
      likes: 290,
      shares: 45,
      comments: 29,
      reach: 3800
    },
    insights: "✨ Monsoon weather updates in Dhaka align perfectly with fried comfort food desires. Engaging captions like 'warm up your rainy day' drive 15% higher interaction during rainy days."
  }
];

export const INITIAL_POLLS = [
  {
    id: "poll-1",
    question: "Which weapon of cheese pull is your favorite?",
    options: [
      { id: "opt-1", text: "Moza-Rella Shuriken (Corn Dog)", votes: 342 },
      { id: "opt-2", text: "Cheesy Lava Nachos", votes: 218 },
      { id: "opt-3", text: "Ninja Cheese Bomb", votes: 195 },
      { id: "opt-4", text: "Stealth Loaded Fries", votes: 124 }
    ],
    totalVotes: 879,
    active: true
  },
  {
    id: "poll-2",
    question: "What new loaded element should we introduce next?",
    options: [
      { id: "opt-a", text: "Spicy Beef Bacon Crumbles", votes: 145 },
      { id: "opt-b", text: "Extra Creamy Garlic Mushroom Sauce", votes: 289 },
      { id: "opt-c", text: "Mac & Cheese Fusion Layer", votes: 312 }
    ],
    totalVotes: 746,
    active: false
  }
];
