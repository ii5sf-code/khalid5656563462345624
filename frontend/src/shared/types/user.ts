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

export const RELIGION_SECT_MAP: Record<Religion, Sect[]> = {
    [Religion.ISLAM]: [Sect.SUNNI, Sect.SHIA, Sect.IBADI, Sect.OTHER, Sect.PREFER_NOT_TO_SAY],
    [Religion.CHRISTIANITY]: [Sect.CATHOLIC, Sect.ORTHODOX, Sect.PROTESTANT, Sect.OTHER, Sect.PREFER_NOT_TO_SAY],
    [Religion.JUDAISM]: [Sect.ORTHODOX_JUDAISM, Sect.CONSERVATIVE, Sect.REFORM, Sect.OTHER, Sect.PREFER_NOT_TO_SAY],
    [Religion.OTHER]: [Sect.OTHER, Sect.PREFER_NOT_TO_SAY],
    [Religion.PREFER_NOT_TO_SAY]: [Sect.PREFER_NOT_TO_SAY]
};

export interface User {
  id: string;
  name: string;
  email: string;
  religion: Religion;
  sect: Sect;
  avatar?: string;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
    user: User;
}
