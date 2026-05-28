const ROLE_KEY = 'userRole';
const TOKEN_KEY = 'accessToken';

export type UserRole = 'employer' | 'candidate' | 'admin';

export function getAccessToken(): string | null {
  if (typeof localStorage === 'undefined') {
    return null;
  }
  return localStorage.getItem(TOKEN_KEY);
}

export function getUserRole(): UserRole | null {
  if (typeof localStorage === 'undefined') {
    return null;
  }
  const role = localStorage.getItem(ROLE_KEY);
  if (role === 'employer' || role === 'candidate' || role === 'admin') {
    return role;
  }
  return null;
}

export function isEmployer(): boolean {
  const role = getUserRole();
  return role === 'employer' || role === 'admin';
}

export function setAuthSession(accessToken: string, role: UserRole): void {
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(ROLE_KEY, role);
}

export function clearAuthSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
}
