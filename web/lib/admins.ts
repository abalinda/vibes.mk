const ADMIN_EMAILS = [
  // Update this list to control who can create blog posts.
  "admin@vibes.mk",
  "team@vibes.mk",
  "andrej.petrovski@vibes.mk",
  "balinda.centar@gmail.com",
  "joana.magdeska@gmail.com"

] as const;

export const isAdminEmail = (email: string | null | undefined) => {
  if (!email) return false;
  const normalized = email.toLowerCase();
  return ADMIN_EMAILS.some((admin) => admin.toLowerCase() === normalized);
};

export const adminEmails = ADMIN_EMAILS;

/** Admin without login, only while running `next dev` on this machine. */
export const isLocalDevHost = (host: string | null) =>
  process.env.NODE_ENV === "development" && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host ?? "");

type EmailUser = {
  primaryEmailAddress?: { emailAddress: string; verification?: { status?: string | null } | null } | null;
} | null;

/** The user's primary email, only if Clerk has verified it. */
export const verifiedEmail = (user: EmailUser) => {
  const primary = user?.primaryEmailAddress;
  return primary?.verification?.status === "verified" ? primary.emailAddress : null;
};
