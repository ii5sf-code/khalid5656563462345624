import { COUNTRIES } from '../../config/countries';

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
  SUNNI = "Sunni",
  SHIA = "Shia",
  IBADI = "Ibadi",
  SALAFI = "Salafi",
  SUFI = "Sufi",
  JUST_MUSLIM = "Just Muslim",
  CATHOLIC = "Catholic",
  ORTHODOX = "Orthodox",
  PROTESTANT = "Protestant",
  ORTHODOX_JUDAISM = "Orthodox (Judaism)",
  CONSERVATIVE = "Conservative",
  REFORM = "Reform",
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

export const INTERESTS_DATA = [
    { label: "Travel", value: "Travel", icon: "✈️" },
    { label: "Cooking", value: "Cooking", icon: "🍳" },
    { label: "Gym", value: "Gym", icon: "🏋️‍♂️" },
    { label: "Reading", value: "Reading", icon: "📚" },
    { label: "Art", value: "Art", icon: "🎨" },
    { label: "Gaming", value: "Gaming", icon: "🎮" },
    { label: "Music", value: "Music", icon: "🎵" },
    { label: "Photography", value: "Photography", icon: "📸" },
    { label: "Nature", value: "Nature", icon: "🌳" },
    { label: "Pets", value: "Pets", icon: "🐱" },
    { label: "Fashion", value: "Fashion", icon: "👗" },
    { label: "Business", value: "Business", icon: "💼" },
    { label: "Cars", value: "Cars", icon: "🚗" },
    { label: "Foodie", value: "Foodie", icon: "🍔" },
    { label: "Movies", value: "Movies", icon: "🎬" },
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

export { COUNTRIES };

export interface Preferences {
    age_min: number;
    age_max: number;
    preferred_religions: Religion[];
    preferred_sects: Sect[];
    preferred_countries: string[]; 
    preferred_nationalities: string[]; 
    min_practising_level?: PractisingLevel;
    min_prayer_frequency?: PrayerFrequency;
}

export interface User {
  id: string;
  name: string;
  email: string;
  dob: string; // ISO Date String (YYYY-MM-DD)
  age: number;
  gender: Gender;
  
  country: string; 
  city: string; 
  nationality: string; 
  
  religion: Religion;
  sect: Sect;
  marital_status: MaritalStatus;
  looking_for: string;
  interests: string[]; // List of interest values
  avatar?: string;
  
  bio?: string;
  photos?: string[];
  practising_level?: PractisingLevel;
  prayer_frequency?: PrayerFrequency;
  
  subscription_tier: SubscriptionTier;
  is_trial: boolean;
  subscription_expiry: string; 

  preferences?: Preferences;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
    user: User;
}
