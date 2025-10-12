// SEO and Personal Information Configuration
// Update this file with your information

export const SITE_CONFIG = {
  // Personal Information
  name: "A Novi Ali Syabani",
  jobTitle: "Automation Developer & Web Solutions Specialist",
  tagline: "I build custom websites from scratch and automate your HubSpot workflows—so you spend less time on repetitive tasks and more time growing your business.",
  description: "Automation developer and web specialist helping businesses work smarter. I create custom websites using React and Python, and I automate business processes through HubSpot CRM and n8n orchestration. Whether you need a professional website built from the ground up or want to streamline your sales and marketing workflows, I design solutions that save time and drive results.",
  // Contact Information
  email: "alisabani86@gmail.com",

  // Website URLs
  siteUrl: "https://alisyabani-porto.vercel.app/", // Replace with your actual domain

  // Social Media Links
  social: {
    github: "https://github.com/alisabani86/",
    linkedin: "www.linkedin.com/in/anovialisyabani",
  },

  // SEO Keywords
  keywords: [
  "HubSpot automation specialist",
  "n8n automation developer",
  "custom website development",
  "A Novi Ali Syabani",
      "A Novi Ali Sya'bani",
  "business process automation",
  "CRM automation services",
  "workflow automation expert",
  "HubSpot CRM automation",
  "n8n workflow orchestration",
  "custom web development services",
  "React web developer",
  "Python web developer",
  "automate HubSpot workflows",
  "n8n integration specialist",
  "build website from scratch",
  "HubSpot workflow automation",
  "workflow optimization",
  "marketing automation specialist",
  "sales automation developer",
  "custom website designer",
  "full stack web developer",
  "HubSpot integration specialist",
  "custom React website development",
  "Python backend developer",
  "automate business processes",
  "CRM workflow optimization",
  "n8n HubSpot integration",
  "responsive website development",
  "modern web application",
  "automation consultant",
  "custom workflow automation",
  "HubSpot custom automation",
  "web developer Indonesia",
  "freelance automation developer",
  "API integration specialist",
  "webhook automation",
  "design system implementation",
  "business efficiency automation",
  "eliminate manual tasks",
  "streamline workflows",
  "digital transformation",
  "automate lead nurturing",
  "sales pipeline automation",
  "marketing automation",
  "custom CRM automation",
  "hire HubSpot developer",
  "hire n8n developer",
  "automation services Indonesia",
  "custom website Yogyakarta",
  "workflow orchestration services"
      ],

  // Skills and Technologies
  skills: [
    "Web Development",
    "React",
    "Node.js",
    "Full Stack Development",
    "JavaScript",
    "TypeScript",
    "MongoDB",
    "PostgreSQL"
  ],

  // Images for Social Media Sharing
  images: {
    ogImage: "/og-image.jpg", // 1200x630px recommended for Open Graph
    twitterCard: "/twitter-card.jpg", // 1200x600px recommended for Twitter
    favicon: "/favicon.ico"
  },

  // Education (optional)
  education: {
    university: "Ahmad Dahlan University",
    degree: "Bachelor of Computer Science" // optional
  },

  // Additional Settings
  language: "en",
  locale: "en_US",
  twitterCardType: "summary_large_image" // or "summary"
}

// Helper function to get full image URL
export const getFullImageUrl = (imagePath) => {
  return `${SITE_CONFIG.siteUrl}${imagePath}`
}

// Helper function to get keywords as string
export const getKeywordsString = () => {
  return SITE_CONFIG.keywords.join(", ")
}

// Helper function to generate person schema
export const getPersonSchema = () => {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": SITE_CONFIG.name,
    "jobTitle": SITE_CONFIG.jobTitle,
    "description": SITE_CONFIG.tagline,
    "url": SITE_CONFIG.siteUrl,
    "email": SITE_CONFIG.email,
    "sameAs": [
      SITE_CONFIG.social.github,
      SITE_CONFIG.social.linkedin,
      SITE_CONFIG.social.twitter
    ],
    "knowsAbout": SITE_CONFIG.skills,
    "alumniOf": {
      "@type": "Organization",
      "name": SITE_CONFIG.education.university
    }
  }
}