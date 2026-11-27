export interface AuthorizedMember {
  id: string;
  name: string;
  email: string;
  role: string;
  designation: string;
  company: string;
  defaultPassword?: string;
  avatarInitials: string;
  organizationId?: string;
}

export const AUTHORIZED_MEMBERS: AuthorizedMember[] = [
  {
    id: "member-panthar",
    name: process.env.AUTH_PANTHAR_NAME || "Panthar InfoHub Admin",
    email: (process.env.AUTH_PANTHAR_EMAIL || "connect@pantharinfohub.com").toLowerCase().trim(),
    role: "SUPER_ADMIN",
    designation: "Executive Director",
    company: "Panthar InfoHub Pvt. Ltd.",
    defaultPassword: process.env.AUTH_PANTHAR_PASSWORD || "Panthar@2026",
    avatarInitials: "PI",
  },
  {
    id: "member-kavachx",
    name: process.env.AUTH_KAVACHX_NAME || "KavachX Admin",
    email: (process.env.AUTH_KAVACHX_EMAIL || "connect@kavachx.io").toLowerCase().trim(),
    role: "SUPER_ADMIN",
    designation: "Executive Director",
    company: "KavachX Pvt. Ltd.",
    defaultPassword: process.env.AUTH_KAVACHX_PASSWORD || "Panthar@2026",
    avatarInitials: "KX",
  },
];

export const AUTH_COOKIE_NAME = "panthar_auth_session";
export const AUTH_SECRET = process.env.AUTH_SECRET || "panthar_infohub_kavachx_secure_jwt_secret_key_2026_xyz";
