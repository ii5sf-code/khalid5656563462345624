export const translations = {
  en: {
    // Tab Bar
    tab_discover: "Discover",
    tab_matches: "Matches",
    tab_voice: "Voice Search", // Changed from Voice
    tab_chat: "Chat",
    tab_menu: "Menu",

    // Common
    save: "Save",
    cancel: "Cancel",
    loading: "Loading...",
    error: "Error",
    success: "Success",

    // Profile
    edit_profile: "Edit Profile",
    settings: "Settings",
    help_support: "Help & Support",
    invite_friends: "Invite Friends",
    logout: "Logout",
    about_me: "About Me",
    faith: "Faith",
    lifestyle: "Lifestyle",

    // Settings
    account: "Account",
    language: "Language",
    safety: "Safety",
    blocked_users: "Blocked Users",
    legal: "Legal",
    terms: "Terms of Use",
    privacy: "Privacy Policy",
    community: "Community Guidelines",
    app_version: "App Version 1.0.0",

    // Voice Match
    voice_title: "Voice Search", // Changed
    voice_subtitle: "Connect instantly with a random person based on your preferences. Audio only, no video.",
    start_voice: "Start Voice Search",
    searching: "Searching for a match...",
    be_respectful: "Be respectful",
    no_recording: "No recording allowed",
    quick_chats: "3 min quick chats",
  },
  ar: {
    // Tab Bar
    tab_discover: "اكتشف",
    tab_matches: "المطابقات",
    tab_voice: "بحث صوتي", // Changed from 'صوتي'
    tab_chat: "دردشة",
    tab_menu: "القائمة",

    // Common
    save: "حفظ",
    cancel: "إلغاء",
    loading: "جار التحميل...",
    error: "خطأ",
    success: "نجاح",

    // Profile
    edit_profile: "تعديل الملف الشخصي",
    settings: "الإعدادات",
    help_support: "المساعدة والدعم",
    invite_friends: "دعوة الأصدقاء",
    logout: "تسجيل الخروج",
    about_me: "عني",
    faith: "الإيمان",
    lifestyle: "نمط الحياة",

    // Settings
    account: "الحساب",
    language: "اللغة",
    safety: "الأمان",
    blocked_users: "المستخدمين المحظورين",
    legal: "قانوني",
    terms: "شروط الاستخدام",
    privacy: "سياسة الخصوصية",
    community: "إرشادات المجتمع",
    app_version: "نسخة التطبيق 1.0.0",

    // Voice Match
    voice_title: "البحث الصوتي",
    voice_subtitle: "تواصل فورياً مع شخص عشوائي بناءً على تفضيلاتك. صوت فقط، بدون فيديو.",
    start_voice: "ابدأ البحث الصوتي",
    searching: "جاري البحث عن تطابق...",
    be_respectful: "كن محترماً",
    no_recording: "يمنع التسجيل",
    quick_chats: "محادثات سريعة 3 دقائق",
  }
};

export type Language = 'en' | 'ar';
export type TranslationKeys = keyof typeof translations.en;
