/**
 * Centralized Personal Biodata Configuration
 * ------------------------------------------
 * Edit this file to update verified personal details, family information,
 * personal reflections, and local photographs in `/public/images/`.
 *
 * PRIVACY & ACCURACY GUIDELINES:
 * - Only facts directly confirmed from `Praveen_Kumar_Graphic_Designer_Resume.pdf`
 *   are marked `verified: true` by default.
 * - Unverified personal fields (Date of Birth, Height, Marital Status, Nationality,
 *   Family details, personal interests, and photographs) remain cleanly marked as
 *   editable placeholders until confirmed and updated here (or via Private Preview).
 * - Sensitive details (phone, email, IDs, residential street address) are omitted.
 */

export interface EditableField<T = string> {
  label: string;
  value: T | null;
  verified: boolean;
  placeholder: string;
  helperNote?: string;
}

export interface IntroPromptItem {
  id: string;
  title: string;
  prompt: string;
  content: string | null;
  confirmed: boolean;
}

export type BeyondCategory =
  | "Fitness & Lifestyle"
  | "Photography"
  | "Travel"
  | "Personal Interests"
  | "Favorite Moments";

export interface GalleryItem {
  id: string;
  category: BeyondCategory;
  title: string;
  caption: string | null;
  imageSrc: string;
  imageAlt: string;
  isPlaceholder: boolean;
  confirmed: boolean;
  layoutSize: "featured" | "tall" | "wide" | "standard";
  suggestedFileName: string;
}

export interface PersonalBiodataConfig {
  privacy: {
    privatePreviewMode: boolean;
    previewBannerLabel: string;
  };
  hero: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    fullName: string;
    originLine: string;
    portraitSrc: string;
    portraitAlt: string;
    portraitIsPlaceholder: boolean;
    suggestedPortraitFile: string;
  };
  introduction: {
    heading: string;
    eyebrow: string;
    verifiedOpening: string;
    portraitSrc: string;
    portraitAlt: string;
    portraitIsPlaceholder: boolean;
    suggestedPortraitFile: string;
    storyPrompts: IntroPromptItem[];
  };
  personalDetails: {
    heading: string;
    subtitle: string;
    fullName: EditableField<string>;
    dateOfBirth: EditableField<string>; // Format: YYYY-MM-DD
    height: EditableField<string>;
    hometown: EditableField<string>;
    currentLocation: EditableField<string>;
    nationality: EditableField<string>;
    languagesKnown: {
      verifiedLanguages: string[];
      additionalLanguages: string[];
      placeholder: string;
    };
    maritalStatus: EditableField<string>;
    educationSummary: EditableField<string>;
  };
  education: {
    heading: string;
    subtitle: string;
    degree: string;
    specialization: string;
    university: string;
    graduationYear: string;
    verified: boolean;
  };
  currentWork: {
    heading: string;
    subtitle: string;
    role: string;
    company: string;
    location: string;
    period: string;
    description: string;
    verified: boolean;
  };
  family: {
    heading: string;
    subtitle: string;
    fatherName: EditableField<string>;
    motherName: EditableField<string>;
    familyLocation: EditableField<string>;
    siblings: EditableField<string>;
    familyBackground: EditableField<string>;
  };
  beyondWork: {
    heading: string;
    subtitle: string;
    categories: BeyondCategory[];
    items: GalleryItem[];
  };
  closing: {
    headline: string;
    supportingText: string;
    signature: string;
  };
}

/**
 * Safely parse an ISO date string (`YYYY-MM-DD`) and calculate current age
 * without timezone drift across UTC/local offsets.
 */
export function parseIsoDateParts(
  dateString: string | null | undefined,
): { year: number; month: number; day: number } | null {
  if (!dateString) return null;
  const trimmed = dateString.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1920 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const testDate = new Date(year, month - 1, day);
  if (
    testDate.getFullYear() !== year ||
    testDate.getMonth() !== month - 1 ||
    testDate.getDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

export function calculateAge(
  dateOfBirth: string | null | undefined,
  referenceDate: Date = new Date(),
): number | null {
  const parts = parseIsoDateParts(dateOfBirth);
  if (!parts) return null;

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();

  let age = refYear - parts.year;
  if (refMonth < parts.month || (refMonth === parts.month && refDay < parts.day)) {
    age -= 1;
  }

  return age >= 0 ? age : null;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function formatDateOfBirth(
  dateOfBirth: string | null | undefined,
): string | null {
  const parts = parseIsoDateParts(dateOfBirth);
  if (!parts) return null;
  return `${parts.day} ${MONTH_NAMES[parts.month - 1]} ${parts.year}`;
}

export const initialPersonalBiodata: PersonalBiodataConfig = {
  privacy: {
    privatePreviewMode: true,
    previewBannerLabel: "Private Family Preview",
  },
  hero: {
    eyebrow: "A Personal Introduction",
    heading: "Hello, I'm Praveen.",
    subtitle: "A little about me, my life, and my journey.",
    fullName: "Praveen Kumar Kuntolla",
    originLine: "From Nizamabad, India · Currently in Sri Lanka",
    portraitSrc: "/images/hero-portrait-placeholder.svg",
    portraitAlt:
      "Editorial portrait placeholder for Praveen Kumar Kuntolla — ready for personal photograph",
    portraitIsPlaceholder: true,
    suggestedPortraitFile: "/public/images/hero-portrait.jpg",
  },
  introduction: {
    eyebrow: "Introduction",
    heading: "Get to Know Me",
    verifiedOpening:
      "My name is Praveen Kumar Kuntolla. Originally from Nizamabad, India, I graduated in 2021 and am currently living and working in Sri Lanka as a Graphic Designer & Digital Marketing Executive. I put together this quiet, personal space so you and your family can get a genuine sense of who I am, where I come from, and the life I am building.",
    portraitSrc: "/images/intro-portrait-placeholder.svg",
    portraitAlt:
      "Candid portrait placeholder for Praveen Kumar Kuntolla — ready for personal photograph",
    portraitIsPlaceholder: true,
    suggestedPortraitFile: "/public/images/intro-portrait.jpg",
    storyPrompts: [
      {
        id: "personality-values",
        title: "Personality & Values",
        prompt:
          "Share a few warm lines about how family and friends know you, and the values that guide your everyday decisions.",
        content: null,
        confirmed: false,
      },
      {
        id: "everyday-rhythm",
        title: "Everyday Life",
        prompt:
          "Describe what a calm weekend looks like for you, your daily routines, and the little things you genuinely enjoy.",
        content: null,
        confirmed: false,
      },
      {
        id: "future-vision",
        title: "Looking Ahead",
        prompt:
          "Share what partnership, mutual respect, and building a home together mean to you.",
        content: null,
        confirmed: false,
      },
    ],
  },
  personalDetails: {
    heading: "A Little More About Me",
    subtitle:
      "Verified personal essentials alongside editable details ready for confirmation.",
    fullName: {
      label: "Full Name",
      value: "Praveen Kumar Kuntolla",
      verified: true,
      placeholder: "Enter full name",
    },
    dateOfBirth: {
      label: "Date of Birth",
      value: null,
      verified: false,
      placeholder: "To be added (YYYY-MM-DD)",
      helperNote: "Automatically calculates current age once entered",
    },
    height: {
      label: "Height",
      value: null,
      verified: false,
      placeholder: "To be added (e.g., 5'10\" / 178 cm)",
    },
    hometown: {
      label: "Hometown",
      value: "Nizamabad, India",
      verified: true,
      placeholder: "Enter hometown",
    },
    currentLocation: {
      label: "Current Location",
      value: "Sri Lanka",
      verified: true,
      placeholder: "Enter current city / country",
    },
    nationality: {
      label: "Nationality",
      value: null,
      verified: false,
      placeholder: "To be confirmed",
    },
    languagesKnown: {
      verifiedLanguages: ["English"],
      additionalLanguages: [],
      placeholder: "Add additional spoken languages",
    },
    maritalStatus: {
      label: "Marital Status",
      value: null,
      verified: false,
      placeholder: "To be confirmed",
    },
    educationSummary: {
      label: "Education",
      value: "B.Com (Computer Applications), Telangana University · 2021",
      verified: true,
      placeholder: "Enter education summary",
    },
  },
  education: {
    heading: "My Education",
    subtitle: "Academic foundation",
    degree: "Bachelor of Commerce (B.Com)",
    specialization: "Computer Applications",
    university: "Telangana University",
    graduationYear: "2021",
    verified: true,
  },
  currentWork: {
    heading: "What I Do",
    subtitle: "Current chapter",
    role: "Graphic Designer & Digital Marketing Executive",
    company: "Port City BPO",
    location: "Sri Lanka",
    period: "March 2025 – Present",
    description:
      "I currently work in graphic design and digital marketing, creating visual content and supporting creative projects.",
    verified: true,
  },
  family: {
    heading: "My Family",
    subtitle:
      "The people and roots that shaped who I am. Editable placeholders ready for verified family details.",
    fatherName: {
      label: "Father's Name",
      value: null,
      verified: false,
      placeholder: "To be added",
    },
    motherName: {
      label: "Mother's Name",
      value: null,
      verified: false,
      placeholder: "To be added",
    },
    familyLocation: {
      label: "Family Location",
      value: null,
      verified: false,
      placeholder: "To be added (e.g., Nizamabad, India)",
    },
    siblings: {
      label: "Siblings",
      value: null,
      verified: false,
      placeholder: "To be added",
    },
    familyBackground: {
      label: "Family Background",
      value: null,
      verified: false,
      placeholder:
        "Add a warm note about your family values, traditions, and closeness.",
    },
  },
  beyondWork: {
    heading: "Beyond the Everyday",
    subtitle:
      "Life outside of work — user-editable categories for personal interests, reflections, and favorite moments.",
    categories: [
      "Fitness & Lifestyle",
      "Photography",
      "Travel",
      "Personal Interests",
      "Favorite Moments",
    ],
    items: [
      {
        id: "beyond-fitness",
        category: "Fitness & Lifestyle",
        title: "Fitness & Lifestyle",
        caption: null,
        imageSrc: "/images/beyond-fitness-placeholder.svg",
        imageAlt:
          "Placeholder frame for Fitness & Lifestyle personal photograph",
        isPlaceholder: true,
        confirmed: false,
        layoutSize: "featured",
        suggestedFileName: "/public/images/beyond-fitness.jpg",
      },
      {
        id: "beyond-photography",
        category: "Photography",
        title: "Photography",
        caption: null,
        imageSrc: "/images/beyond-photography-placeholder.svg",
        imageAlt: "Placeholder frame for Photography personal photograph",
        isPlaceholder: true,
        confirmed: false,
        layoutSize: "tall",
        suggestedFileName: "/public/images/beyond-photography.jpg",
      },
      {
        id: "beyond-travel",
        category: "Travel",
        title: "Travel",
        caption: null,
        imageSrc: "/images/beyond-travel-placeholder.svg",
        imageAlt: "Placeholder frame for Travel personal photograph",
        isPlaceholder: true,
        confirmed: false,
        layoutSize: "standard",
        suggestedFileName: "/public/images/beyond-travel.jpg",
      },
      {
        id: "beyond-interests",
        category: "Personal Interests",
        title: "Personal Interests",
        caption: null,
        imageSrc: "/images/beyond-interests-placeholder.svg",
        imageAlt:
          "Placeholder frame for Personal Interests personal photograph",
        isPlaceholder: true,
        confirmed: false,
        layoutSize: "standard",
        suggestedFileName: "/public/images/beyond-interests.jpg",
      },
      {
        id: "beyond-moments",
        category: "Favorite Moments",
        title: "Favorite Moments",
        caption: null,
        imageSrc: "/images/beyond-moments-placeholder.svg",
        imageAlt: "Placeholder frame for Favorite Moments personal photograph",
        isPlaceholder: true,
        confirmed: false,
        layoutSize: "wide",
        suggestedFileName: "/public/images/beyond-moments.jpg",
      },
    ],
  },
  closing: {
    headline: "Thank You for Getting to Know Me.",
    supportingText:
      "A little introduction to who I am, where I come from, and the life I'm building.",
    signature: "Praveen Kumar Kuntolla",
  },
};
