import { AccessControlEntry, AllowedAppsMap } from '../types';

export const ROOT_ADMIN_CONFIGS: readonly {
  email: string;
  displayName: string;
}[] = [
  { email: 'pirquinfabien@gmail.com', displayName: 'Fabien Pirquin (Principal)' },
  { email: 'fabien.pirquin@inasep.be', displayName: 'Fabien Pirquin (Pro)' },
] as const;

export const ROOT_ADMIN_EMAILS: readonly string[] = ROOT_ADMIN_CONFIGS.map(
  (c) => c.email
);

export const DEFAULT_ALL_APPS: AllowedAppsMap = {
  jtd: true,
  inasep: true,
  sitesnap: true,
};

export function normalizeAccessEmail(email?: string | null): string {
  return (email ?? '').trim().toLowerCase();
}

export function isValidAccessEmail(email: string): boolean {
  const normalized = normalizeAccessEmail(email);
  return (
    normalized.length >= 3 &&
    normalized.length <= 254 &&
    /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(normalized)
  );
}

export function isRootAdminEmail(email?: string | null): boolean {
  const normalized = normalizeAccessEmail(email);
  return ROOT_ADMIN_EMAILS.includes(normalized);
}

export function isAccessEntryAuthorized(
  entry: AccessControlEntry | null,
  email?: string | null
): boolean {
  if (isRootAdminEmail(email)) return true;
  return Boolean(
    entry &&
      entry.enabled &&
      (entry.role === 'admin' || entry.role === 'controller')
  );
}

export function isAccessEntryAdmin(
  entry: AccessControlEntry | null,
  email?: string | null
): boolean {
  if (isRootAdminEmail(email)) return true;
  return Boolean(entry && entry.enabled && entry.role === 'admin');
}

export function computeAllowedApps(
  entry: AccessControlEntry | null,
  email?: string | null
): AllowedAppsMap {
  if (isRootAdminEmail(email)) {
    return { ...DEFAULT_ALL_APPS };
  }
  if (!entry || !entry.enabled) {
    return { jtd: false, inasep: false, sitesnap: false };
  }
  return {
    jtd: Boolean(entry.allowJtd),
    inasep: Boolean(entry.allowInasep),
    sitesnap: Boolean(entry.allowSitesnap),
  };
}
