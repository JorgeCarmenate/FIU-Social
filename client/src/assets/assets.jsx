// src/assets/constants.js
import { Home, Search, MessageCircle, Building2, User, Plus } from 'lucide-react';

// Sample images for demo
const sample_profile = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&h=400&fit=crop&crop=face';
const sample_cover = 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&h=300&fit=crop';

// FIU Panther Logo SVG as a React component
export const FIUPantherLogo = () => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
    <circle cx="50" cy="50" r="48" fill="#081E3F" stroke="#B6862C" strokeWidth="3"/>
    <g transform="translate(50, 50)">
      <path d="M-18 -15 C-20 -25, -10 -30, 0 -28 C10 -30, 20 -25, 18 -15 C22 -10, 25 0, 20 10 C18 15, 15 18, 10 20 C5 22, -5 22, -10 20 C-15 18, -18 15, -20 10 C-25 0, -22 -10, -18 -15 Z"
            fill="#000000"/>
      <ellipse cx="-12" cy="-18" rx="4" ry="6" fill="#000000" transform="rotate(-25)"/>
      <ellipse cx="12" cy="-18" rx="4" ry="6" fill="#000000" transform="rotate(25)"/>
      <ellipse cx="-11" cy="-16" rx="2" ry="3" fill="#B6862C" transform="rotate(-25)"/>
      <ellipse cx="11" cy="-16" rx="2" ry="3" fill="#B6862C" transform="rotate(25)"/>
      <ellipse cx="-8" cy="-8" rx="3.5" ry="4.5" fill="#FFD700"/>
      <ellipse cx="8" cy="-8" rx="3.5" ry="4.5" fill="#FFD700"/>
      <ellipse cx="-8" cy="-7" rx="0.8" ry="3.5" fill="#000"/>
      <ellipse cx="8" cy="-7" rx="0.8" ry="3.5" fill="#000"/>
      <ellipse cx="-7.5" cy="-9" rx="0.6" ry="1.2" fill="#FFFF88" opacity="0.9"/>
      <ellipse cx="8.5" cy="-9" rx="0.6" ry="1.2" fill="#FFFF88" opacity="0.9"/>
      <path d="M-2 -2 L0 -5 L2 -2 C3 -1, 3 1, 1 2 L0 1 L-1 2 C-3 1, -3 -1, -2 -2 Z" fill="#B6862C"/>
      <path d="M0 1 Q-4 4, -8 3 M0 1 Q4 4, 8 3" stroke="#B6862C" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <line x1="-20" y1="-5" x2="-25" y2="-7" stroke="#B6862C" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="-20" y1="-1" x2="-25" y2="-1" stroke="#B6862C" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="-20" y1="3" x2="-25" y2="5" stroke="#B6862C" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="20" y1="-5" x2="25" y2="-7" stroke="#B6862C" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="20" y1="-1" x2="25" y2="-1" stroke="#B6862C" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="20" y1="3" x2="25" y2="5" stroke="#B6862C" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M-12 -12 Q-8 -14, -4 -12" stroke="#B6862C" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M12 -12 Q8 -14, 4 -12" stroke="#B6862C" strokeWidth="2" fill="none" strokeLinecap="round"/>
    </g>
    <defs>
      <radialGradient id="fiuGradient" cx="40%" cy="30%">
        <stop offset="0%" stopColor="#B6862C" stopOpacity="0.1"/>
        <stop offset="70%" stopColor="#081E3F" stopOpacity="0.05"/>
        <stop offset="100%" stopColor="#000000" stopOpacity="0.3"/>
      </radialGradient>
    </defs>
    <circle cx="50" cy="50" r="48" fill="url(#fiuGradient)"/>
  </svg>
);

// Navigation items for our app (Stories 1, 7)
export const navigationItems = [
  { 
    id: 'home',
    to: '/', 
    label: 'Home', 
    Icon: Home,
    mobileOrder: 1
  },
  { 
    id: 'explore',
    to: '/explore', 
    label: 'Explore', 
    Icon: Search,
    mobileOrder: 2
  },
  { 
    id: 'chatbot',
    to: '/chatbot', 
    label: 'Chatbot', 
    Icon: MessageCircle,
    mobileOrder: 3
  },
  { 
    id: 'orgs',
    to: '/organizations', 
    label: 'Orgs', 
    Icon: Building2,
    mobileOrder: 4
  },
  { 
    id: 'profile',
    to: '/profile', 
    label: 'Profile', 
    Icon: User,
    mobileOrder: 5
  },
];

// Create post button configuration (Story 2)
export const createPostButton = {
  Icon: Plus,
  label: 'Create Post',
  ariaLabel: 'Create new post'
};

// FIU Theme colors
export const fiuTheme = {
  primary: '#081E3F',      // FIU Navy Blue
  secondary: '#B6862C',    // FIU Gold
  accent: '#FFD700',       // Bright Gold
  background: '#FFFFFF',   // White
  surface: '#F8F9FA',      // Light Gray
  text: {
    primary: '#081E3F',
    secondary: '#6B7280',
    light: '#9CA3AF'
  },
  border: '#E5E7EB',
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B'
};

// Dummy user data for profile (Story 8)
export const dummyUserData = {
  "_id": "user_2zdFoZib5lNr614LgkONdD8WG32",
  "email": "john.warren@fiu.edu",
  "full_name": "John Warren",
  "username": "john_warren",
  "bio": "🐾 FIU Panthers Alumni | 📚 Computer Science Student | 🚀 Building the future\r\nExploring tech one line of code at a time.\r\n✨ Go Panthers! #FIUPride",
  "profile_picture": sample_profile,
  "cover_photo": sample_cover,
  "location": "Miami, FL",
  "school": "Florida International University",
  "graduation_year": "2024",
  "major": "Computer Science",
  "followers": ["user_2", "user_3"],
  "following": ["user_2", "user_3"],
  "connections": ["user_2", "user_3"],
  "posts": [],
  "is_verified": true,
  "is_fiu_student": true,
  "createdAt": "2025-07-09T09:26:59.231Z",
  "updatedAt": "2025-07-21T06:56:50.017Z",
};

// Dummy posts data for home feed
export const dummyPostsData = [
  {
    "_id": "68773e977db16954a783839c",
    "user": dummyUserData,
    "content": "We're a small #team with a big vision — working day and night to turn dreams into products, and #products into something people love. #FIUPride #Panthers",
    "image_urls": [
      "https://images.pexels.com/photos/1595385/pexels-photo-1595385.jpeg"
    ],
    "post_type": "text_with_image",
    "likes_count": [],
    "createdAt": "2025-07-16T05:54:31.191Z",
    "updatedAt": "2025-07-16T05:54:31.191Z",
  },
  {
    "_id": "686e6d0407845749500c24cd",
    "user": dummyUserData,
    "content": "Unlock your potential—every small step counts. Stay consistent, stay focused, and trust the process. Growth takes time, but every day is a new chance to be better than yesterday. 🐾✨\r\n\r\n#Motivation #GrowthMindset #FIUPride #StayFocused #Panthers #PositiveVibes #KeepGoing #SelfImprovement #MindsetMatters #SuccessJourney",
    "image_urls": [],
    "post_type": "text",
    "likes_count": [],
    "createdAt": "2025-07-09T13:22:12.601Z",
    "updatedAt": "2025-07-09T13:22:12.601Z",
  },
  {
    "_id": "686e6b21de877d29cf02e2a7",
    "user": dummyUserData,
    "content": "This is a sample paragraph with some #hashtags like #FIUtech and #Panthers. Let's find them!",
    "image_urls": [],
    "post_type": "text",
    "likes_count": [],
    "createdAt": "2025-07-09T13:14:09.144Z",
    "updatedAt": "2025-07-09T13:14:09.144Z",
  },
  {
    "_id": "686e3e47ba0cf0fecba19947",
    "user": dummyUserData,
    "content": "",
    "image_urls": [
      "https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg"
    ],
    "post_type": "image",
    "likes_count": [
      "user_2zdJbcAqiOX9jq2DIueBRQn0lMt"
    ],
    "createdAt": "2025-07-09T10:02:47.213Z",
    "updatedAt": "2025-07-09T10:09:37.075Z",
  },
  {
    "_id": "686e39e86e0585e9e2e58dd3",
    "user": dummyUserData,
    "content": "Finally got my parking permit for FIU! Ready for the new semester 🐾",
    "image_urls": [
      "https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg"
    ],
    "post_type": "text_with_image",
    "likes_count": [],
    "createdAt": "2025-07-09T09:44:08.626Z",
    "updatedAt": "2025-07-09T09:44:08.626Z",
  },
  {
    "_id": "686e361389841ba9f2633201",
    "user": dummyUserData,
    "content": "Hello, Everyone! Excited to connect with fellow Panthers! #FIUPride #NewStudent",
    "image_urls": [],
    "post_type": "text",
    "likes_count": [],
    "createdAt": "2025-07-09T09:27:47.529Z",
    "updatedAt": "2025-07-09T09:27:47.529Z",
  }
];

// Additional dummy users
const dummyUser2Data = {
  ...dummyUserData,
  _id: "user_2",
  username: "richard_hendricks",
  full_name: "Richard Hendricks",
  email: "richard.hendricks@fiu.edu",
  profile_picture: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
  major: "Business Administration",
  graduation_year: "2023",
  bio: "🏢 Entrepreneur | 📈 Business Strategy | 🐾 FIU Panthers\r\nBuilding innovative solutions for tomorrow.",
};

const dummyUser3Data = {
  ...dummyUserData,
  _id: "user_3",
  username: "alexa_james",
  full_name: "Alexa James",
  email: "alexa.james@fiu.edu", 
  profile_picture: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face",
  major: "Engineering",
  graduation_year: "2025",
  bio: "🔧 Engineering Student | 💡 Innovation Enthusiast | 🐾 Panthers Pride\r\nDesigning solutions that matter.",
};

// Export additional data
export const dummyConnectionsData = [
  dummyUserData,
  dummyUser2Data,
  dummyUser3Data
];

export const dummyFollowersData = [
  dummyUser2Data,
  dummyUser3Data
];

export const dummyFollowingData = [
  dummyUser2Data,
  dummyUser3Data
];