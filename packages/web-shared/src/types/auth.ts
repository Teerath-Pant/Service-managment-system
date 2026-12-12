
export const ROLES = ["admin", "partner", "customer"] as const;
export type Role = (typeof ROLES)[number];

interface SignInUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  phone: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SignInResponse {
  redirect: boolean;
  token: string;
  user: SignInUser;
}

function hasProperty<K extends string>(
  obj: object,
  key: K,
): obj is Record<K, unknown> {
  return key in obj;
}

export function isValidSignInResponse(
  value: unknown,
): value is SignInResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  if (!hasProperty(value, "user")) {
    return false;
  }

  const { user } = value;
  if (typeof user !== "object" || user === null) {
    return false;
  }
  if (!hasProperty(user, "role")) {
    return false;
  }

  return (
    typeof user.role === "string" &&
    (ROLES as readonly string[]).includes(user.role)
  );
}