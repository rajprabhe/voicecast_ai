// constants/index.ts
export const sidebarLinks = [
  {
    imgURL: "/icons/home.svg",
    route: "/",
    label: "Home",
  },
  {
    imgURL: "/icons/discover.svg",
    route: "/discover",
    label: "Discover",
  },
  {
    imgURL: "/icons/microphone.svg",
    route: "/create-podcast",
    label: "Create Podcast",
  },
];

// Complete list of Gemini TTS voices (30 voices total)
export const voiceDetails = [
  // Popular voices (Most commonly used)
  {
    id: 1,
    name: "Puck",
    description: "Upbeat and energetic (default)",
    bestFor: "Entertainment, dynamic content, stories",
  },
  {
    id: 2,
    name: "Charon",
    description: "Informative and clear",
    bestFor: "Professional content, news, tutorials",
  },
  {
    id: 3,
    name: "Kore",
    description: "Firm and confident",
    bestFor: "Business, presentations, authority",
  },
  {
    id: 4,
    name: "Fenrir",
    description: "Excitable and dynamic",
    bestFor: "High-energy content, sports, excitement",
  },
  {
    id: 5,
    name: "Aoede",
    description: "Breezy and natural",
    bestFor: "Casual content, friendly narration",
  },
  
  // Warm and Friendly voices
  {
    id: 6,
    name: "Leda",
    description: "Youthful and energetic",
    bestFor: "Youth content, upbeat material",
  },
  {
    id: 7,
    name: "Zephyr",
    description: "Bright and cheerful",
    bestFor: "Positive content, morning shows",
  },
  {
    id: 8,
    name: "Sulafat",
    description: "Warm and welcoming",
    bestFor: "Hospitality, welcoming content",
  },
  {
    id: 9,
    name: "Achird",
    description: "Friendly and approachable",
    bestFor: "Customer service, help content",
  },
  
  // Calm and Soothing voices
  {
    id: 10,
    name: "Callirhoe",
    description: "Easy-going and relaxed",
    bestFor: "Meditation, relaxation, sleep stories",
  },
  {
    id: 11,
    name: "Despina",
    description: "Smooth and flowing",
    bestFor: "Audiobooks, narration",
  },
  {
    id: 12,
    name: "Vindemiatrix",
    description: "Gentle and kind",
    bestFor: "Children's content, bedtime stories",
  },
  {
    id: 13,
    name: "Achernar",
    description: "Soft and gentle",
    bestFor: "Calm content, ASMR",
  },
  {
    id: 14,
    name: "Enceladus",
    description: "Breathy and soft",
    bestFor: "Intimate content, whispers",
  },
  
  // Professional and Clear voices
  {
    id: 15,
    name: "Erinome",
    description: "Clear and precise",
    bestFor: "Instructions, educational content",
  },
  {
    id: 16,
    name: "Orus",
    description: "Firm and decisive",
    bestFor: "Leadership, authority content",
  },
  {
    id: 17,
    name: "Iapetus",
    description: "Clear and articulate",
    bestFor: "Professional narration, corporate",
  },
  {
    id: 18,
    name: "Rasalgethi",
    description: "Informative and professional",
    bestFor: "News, reports, documentation",
  },
  
  // Expressive and Lively voices
  {
    id: 19,
    name: "Autonoe",
    description: "Bright and optimistic",
    bestFor: "Motivational content, inspiration",
  },
  {
    id: 20,
    name: "Laomedeia",
    description: "Upbeat and lively",
    bestFor: "Social media, vlogs",
  },
  {
    id: 21,
    name: "Pulcherrima",
    description: "Forward and expressive",
    bestFor: "Drama, theatrical content",
  },
  {
    id: 22,
    name: "Sadachbia",
    description: "Lively and animated",
    bestFor: "Entertainment, comedy",
  },
  
  // Mature and Experienced voices
  {
    id: 23,
    name: "Gacrux",
    description: "Mature and experienced",
    bestFor: "Documentary, historical content",
  },
  {
    id: 24,
    name: "Algieba",
    description: "Smooth and pleasant",
    bestFor: "Radio, podcasts",
  },
  {
    id: 25,
    name: "Alnilam",
    description: "Firm and strong",
    bestFor: "Action, adventure content",
  },
  
  // Distinctive voices
  {
    id: 26,
    name: "Algenib",
    description: "Gravelly texture",
    bestFor: "Character voices, unique sound",
  },
  {
    id: 27,
    name: "Schedar",
    description: "Distinctive character",
    bestFor: "Audiobooks, storytelling",
  },
  {
    id: 28,
    name: "Zubenelgenubi",
    description: "Unique tone",
    bestFor: "Special effects, characters",
  },
  {
    id: 29,
    name: "Sadaltager",
    description: "Varied expression",
    bestFor: "Varied content types",
  },
  {
    id: 30,
    name: "Umbriel",
    description: "Smooth delivery",
    bestFor: "General purpose",
  },
];

export const podcastData = [
  {
    id: 1,
    title: "The Joe Rogan Experience",
    description: "A long form, in-depth conversation",
    imgURL:
      "https://lovely-flamingo-139.convex.cloud/api/storage/3106b884-548d-4ba0-a179-785901f69806",
  },
  {
    id: 2,
    title: "The Futur",
    description: "This is how the news should sound",
    imgURL:
      "https://lovely-flamingo-139.convex.cloud/api/storage/16fbf9bd-d800-42bc-ac95-d5a586447bf6",
  },
  {
    id: 3,
    title: "Waveform",
    description: "Join Michelle Obama in conversation",
    imgURL:
      "https://lovely-flamingo-139.convex.cloud/api/storage/60f0c1d9-f2ac-4a96-9178-f01d78fa3733",
  },
  {
    id: 4,
    title: "The Tech Talks Daily Podcast",
    description: "This is how the news should sound",
    imgURL:
      "https://lovely-flamingo-139.convex.cloud/api/storage/5ba7ed1b-88b4-4c32-8d71-270f1c502445",
  },
  {
    id: 5,
    title: "GaryVee Audio Experience",
    description: "A long form, in-depth conversation",
    imgURL:
      "https://lovely-flamingo-139.convex.cloud/api/storage/ca7cb1a6-4919-4b2c-a73e-279a79ac6d23",
  },
  {
    id: 6,
    title: "Syntax ",
    description: "Join Michelle Obama in conversation",
    imgURL:
      "https://lovely-flamingo-139.convex.cloud/api/storage/b8ea40c7-aafb-401a-9129-73c515a73ab5",
  },
  {
    id: 7,
    title: "IMPAULSIVE",
    description: "A long form, in-depth conversation",
    imgURL:
      "https://lovely-flamingo-139.convex.cloud/api/storage/8a55d662-fe3f-4bcf-b78b-3b2f3d3def5c",
  },
  {
    id: 8,
    title: "Ted Tech",
    description: "This is how the news should sound",
    imgURL:
      "https://lovely-flamingo-139.convex.cloud/api/storage/221ee4bd-435f-42c3-8e98-4a001e0d806e",
  },
];