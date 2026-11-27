import { SignJWT, jwtVerify } from "jose";
import { AUTH_SECRET, AUTH_COOKIE_NAME, AuthorizedMember } from "./auth-config";

const secretKey = new TextEncoder().encode(AUTH_SECRET);

export interface TokenPayload {
  id: string;
  name: string;
  email: string;
  role: string;
  designation: string;
  company: string;
  avatarInitials: string;
  organizationId?: string;
}

/**
 * Creates a signed JWT for the member session (valid for 7 days)
 */
export async function signAuthToken(member: AuthorizedMember): Promise<string> {
  const payload: TokenPayload = {
    id: member.id,
    name: member.name,
    email: member.email,
    role: member.role,
    designation: member.designation,
    company: member.company,
    avatarInitials: member.avatarInitials,
    organizationId: member.organizationId,
  };

  return await new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);
}

/**
 * Verifies a JWT token and extracts the payload (Edge-compatible for Next.js middleware)
 */
export async function verifyAuthToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return payload as unknown as TokenPayload;
  } catch {
    return null;
  }
}

export { AUTH_COOKIE_NAME };
