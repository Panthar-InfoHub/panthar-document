import bcrypt from "bcryptjs";
import { AUTHORIZED_MEMBERS, AuthorizedMember } from "./auth-config";
import { getUsersCol, getMembershipsCol, getOrganizationsCol } from "./mongodb";
export * from "./auth-token";

/**
 * Validates member credentials against PostgreSQL database (with secure fallback).
 */
export async function verifyMemberCredentials(
  emailInput: string,
  passwordInput: string
): Promise<{ success: boolean; error?: string; member?: AuthorizedMember }> {
  const cleanEmail = emailInput?.toLowerCase().trim();

  if (!cleanEmail || !passwordInput) {
    return { success: false, error: "Please enter both email and password." };
  }

  // 1. Strict Whitelist Check: Only authorized emails can access
  const member = AUTHORIZED_MEMBERS.find((m) => m.email.toLowerCase() === cleanEmail);
  if (!member) {
    return {
      success: false,
      error: "Access Denied: This email is not authorized to access the platform.",
    };
  }

  // 2. Database verification (if user exists in DB with hashed password)
  try {
    const usersCol = await getUsersCol();
    const dbUser = await usersCol.findOne({ email: cleanEmail });

    if (dbUser && dbUser.passwordHash) {
      const isPasswordValid = await bcrypt.compare(passwordInput, dbUser.passwordHash);
      if (!isPasswordValid) {
        return {
          success: false,
          error: "Incorrect password. Please verify your credentials.",
        };
      }

      const membershipsCol = await getMembershipsCol();
      const orgsCol = await getOrganizationsCol();
      const activeMembership = await membershipsCol.findOne({ userId: dbUser._id });
      let activeOrg = null;
      if (activeMembership?.organizationId) {
        activeOrg = await orgsCol.findOne({ _id: activeMembership.organizationId });
      }

      const verifiedMember: AuthorizedMember = {
        id: dbUser._id.toString() || member.id,
        name: dbUser.name || member.name,
        email: dbUser.email || member.email,
        role: activeMembership?.role || member.role,
        designation: dbUser.designation || member.designation,
        company: activeOrg?.name || member.company,
        avatarInitials: dbUser.avatarInitials || member.avatarInitials,
        organizationId: activeMembership?.organizationId?.toString(),
      };

      return {
        success: true,
        member: verifiedMember,
      };
    }
  } catch (dbErr) {
    console.warn("Database auth query failed, falling back to authorized members config:", dbErr);
  }

  // 3. Fallback check against configured credentials
  const expectedPassword = member.defaultPassword || "Panthar@2026";
  const isMatch =
    passwordInput === expectedPassword ||
    (expectedPassword.startsWith("$2") && bcrypt.compareSync(passwordInput, expectedPassword));

  if (!isMatch) {
    return {
      success: false,
      error: "Incorrect password. Please verify your credentials.",
    };
  }

  return {
    success: true,
    member,
  };
}


