/**
 * Recent projects (2025–2026). Each one gets a large card on the home page and a
 * detail page at /projects/<slug> (rendered by pages/projects/[slug].jsx).
 * To add a store link once an app is live, set `storeUrl` (and `storeLabel`).
 */
import foodlyImg from "../public/assets/projects/foodly.png";
import timeTrackerImg from "../public/assets/projects/time-tracker.png";
import blinkRideImg from "../public/assets/projects/blinkride.png";
import goldFintechImg from "../public/assets/projects/gold-fintech.png";
import removalConnectImg from "../public/assets/projects/removal-connect.png";
import eliteImg from "../public/assets/projects/elite.png";
import classicSnakeImg from "../public/assets/projects/classic-snake.png";
import mindDotsImg from "../public/assets/projects/mind-dots.png";

export const recentProjects = [
  {
    slug: "foodly",
    title: "Foodly",
    subtitle: "Grocery price & stock finder · Mobile app, portals and AI assistant",
    image: foodlyImg,
    company: "TechHorizon (Alpha Zeta Systems)",
    role: "Team Lead",
    period: "Sep 2026 – Present",
    status: "Play Store release coming soon",
    description:
      "Foodly shows products, prices and live stock at international grocery stores in Oslo & Akershus, in Norwegian and English. 'Ask Foodly', an AI recipe and shopping assistant, turns a dish into an ingredient list and finds where it is cheapest nearby.",
    highlights: [
      "Lead the team building the shopper app, the store portal, the admin portal and the API; plan the work and review and merge teammates' pull requests.",
      "Built the Expo shopper app: product and dish search, store comparison by price, distance and stock, baskets, and Norwegian/English translations.",
      "Worked on the 'Ask Foodly' assistant on the FastAPI backend (LangGraph), including reply-language detection and a 'cheaper option' feature that finds real savings.",
      "Set up iOS release builds for TestFlight and Vercel hosting for the store and admin portals.",
    ],
    technologies: ["React Native", "Expo", "TypeScript", "React", "Vite", "shadcn/ui", "FastAPI", "LangGraph", "MySQL", "i18n"],
  },
  {
    slug: "time-tracker",
    title: "Time Tracker",
    subtitle: "Office attendance app · Mobile app and admin portal",
    image: timeTrackerImg,
    company: "TechHorizon (Alpha Zeta Systems)",
    role: "Team Lead",
    period: "Oct 2026 – Present",
    status: "Play Store release coming soon",
    description:
      "An employee attendance system for offices. Staff check in and out with Wi-Fi and geofence verification, take breaks, request leave and swap shifts; admins manage people, offices, rules and reports from a web portal.",
    highlights: [
      "Lead the project across the mobile app, the admin portal and the API, from Figma designs to release.",
      "Built automatic check-in and check-out from office presence, breaks that end on their own, late check-in grace periods and live team status.",
      "Built the admin portal: live attendance, employees, announcements, leave and shift management, and request emails to admins.",
      "Fixed iOS release issues, including background sign-outs and signing settings that were lost during prebuild.",
    ],
    technologies: ["React Native", "Expo", "TypeScript", "React 19", "Tailwind CSS", "shadcn/ui", "Node.js", "Express", "Prisma", "MySQL"],
  },
  {
    slug: "blinkride",
    title: "BlinkRide",
    subtitle: "Ride-hailing & limousine platform · Apps, admin, backend and website",
    image: blinkRideImg,
    company: "ForeAims → TechHorizon (Alpha Zeta Systems)",
    role: "Team Lead",
    period: "Sep 2025 – Present",
    status: "App Store and Play Store release coming soon",
    description:
      "A ride-hailing and limousine platform: customer and driver mobile apps, a driver web portal, an admin dashboard, a real-time backend and a marketing website.",
    highlights: [
      "Lead the team and own large parts of the admin dashboard, the driver web portal and the backend services.",
      "Built backend services for authentication (including Apple and Google sign-in), notifications, settings and the trip auction, where drivers bid on ride offers in real time.",
      "Worked across an Nx monorepo of Node.js services using Socket.io, Redis, Kafka, BullMQ, MySQL and Oracle, plus AWS S3 and SNS.",
      "Built the Expo customer app and contributed to the marketing website rebuild in Next.js 16, Tailwind CSS and shadcn/ui.",
    ],
    technologies: ["React Native", "Expo", "React", "Ant Design", "Next.js", "Node.js", "Nx", "Socket.io", "Redis", "Kafka", "AWS"],
  },
  {
    slug: "gold-fintech",
    title: "Gold Fintech (GFT)",
    subtitle: "Precious metals store · Website and mobile app",
    image: goldFintechImg,
    company: "ForeAims → TechHorizon (Alpha Zeta Systems)",
    role: "Developer",
    period: "May 2026 – Nov 2026",
    description:
      "Customers browse certified gold, silver and platinum bars, follow live rates, lock a price online and then pay and collect at a GFT branch. They can also sell bars back to GFT.",
    highlights: [
      "Built the GFT website from scratch: shop, live price ticker and charts, price locking and the sell-back flow.",
      "Matched the website to the GFT mobile app's design and branch-pickup ordering flow.",
    ],
    technologies: ["React", "TypeScript", "Vite", "Tailwind CSS", "shadcn/ui", "Recharts", "Leaflet", "React Hook Form", "Zod", "Expo"],
  },
  {
    slug: "removal-connect",
    title: "Removal Connect",
    subtitle: "Moving & removals marketplace · Mobile app, admin and API",
    image: removalConnectImg,
    company: "ForeAims",
    role: "Team Lead",
    period: "Jun 2026 – Aug 2026",
    status: "Store release coming soon",
    description:
      "A platform where removal companies post jobs, allocate them to verified movers and track drivers live from pickup to drop-off.",
    highlights: [
      "Led the project and wrote most of the code across the mobile app, the admin dashboard and the API.",
      "Built the job board, job allocation and forwarding for full members, job progress timelines and payment reminders.",
      "Built live driver tracking on a map, mover profiles and dashboards with job notifications.",
      "Deployed the API to AWS EC2.",
    ],
    technologies: ["React Native", "Expo", "TypeScript", "React", "Ant Design", "Node.js", "Express", "MongoDB", "AWS EC2"],
  },
  {
    slug: "elite",
    title: "Elite Limousine",
    subtitle: "Ride booking app and driver job portal",
    image: eliteImg,
    company: "ForeAims → TechHorizon (Alpha Zeta Systems)",
    role: "Developer",
    period: "Jul 2025 – Present",
    description:
      "The ride booking app for Elite Limousine, built with React Native, and EliteID, the company's driver job portal.",
    highlights: [
      "Shipped releases up to v1.0.32 and built the payment and credit card screens.",
      "Keep the Android and iOS builds healthy, and fixed the iOS release pipeline for TestFlight review.",
      "Integrated REST APIs, real-time location tracking with Google Maps and the notifications system.",
      "Worked on EliteID, built with React, TypeScript and Vite, which talks to an Oracle database through a serverless proxy.",
    ],
    technologies: ["React Native CLI", "Google Maps APIs", "REST APIs", "Notifications", "React", "TypeScript", "Vite", "Oracle"],
  },
  {
    slug: "classic-snake",
    title: "Classic Snake (Game)",
    subtitle: "Personal project · Live on Google Play",
    image: classicSnakeImg,
    company: "Personal project",
    role: "Solo developer",
    period: "Jul 2026 – Aug 2026",
    storeUrl:
      "https://play.google.com/store/apps/details?id=com.mujahid123.snakegamee2xpgpf4tqklcvqx5syi",
    storeLabel: "Get it on Google Play",
    description:
      "A retro Snake game for Android with 20 hand-crafted levels, an endless 'infinity' mode, power-ups and teleporters. It works fully offline.",
    highlights: [
      "Designed and built the game on my own.",
      "Built 20 levels plus an infinity mode, power-ups, teleporters, sound effects and background music.",
      "Added AdMob ads and published it to Google Play.",
    ],
    technologies: ["React Native", "Expo", "Expo Router", "TypeScript", "AdMob"],
  },
  {
    slug: "mind-dots",
    title: "Mind Dots (Game)",
    subtitle: "Personal project · Connect-the-dots puzzle",
    image: mindDotsImg,
    company: "Personal project",
    role: "Solo developer",
    period: "Jul 2026 – Aug 2026",
    status: "Play Store release coming soon",
    description:
      "A connect-the-dots puzzle game for Android and iOS. Players draw paths between matching coloured dots to fill the grid.",
    highlights: [
      "Designed and built the game on my own.",
      "83 levels across three difficulty tiers and grid sizes from 5×5 to 12×12.",
      "Built level progress, daily rewards and a shop with rewards and themes. It works fully offline.",
    ],
    technologies: ["React Native", "Expo", "Expo Router", "TypeScript"],
  },
];
