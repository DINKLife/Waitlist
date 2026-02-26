/**
 * Structured data (JSON-LD) for SEO
 */

import { siteConfig } from "@/config/site";

/**
 * Generate organization structured data
 */
export function getOrganizationStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.shortName,
    description: siteConfig.description,
    url: siteConfig.url,
    logo: `${siteConfig.url}/images/logo.png`,
    founder: {
      "@type": "Person",
      name: siteConfig.author,
    },
    audience: {
      "@type": "Audience",
      audienceType: "DINK Members (Dual Income No Kids)",
    },
    sameAs: [
      siteConfig.links.twitter,
      siteConfig.links.instagram,
      siteConfig.links.linkedin,
      siteConfig.links.facebook,
      siteConfig.links.discord,
      siteConfig.links.youtube,
    ],
    potentialAction: {
      "@type": "JoinAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteConfig.url}?ref=waitlist`,
      },
      name: "Join DINKLife Waitlist",
    },
  };
}

/**
 * Generate FAQ structured data
 */
export function getFAQStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is DINKLife?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "DINKLife is an AI-guided community for DINK couples to plan travel, build wellness rhythms, and make FIRE-aligned choices together.",
        },
      },
      {
        "@type": "Question",
        name: "How does the AI help?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "It personalizes recommendations, surfaces trips and rituals that fit your pace, and matches you with couples who share your goals.",
        },
      },
      {
        "@type": "Question",
        name: "What do I get by joining the waitlist?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Early access as a founding member, behind-the-scenes updates, and founder-only pricing when we launch.",
        },
      },
      {
        "@type": "Question",
        name: "Is joining the waitlist free?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. It is free to join, and there is no obligation to buy anything.",
        },
      },
      {
        "@type": "Question",
        name: "Who is DINKLife for?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "DINK couples who want a modern, intentional lifestyle with better travel, wellness, and long-term financial clarity.",
        },
      },
      {
        "@type": "Question",
        name: "When will DINKLife launch?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "We are building with our founding community now. Join the waitlist to be first in line and get launch updates.",
        },
      },
    ],
  };
}
