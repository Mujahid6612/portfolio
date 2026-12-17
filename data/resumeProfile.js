/**
 * The PDF behind the download button, and a picture of each page for the 3D
 * paper. When resume/resume.html changes, update all three files.
 */
export const resumePdf = "/assets/resume/Mujahid_Ali_Resume.pdf";
export const resumePages = ["/assets/resume/page-1.webp", "/assets/resume/page-2.webp"];

/** Name, contact details and summary. The skills are in data/skills.js. */
export const resumeProfile = {
  name: "Mujahid Ali",
  title: "Senior Software Engineer · Team Lead",
  summary:
    "Senior Software Engineer and Team Lead with 5+ years shipping web and mobile products. I lead engineering teams and combine React, Next.js, and React Native delivery with Playwright-based QA automation, working closely with design and product to ship scalable, performant features.",
  email: "mujahidali6612@gmail.com",
  phoneDisplay: "+92 311 4103274",
  phoneTel: "+923114103274",
  location: "Pakistan · Remote",
  links: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/mujahid-ali-64aa283ab/",
    },
    { label: "GitHub", href: "https://github.com/Mujahid6612" },
    { label: "Portfolio", href: "/" },
  ],
};

export const resumeEducation = [
  {
    degree: "Bachelor's Degree",
    major: "Information Technology",
    school: "University of the Punjab",
    location: "Lahore, Pakistan",
    years: "2018 – 2020",
  },
];

/** Spoken / written languages */
export const resumeLanguages = ["Urdu", "Hindi", "Punjabi", "English"];
