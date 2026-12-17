/**
 * Older projects. Listed behind "Show older projects" on the home page;
 * detail pages are rendered by pages/projects/[slug].jsx.
 */
import keykiImg from "../public/assets/projects/keyki2.png";
import refillImg from "../public/assets/projects/refill.png";
import normandyImg from "../public/assets/projects/normandy.png";
import fifaGuessImg from "../public/assets/projects/fifa.png";
import dmkAdvisorImg from "../public/assets/projects/dmk.png";
import almanaImg from "../public/assets/projects/almana.png";
import positiveFocusImg from "../public/assets/projects/positiveFocus.png";
import logoAppImg from "../public/assets/projects/logo.png";
import blockleteGamesCmsImg from "../public/assets/projects/blocklete-cms.png";
import blockleteGamesWebsiteImg from "../public/assets/projects/blocklete-web.png";
import adactusLiliCmsImg from "../public/assets/projects/lili-cms.png";
import adactusLiliWebsiteImg from "../public/assets/projects/lili-website.png";
import munasebCmsImg from "../public/assets/projects/munaseb-cms.png";
import munasebWebsiteImg from "../public/assets/projects/munaseb-website.png";
import ludunImg from "../public/assets/projects/ludun.png";
import echoImg from "../public/assets/projects/echo.png";
import ushersImg from "../public/assets/projects/ushers.png";

export const olderProjects = [
  {
    slug: "keyki",
    title: "Keyki",
    subtitle: "Video e-commerce app",
    image: keykiImg,
    description:
      "This app, known as Keyki, is an e-commerce platform similar to Daraz, with a strong focus on video content. I contributed to code reviews and team leadership for this project, which was built using React Native. Key features and technologies involved included React Hooks, Custom Hooks, Redux, Redux Toolkit, Redux-saga for state management, and integration of video player functionalities. I also focused on optimizing React Native code to improve app performance by minimizing unnecessary re-rendering. Additionally, I designed and implemented a carousel component to enhance user engagement through image display and integrated REST APIs for data communication. The app supports user authentication with Google and Facebook accounts, allowing users to save their favorite products.",
    technologies: ["React Native", "React Hooks", "Custom Hooks", "Redux", "Redux Toolkit", "Redux-saga", "Video Player Integration", "REST APIs", "Google API"],
    websiteUrl: "https://www.facebook.com/keyki.pk/",
  },
  {
    slug: "refill",
    title: "Refill",
    subtitle: "Medicine delivery app",
    image: refillImg,
    description:
      "This app, named Refill, is a private medicine distribution/buying application for medical supplies and healthcare products. I developed this app using React Native, incorporating React Hooks, Custom Hooks, Firebase for the backend, and Google Maps APIs for location-based features. The app consists of two internal parts: one for Patients and one for Drivers. Patients can order medicine, consult with doctors, and chat with their assigned doctor or driver. They can also track the live location of their driver during delivery. Patient users can search their order history by Order ID and view the current status of their orders. Drivers can select suitable orders for delivery, communicate with patients and operation managers, and cancel orders with specified reasons. Both user types can view product information and details. User authentication is available, allowing users to sign up and sign in to save their favorite products. I also focused on enhancing the UI/UX by fixing issues and ensuring alignment with Figma designs, and collaborated on bug fixes, feature additions, and code reviews to maintain coding standards.",
    technologies: ["React Native", "React Hooks", "Custom Hooks", "Firebase", "Google Maps API", "REST APIs", "Bug Fixing", "Code Reviews"],
    websiteUrl: "https://www.refillsa.com/",
  },
  {
    slug: "normandy",
    title: "Normandy",
    subtitle: "Insurance admin panel",
    image: normandyImg,
    description:
      "Normandy is an insurance platform that includes both admin and user-side applications. I contributed to building a React-based admin panel (CMS) using Ant Design. This CMS was designed to streamline data management and saving time. I was involved in improving the website UI, ensuring maintainability of the codebase, and integrating REST APIs for data communication. This project allowed me to work on both the administrative and user interfaces of a complex application.",
    technologies: ["React", "Ant Design", "REST APIs", "CMS"],
    websiteUrl: "https://www.normandyins.com/",
  },
  {
    slug: "fifa-guess",
    title: "FIFA Winner Guess",
    subtitle: "Match prediction web app",
    image: fifaGuessImg,
    description:
      "This was a web application for FIFA match predictions. My contributions focused on implementing a responsive design to ensure a seamless user experience across different devices, and developing a countdown timer for matches. I also enhanced the overall UI/UX by fixing issues and collaborated on bug fixes, feature additions, and code reviews to maintain high coding standards. The application integrated REST APIs to fetch necessary data.",
    technologies: ["React", "Responsive Design", "Countdown Timer", "REST APIs", "Bug Fixing", "Code Reviews"],
  },
  {
    slug: "dmk-advisor",
    title: "DMK Advisor Group",
    subtitle: "Admin panel",
    image: dmkAdvisorImg,
    description:
      "This project involved developing a React-based admin panel (CMS) for DMK-Advisor Group, Inc. using Ant Design. I implemented efficient data management features, including client/server-side pagination and search functionalities. The CMS utilized `useSWR` and `useDebounce` for data fetching and handling. I also played a role in achieving data migration and integrated REST APIs to connect with the backend services.",
    technologies: ["React", "Ant Design", "useSWR", "useDebounce", "REST APIs", "Pagination", "Search Functionality", "Data Migration", "CMS"],
    websiteUrl: "https://www.dmkadvisorgroup.com/",
  },
  {
    slug: "almana",
    title: "Almana",
    subtitle: "Hospital app and admin panel",
    image: almanaImg,
    description:
      "Almana is a medical application developed for a hospital in Saudi Arabia, serving both desktop and mobile users. The project included building an Admin panel using ReactJS and a Mobile app with React Native. I contributed to code review and worked with technologies such as React Hooks and Custom Hooks. I was involved in the ReactJS and React-Native CLI setup and integrated remote and local notifications. Additionally, I participated in bug fixes and code reviews to ensure the application's quality and performance.",
    technologies: ["ReactJS", "React Native CLI", "React Hooks", "Custom Hooks", "Remote Notifications", "Local Notifications", "Bug Fixing", "Code Reviews"],
    websiteUrl: "https://www.almanahospital.com.sa/",
  },
  {
    slug: "positive-focus",
    title: "Positive Focus",
    subtitle: "Quotes app",
    image: positiveFocusImg,
    description:
      "Positive Focus is a mobile application centered around quotes, featuring a Firebase-backed backend. I contributed to code review and team leadership for this project. I worked with React Hooks, Custom Hooks, Firebase, and the React-Native CLI setup. I was responsible for integrating remote and local notifications and participated in bug fixes and code reviews to ensure the application's stability and performance.",
    technologies: ["React Native CLI", "React Hooks", "Custom Hooks", "Firebase", "Remote Notifications", "Local Notifications", "Bug Fixing", "Code Reviews"],
  },
  {
    slug: "logo-app",
    title: "LoGo",
    subtitle: "Ride and delivery app",
    image: logoAppImg,
    description:
      "LoGo is a React Native mobile application designed to function similarly to Uber. Key features I implemented included sockets for real-time communication, integration of REST APIs, one-to-one chat functionality, and real-time location tracking. I contributed to code review and team leadership for this project, which also utilized a Firebase-backed backend. I worked with React Hooks, Custom Hooks, Firebase, Google Maps APIs, and the Expo CLI setup.",
    technologies: ["React Native Expo", "React Hooks", "Custom Hooks", "Firebase", "Google Maps APIs", "Sockets", "REST APIs", "Chat", "Location Tracking"],
  },
  {
    slug: "blocklete-games-cms",
    title: "Blocklete Games CMS",
    subtitle: "Admin panel",
    image: blockleteGamesCmsImg,
    description:
      "For Blocklete Games, I built an admin panel (CMS) from scratch using React, JavaScript, and Ant Design. This CMS was developed to facilitate internal team data management, saving significant time compared to their previous process of using Postman. I also addressed and fixed issues with the website UI and focused on writing maintainable code and components for better user experience.",
    technologies: ["React", "JavaScript", "Ant Design", "CMS", "Maintainable Code"],
    websiteUrl: "https://www.blockletegames.com/",
  },
  {
    slug: "blocklete-games-website",
    title: "Blocklete Games",
    subtitle: "Website",
    image: blockleteGamesWebsiteImg,
    description:
      "I contributed to the development of the Blocklete Games website, which was built using Next.js, TypeScript, and Storybook. My responsibilities included fixing website UI issues, writing maintainable code and components for improved user experience, and addressing bugs and adding new features and pages. I also participated in code reviews and defined code conventions to ensure code quality and consistency. The website integrated REST APIs for data communication.",
    technologies: ["Next.js", "TypeScript", "Storybook", "REST APIs", "Code Reviews", "Code Conventions"],
    websiteUrl: "https://www.blockletegames.com/",
  },
  {
    slug: "adactus-lili-cms",
    title: "Adactus-Lili CMS",
    subtitle: "Event ticketing admin panel",
    image: adactusLiliCmsImg,
    description:
      "Adactus-Lili is a platform designed for booking tickets online for music events. I contributed to the development of the admin panel (CMS) for this platform. The CMS was built using Next.js and TypeScript, incorporating React Hook Form and Yup for robust form validations. I also implemented i18n for language translation support. My work involved integrating CRUD operations for various modules and handling complex form validation logic.",
    technologies: ["Next.js", "TypeScript", "React Hook Form", "Yup", "i18n", "CRUD Operations", "Form Validations", "CMS"],
    websiteUrl: "https://likeit-loveit.com/",
  },
  {
    slug: "adactus-lili-website",
    title: "Adactus-Lili",
    subtitle: "Event ticketing website",
    image: adactusLiliWebsiteImg,
    description:
      "Adactus-Lili is a platform designed for booking tickets online for music concerts for different countries. I contributed to the development of the website for this platform. The website was built using Next.js and TypeScript, incorporating i18n for language translation support. My work involved integrating REST APIs and handling complex form validation logic and also adding new features and pages based on the provided design.",
    technologies: ["Next.js", "TypeScript", "i18n", "Yup"],
    websiteUrl: "https://likeit-loveit.com/",
  },
  {
    slug: "munaseb-cms",
    title: "Munaseb CMS",
    subtitle: "Admin panel, Arabic and English",
    image: munasebCmsImg,
    description:
      "This is the CMS for munaseb. I contributed to the development of the admin panel (CMS) for this platform. The CMS was built using React.js and TypeScript, incorporating i18n for language translation support (Arabic and English). My work involved integrating REST APIs and handling complex form validation logic and also adding new features and pages based on the provided design.",
    technologies: ["TypeScript", "React.js", "i18n", "CRUD Operations", "Form Validations", "CMS", "Material UI"],
    websiteUrl: "https://munaseb.com.sa/",
  },
  {
    slug: "munaseb-website",
    title: "Munaseb",
    subtitle: "Digital brokerage website",
    image: munasebWebsiteImg,
    description:
      "\"Munaseb\" is a Digital Brokerage Company of Saudi Arabia, that aims to build bridges of trust between lenders and borrowers through our digital platform. I contributed to the development of the website for this platform. The website was built using Next.js and TypeScript, incorporating i18n for language translation support (Arabic and English) and Shadcn UI for the design. My work involved integrating REST APIs and handling complex form validation logic and also adding new features and pages based on the provided design.",
    technologies: ["Next.js", "TypeScript", "i18n", "Zod", "Shadcn UI", "Tailwind CSS"],
    websiteUrl: "https://munaseb.com.sa/",
  },
  {
    slug: "ludun",
    title: "LUDUN",
    subtitle: "E-commerce website",
    image: ludunImg,
    description:
      "LUDUN is an e-commerce platform for Saudi people. I contributed to fixing UI and functionality bugs. A website with Next.js, TypeScript, MUI, Tailwind CSS, Redux, and i18n for language translation. Wrote maintainable code and components.",
    technologies: ["Next.js", "TypeScript", "MUI", "Tailwind CSS", "Redux", "i18n", "Maintainable Code", "Code Reviews", "Bug Fixes"],
  },
  {
    slug: "echo",
    title: "ECHO",
    subtitle: "Online learning platform",
    image: echoImg,
    description:
      "ECHO is an online learning platform. I contributed to the development of the website for this platform. The website was built using Next.js and TypeScript, incorporating i18n for language translation support. My work involved integrating REST APIs and adding new features and pages based on the provided design. I also implemented React DnD for sorting functionality. Key features include video, audio, image/drawing lessons, and podcast lessons. Wrote maintainable code and integrated REST APIs.",
    technologies: ["Next.js", "TypeScript", "i18n", "Zod", "Shadcn UI", "React Hook Form", "React DnD", "Video Lessons"],
  },
  {
    slug: "ushers",
    title: "Ushers",
    subtitle: "Admin panel",
    image: ushersImg,
    description:
      "Ushers is a platform that includes both admin and user-side applications. I contributed to building a React-based admin panel (CMS) using Ant Design. This CMS was designed to streamline data management and saving time. I was involved in improving the website UI, ensuring maintainability of the codebase, and integrating REST APIs for data communication. This project allowed me to work on both the administrative and user interfaces of a complex application.",
    technologies: ["React", "Ant Design", "REST APIs", "CMS", "New Features and Pages", "UI / Bug Fixes"],
    websiteUrl: "https://ushersonline.com/",
  },
];
