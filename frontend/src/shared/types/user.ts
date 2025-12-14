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
  MARRIED = "Married",
  ANNULLED = "Annulled"
}

// New Enums
export enum MarriageType {
  FIRST_MARRIAGE = "First Marriage",
  SECOND_WIFE = "Second Wife (Polygamy)",
  OPEN_TO_BOTH = "Open to Both"
}

export enum HasChildren {
  NO = "No Children",
  YES_LIVING_WITH = "Yes, living with me",
  YES_NOT_LIVING = "Yes, not living with me",
  PREFER_NOT_SAY = "Prefer not to say"
}

export enum EmploymentStatus {
  EMPLOYED = "Employed",
  SELF_EMPLOYED = "Self Employed",
  BUSINESS_OWNER = "Business Owner",
  RETIRED = "Retired",
  STUDENT = "Student",
  NOT_WORKING = "Not Working",
  PREFER_NOT_SAY = "Prefer not to say"
}

export enum Education {
  HIGH_SCHOOL = "High School",
  BACHELORS = "Bachelor's Degree",
  MASTERS = "Master's Degree",
  DOCTORATE = "Doctorate/PhD",
  OTHER = "Other"
}

export enum Personality {
  INTROVERT = "Introvert",
  EXTROVERT = "Extrovert",
  AMBIVERT = "Ambivert"
}

// Personality Traits - Multi-select
export const PERSONALITY_TRAITS_DATA = [
  { label: "بشوش / Cheerful", value: "Cheerful", icon: "😊" },
  { label: "جذاب / Charming", value: "Charming", icon: "✨" },
  { label: "عطوف / Compassionate", value: "Compassionate", icon: "💕" },
  { label: "منصت / Good Listener", value: "Good Listener", icon: "👂" },
  { label: "واثق / Confident", value: "Confident", icon: "💪" },
  { label: "طموح / Ambitious", value: "Ambitious", icon: "🎯" },
  { label: "هادئ / Calm", value: "Calm", icon: "😌" },
  { label: "مرح / Funny", value: "Funny", icon: "😄" },
  { label: "رومانسي / Romantic", value: "Romantic", icon: "💝" },
  { label: "صادق / Honest", value: "Honest", icon: "🤝" },
  { label: "كريم / Generous", value: "Generous", icon: "🎁" },
  { label: "صبور / Patient", value: "Patient", icon: "🙏" },
  { label: "مغامر / Adventurous", value: "Adventurous", icon: "🌟" },
  { label: "ذكي / Intelligent", value: "Intelligent", icon: "🧠" },
  { label: "مثقف / Educated", value: "Educated", icon: "📚" },
  { label: "متفهم / Understanding", value: "Understanding", icon: "💭" },
];

// Lifestyle Data
export const SMOKING_DATA = [
  { label: "لا أدخن / Non-smoker", value: "No", icon: "🚭" },
  { label: "أدخن / Smoker", value: "Yes", icon: "🚬" },
  { label: "أحياناً / Sometimes", value: "Sometimes", icon: "🌫️" },
  { label: "توقفت / Quit", value: "Quit", icon: "✅" },
];

export const DRINKING_DATA = [
  { label: "لا أشرب / No", value: "No", icon: "🚫" },
  { label: "نعم / Yes", value: "Yes", icon: "🍷" },
  { label: "أحياناً / Sometimes", value: "Sometimes", icon: "🥂" },
];

export const HALAL_FOOD_DATA = [
  { label: "حلال فقط / Halal Only", value: "Halal Only", icon: "✅" },
  { label: "غالباً حلال / Mostly Halal", value: "Mostly Halal", icon: "🍖" },
  { label: "لا يهم / Doesn't Matter", value: "Doesn't Matter", icon: "🍽️" },
];

export const HIJAB_DATA = [
  { label: "محجبة / Hijabi", value: "Hijabi", icon: "🧕" },
  { label: "نقاب / Niqabi", value: "Niqabi", icon: "🧕" },
  { label: "غير محجبة / Non-Hijabi", value: "Non-Hijabi", icon: "👩" },
  { label: "أحياناً / Sometimes", value: "Sometimes", icon: "🤷‍♀️" },
];

export const RELIGIOUS_COMMITMENT_DATA = [
  { label: "ملتزم جداً / Very Committed", value: "Very Committed", icon: "🕌" },
  { label: "ملتزم / Committed", value: "Committed", icon: "📿" },
  { label: "معتدل / Moderate", value: "Moderate", icon: "⚖️" },
  { label: "غير ملتزم / Not Committed", value: "Not Committed", icon: "😐" },
];

export const GOOD_CHARACTER_DATA = [
  { label: "حسن الخلق / Good Character", value: "Good Character", icon: "😇" },
  { label: "عمل الخير / Charity Work", value: "Charity Work", icon: "💝" },
  { label: "صلة الرحم / Family Ties", value: "Family Ties", icon: "👨‍👩‍👧‍👦" },
  { label: "الصدق / Honesty", value: "Honesty", icon: "🤝" },
  { label: "الأمانة / Trustworthy", value: "Trustworthy", icon: "🔒" },
  { label: "التواضع / Humble", value: "Humble", icon: "🙏" },
];

// Data arrays with icons
export const RELIGION_DATA = [
  { label: "Islam", value: Religion.ISLAM, icon: "🕌" },
  { label: "Christianity", value: Religion.CHRISTIANITY, icon: "✝️" },
  { label: "Judaism", value: Religion.JUDAISM, icon: "✡️" },
  { label: "Other", value: Religion.OTHER, icon: "🌍" },
  { label: "Prefer not to say", value: Religion.PREFER_NOT_TO_SAY, icon: "😶" },
];

export const MARITAL_STATUS_DATA = [
  { label: "Single", value: MaritalStatus.SINGLE, icon: "💍" },
  { label: "Divorced", value: MaritalStatus.DIVORCED, icon: "📝" },
  { label: "Widowed", value: MaritalStatus.WIDOWED, icon: "🕊️" },
  { label: "Married", value: MaritalStatus.MARRIED, icon: "👫" },
  { label: "Annulled", value: MaritalStatus.ANNULLED, icon: "📋" },
];

export const MARRIAGE_TYPE_DATA = [
  { label: "First Marriage", value: MarriageType.FIRST_MARRIAGE, icon: "💒" },
  { label: "Second Wife (Polygamy)", value: MarriageType.SECOND_WIFE, icon: "👨‍👩‍👧" },
  { label: "Open to Both", value: MarriageType.OPEN_TO_BOTH, icon: "🤝" },
];

export const HAS_CHILDREN_DATA = [
  { label: "No Children", value: HasChildren.NO, icon: "👤" },
  { label: "Yes, living with me", value: HasChildren.YES_LIVING_WITH, icon: "👨‍👧‍👦" },
  { label: "Yes, not living with me", value: HasChildren.YES_NOT_LIVING, icon: "👶" },
  { label: "Prefer not to say", value: HasChildren.PREFER_NOT_SAY, icon: "😶" },
];

export const EMPLOYMENT_DATA = [
  { label: "Employed", value: EmploymentStatus.EMPLOYED, icon: "💼" },
  { label: "Self Employed", value: EmploymentStatus.SELF_EMPLOYED, icon: "🏠" },
  { label: "Business Owner", value: EmploymentStatus.BUSINESS_OWNER, icon: "🏢" },
  { label: "Retired", value: EmploymentStatus.RETIRED, icon: "🌴" },
  { label: "Student", value: EmploymentStatus.STUDENT, icon: "🎓" },
  { label: "Not Working", value: EmploymentStatus.NOT_WORKING, icon: "🏡" },
  { label: "Prefer not to say", value: EmploymentStatus.PREFER_NOT_SAY, icon: "😶" },
];

export const EDUCATION_DATA = [
  { label: "High School", value: Education.HIGH_SCHOOL, icon: "🏫" },
  { label: "Bachelor's Degree", value: Education.BACHELORS, icon: "🎓" },
  { label: "Master's Degree", value: Education.MASTERS, icon: "📚" },
  { label: "Doctorate/PhD", value: Education.DOCTORATE, icon: "🎖️" },
  { label: "Other", value: Education.OTHER, icon: "📖" },
];

export const PERSONALITY_DATA = [
  { label: "Introvert", value: Personality.INTROVERT, icon: "🤫" },
  { label: "Extrovert", value: Personality.EXTROVERT, icon: "🎉" },
  { label: "Ambivert", value: Personality.AMBIVERT, icon: "⚖️" },
];

export const HEIGHT_OPTIONS = Array.from({ length: 121 }, (_, i) => {
  const cm = 100 + i;
  const feet = Math.floor(cm / 30.48);
  const inches = Math.round((cm / 30.48 - feet) * 12);
  return { label: `${cm} cm (${feet}'${inches}")`, value: cm };
});

export const WEIGHT_OPTIONS = Array.from({ length: 151 }, (_, i) => {
  const kg = 30 + i;
  const lbs = Math.round(kg * 2.205);
  return { label: `${kg} kg (${lbs} lbs)`, value: kg };
});

export const SKIN_TONE_DATA = [
  { label: "Fair / أبيض", value: "Fair", icon: "👱" },
  { label: "Light / فاتح", value: "Light", icon: "🧑" },
  { label: "Medium / متوسط", value: "Medium", icon: "👨" },
  { label: "Olive / زيتوني", value: "Olive", icon: "👨" },
  { label: "Tan / أسمر فاتح", value: "Tan", icon: "👨🏽" },
  { label: "Brown / بني", value: "Brown", icon: "👨🏾" },
  { label: "Dark / أسمر", value: "Dark", icon: "👨🏿" },
  { label: "Prefer not to say", value: "Prefer not to say", icon: "😶" },
];

export const HEALTH_STATUS_DATA = [
  { label: "Healthy / بصحة جيدة", value: "Healthy", icon: "💪" },
  { label: "Minor Issues / مشاكل بسيطة", value: "Minor Issues", icon: "🩹" },
  { label: "Chronic Illness / أمراض مزمنة", value: "Chronic Illness", icon: "🏥" },
  { label: "Disability / إعاقة", value: "Disability", icon: "♿" },
  { label: "Prefer not to say", value: "Prefer not to say", icon: "😶" },
];

export const LANGUAGES_DATA = [
  { label: "Arabic", value: "Arabic", icon: "🇸🇦" },
  { label: "English", value: "English", icon: "🇬🇧" },
  { label: "French", value: "French", icon: "🇫🇷" },
  { label: "Spanish", value: "Spanish", icon: "🇪🇸" },
  { label: "German", value: "German", icon: "🇩🇪" },
  { label: "Turkish", value: "Turkish", icon: "🇹🇷" },
  { label: "Urdu", value: "Urdu", icon: "🇵🇰" },
  { label: "Hindi", value: "Hindi", icon: "🇮🇳" },
  { label: "Indonesian", value: "Indonesian", icon: "🇮🇩" },
  { label: "Malay", value: "Malay", icon: "🇲🇾" },
  { label: "Bengali", value: "Bengali", icon: "🇧🇩" },
  { label: "Persian", value: "Persian", icon: "🇮🇷" },
  { label: "Swahili", value: "Swahili", icon: "🇰🇪" },
  { label: "Portuguese", value: "Portuguese", icon: "🇵🇹" },
  { label: "Italian", value: "Italian", icon: "🇮🇹" },
  { label: "Dutch", value: "Dutch", icon: "🇳🇱" },
  { label: "Russian", value: "Russian", icon: "🇷🇺" },
  { label: "Chinese", value: "Chinese", icon: "🇨🇳" },
  { label: "Japanese", value: "Japanese", icon: "🇯🇵" },
  { label: "Korean", value: "Korean", icon: "🇰🇷" },
];

export const FUTURE_PLANS_DATA = [
  { label: "Want children soon", value: "Want children soon", icon: "👶" },
  { label: "Want children later", value: "Want children later", icon: "🕐" },
  { label: "Don't want children", value: "Don't want children", icon: "🚫" },
  { label: "Open to discussion", value: "Open to discussion", icon: "💬" },
  { label: "Already have enough", value: "Already have enough", icon: "✅" },
];

export const INTERESTS_DATA = [
    // Lifestyle & Leisure
    { label: "Travel", value: "Travel", icon: "✈️" },
    { label: "Cooking", value: "Cooking", icon: "🍳" },
    { label: "Gym", value: "Gym", icon: "🏋️" },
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
    // Sports
    { label: "Football", value: "Football", icon: "⚽" },
    { label: "Basketball", value: "Basketball", icon: "🏀" },
    { label: "Swimming", value: "Swimming", icon: "🏊" },
    { label: "Running", value: "Running", icon: "🏃" },
    { label: "Yoga", value: "Yoga", icon: "🧘" },
    { label: "Tennis", value: "Tennis", icon: "🎾" },
    { label: "Cycling", value: "Cycling", icon: "🚴" },
    // Faith & Culture
    { label: "Quran", value: "Quran", icon: "📖" },
    { label: "Charity", value: "Charity", icon: "💝" },
    { label: "Learning", value: "Learning", icon: "🎓" },
    { label: "Family", value: "Family", icon: "👨‍👩‍👧‍👦" },
    { label: "Languages", value: "Languages", icon: "🗣️" },
    { label: "History", value: "History", icon: "🏛️" },
    // Modern
    { label: "Technology", value: "Technology", icon: "💻" },
    { label: "Startups", value: "Startups", icon: "🚀" },
    { label: "Coffee", value: "Coffee", icon: "☕" },
    { label: "Tea", value: "Tea", icon: "🍵" },
    { label: "Hiking", value: "Hiking", icon: "🥾" },
    { label: "Writing", value: "Writing", icon: "✍️" },
    { label: "Podcasts", value: "Podcasts", icon: "🎙️" },
    { label: "Skincare", value: "Skincare", icon: "✨" },
    { label: "Shopping", value: "Shopping", icon: "🛍️" },
    { label: "DIY", value: "DIY", icon: "🔧" },
    { label: "Gardening", value: "Gardening", icon: "🌷" },
    { label: "Volunteering", value: "Volunteering", icon: "🤝" },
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
  dob: string;
  age: number;
  gender: Gender;
  
  // Location
  country: string; 
  city: string; 
  nationality: string; 
  
  // Faith
  religion: Religion;
  sect: Sect;
  practising_level?: PractisingLevel;
  prayer_frequency?: PrayerFrequency;
  
  // Marital & Family
  marital_status: MaritalStatus;
  marriage_type?: MarriageType;
  has_children?: HasChildren;
  looking_for: string;
  future_plans?: string;
  
  // Appearance
  height?: number;
  weight?: number;
  skin_tone?: string;
  
  // Health
  health_status?: string;
  
  // Work & Education
  employment?: EmploymentStatus;
  job_title?: string;
  education?: Education;
  
  // Personality & Lifestyle
  personality?: Personality;
  languages?: string[];
  interests: string[];
  bio?: string;
  
  // Lifestyle (NEW)
  smoking?: string;
  drinking?: string;
  halal_food?: string;
  hijab?: string;
  religious_commitment?: string;
  good_character?: string[];
  personality_traits?: string[];
  
  // Media
  avatar?: string;
  photos?: string[];
  
  // Subscription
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
