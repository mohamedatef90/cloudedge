export type BindUsernameFormat = 'upn' | 'samaccountname' | 'dn';

export interface ConnectionTest {
  ok: boolean;
  at: string;
  error?: string;
}

export interface AuthSource {
  id: string;
  name: string;
  type: 'ad';
  ldapUrl: string;
  baseDn: string;
  serviceDn: string;
  hasServicePassword: boolean;
  bindUsernameFormat: BindUsernameFormat;
  priority: number;
  enabled: boolean;
  skipTlsVerify: boolean;
  autoCreateUsers: boolean;
  createdAt: string;
  lastTest?: ConnectionTest;
}

/** Create/edit payload. An empty servicePassword on edit keeps the stored one. */
export interface AuthSourceInput {
  name: string;
  ldapUrl: string;
  baseDn: string;
  serviceDn: string;
  servicePassword: string;
  bindUsernameFormat: BindUsernameFormat;
  priority: number;
  enabled: boolean;
  skipTlsVerify: boolean;
  autoCreateUsers: boolean;
}

export const BIND_FORMAT_OPTIONS: { value: BindUsernameFormat; label: string; hint: string }[] = [
  { value: 'upn', label: 'UPN (user@yourcompany.com)', hint: 'Users sign in with an email equal to their AD userPrincipalName. Most common.' },
  { value: 'samaccountname', label: 'sAMAccountName', hint: 'The part before @ is their Windows logon name.' },
  { value: 'dn', label: 'DN (non-AD LDAP)', hint: 'For non-AD LDAP servers: uid=<email>,<Base DN>.' },
];

export const MOCK_AUTH_SOURCES: AuthSource[] = [
  {
    id: 'as-1',
    name: 'Head Office AD',
    type: 'ad',
    ldapUrl: 'ldaps://dc01.example.com:636',
    baseDn: 'DC=example,DC=com',
    serviceDn: 'svc-worldposta@example.com',
    hasServicePassword: true,
    bindUsernameFormat: 'upn',
    priority: 10,
    enabled: true,
    skipTlsVerify: false,
    autoCreateUsers: true,
    createdAt: '2026-09-14T09:20:00Z',
    lastTest: { ok: true, at: '2026-11-27T08:02:00Z' },
  },
  {
    id: 'as-2',
    name: 'Branch LDAP (staging)',
    type: 'ad',
    ldapUrl: 'ldaps://ldap.branch.example.com:636',
    baseDn: 'OU=Staff,DC=branch,DC=example,DC=com',
    serviceDn: 'CN=svc-worldposta,OU=Service Accounts,DC=branch,DC=example,DC=com',
    hasServicePassword: true,
    bindUsernameFormat: 'dn',
    priority: 20,
    enabled: false,
    skipTlsVerify: true,
    autoCreateUsers: false,
    createdAt: '2026-10-02T13:45:00Z',
  },
];
