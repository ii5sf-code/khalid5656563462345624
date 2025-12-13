export enum SubscriptionTier {
  BASIC = "Basic",
  BASIC_PLUS = "Basic Plus",
  VIP = "VIP",
  SUPER_VIP = "Super VIP"
}

export enum Religion {
  ISLAM = "Islam",
  CHRISTIANITY = "Christianity",
  JUDAISM = "Judaism",
  OTHER = "Other",
  PREFER_NOT_TO_SAY = "Prefer not to say"
}

export enum Sect {
  // Islam
  SUNNI = "Sunni",
  SHIA = "Shia",
  IBADI = "Ibadi",
  SALAFI = "Salafi",
  SUFI = "Sufi",
  JUST_MUSLIM = "Just Muslim",
  
  // Christianity
  CATHOLIC = "Catholic",
  ORTHODOX = "Orthodox",
  PROTESTANT = "Protestant",
  
  // Judaism
  ORTHODOX_JUDAISM = "Orthodox (Judaism)",
  CONSERVATIVE = "Conservative",
  REFORM = "Reform",
  
  // Generic
  OTHER = "Other",
  PREFER_NOT_TO_SAY = "Prefer not to say",
  NONE = "None"
}

export enum PractisingLevel {
  VERY_PRACTISING = "Very practising",
  PRACTISING = "Practising",
  SOMETIMES = "Sometimes practising",
  NOT_PRACTISING = "Not practising",
  PREFER_NOT_TO_SAY = "Prefer not to say"
}

export enum PrayerFrequency {
  ALWAYS = "Always",
  USUALLY = "Usually",
  SOMETIMES = "Sometimes",
  NEVER = "Never",
  PREFER_NOT_TO_SAY = "Prefer not to say"
}

export enum Gender {
  MALE = "Male",
  FEMALE = "Female"
}

export enum MaritalStatus {
  SINGLE = "Single",
  DIVORCED = "Divorced",
  WIDOWED = "Widowed",
  ANNULLED = "Annulled",
  OTHER = "Other"
}

export const RELIGION_DATA = [
  { label: "Islam", value: Religion.ISLAM, icon: "🕌" },
  { label: "Christianity", value: Religion.CHRISTIANITY, icon: "✝️" },
  { label: "Judaism", value: Religion.JUDAISM, icon: "✡️" },
  { label: "Other", value: Religion.OTHER, icon: "🌍" },
  { label: "Prefer not to say", value: Religion.PREFER_NOT_TO_SAY, icon: "😶" },
];

export const RELIGION_SECT_MAP: Record<Religion, {label: string, value: Sect}[]> = {
    [Religion.ISLAM]: [
        { label: "Just Muslim", value: Sect.JUST_MUSLIM },
        { label: "Sunni", value: Sect.SUNNI },
        { label: "Shia", value: Sect.SHIA },
        { label: "Ibadi", value: Sect.IBADI },
        { label: "Salafi", value: Sect.SALAFI },
        { label: "Sufi", value: Sect.SUFI },
    ],
    [Religion.CHRISTIANITY]: [
        { label: "Catholic", value: Sect.CATHOLIC },
        { label: "Orthodox", value: Sect.ORTHODOX },
        { label: "Protestant", value: Sect.PROTESTANT },
        { label: "Other", value: Sect.OTHER },
    ],
    [Religion.JUDAISM]: [
        { label: "Orthodox", value: Sect.ORTHODOX_JUDAISM },
        { label: "Conservative", value: Sect.CONSERVATIVE },
        { label: "Reform", value: Sect.REFORM },
        { label: "Other", value: Sect.OTHER },
    ],
    [Religion.OTHER]: [
        { label: "Other", value: Sect.OTHER },
    ],
    [Religion.PREFER_NOT_TO_SAY]: []
};

// Mock Data for Countries and Cities
export const COUNTRIES = [
    { label: "United Arab Emirates", value: "UAE", flag: "🇦🇪", cities: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman"] },
    { label: "Saudi Arabia", value: "KSA", flag: "🇸🇦", cities: ["Riyadh", "Jeddah", "Mecca", "Medina"] },
    { label: "United Kingdom", value: "UK", flag: "🇬🇧", cities: ["London", "Manchester", "Birmingham", "Leeds"] },
    { label: "United States", value: "USA", flag: "🇺🇸", cities: ["New York", "Los Angeles", "Chicago", "Houston"] },
    { label: "Canada", value: "Canada", flag: "🇨🇦", cities: ["Toronto", "Vancouver", "Montreal"] },
    { label: "Egypt", value: "Egypt", flag: "🇪🇬", cities: ["Cairo", "Alexandria", "Giza"] },
    { label: "Pakistan", value: "Pakistan", flag: "🇵🇰", cities: ["Karachi", "Lahore", "Islamabad"] },
    { label: "India", value: "India", flag: "🇮🇳", cities: ["Mumbai", "Delhi", "Bangalore"] },
    { label: "Turkey", value: "Turkey", flag: "🇹🇷", cities: ["Istanbul", "Ankara", "Izmir"] },
    { label: "Indonesia", value: "Indonesia", flag: "🇮🇩", cities: ["Jakarta", "Surabaya", "Bandung"] },
    { label: "Anywhere", value: "ANY", flag: "🌍", cities: [] },
];

export interface Preferences {
    age_min: number;
    age_max: number;
    preferred_religions: Religion[];
    preferred_sects: Sect[];
    preferred_countries: string[]; // Country codes/names
    min_practising_level?: PractisingLevel;
    min_prayer_frequency?: PrayerFrequency;
}

export interface User {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: Gender;
  country: string;
  city: string;
  religion: Religion;
  sect: Sect;
  marital_status: MaritalStatus;
  looking_for: string;
  avatar?: string;
  
  // Extended
  bio?: string;
  photos?: string[];
  practising_level?: PractisingLevel;
  prayer_frequency?: PrayerFrequency;
  
  // Subscription
  subscription_tier: SubscriptionTier;
  is_trial: boolean;
  subscription_expiry: string; // ISO Date

  preferences?: Preferences;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
    user: User;
}
