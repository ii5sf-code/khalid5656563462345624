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
  age: number;
  gender: Gender;
  country: string;
  city: string;
  religion: Religion;
  sect: Sect;
  marital_status: MaritalStatus;
  looking_for: string;
  avatar?: string;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
    user: User;
}
