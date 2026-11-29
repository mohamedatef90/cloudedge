// ---------- Receive users (inbound SCIM: IdP → WorldPosta) ----------

export interface ScimToken {
  id: string;
  name: string;
  createdAt: string;
  lastUsedAt?: string;
}

export const SCIM_BASE_URL = 'https://adminserver.worldposta.com/scim/v2';

export const MOCK_SCIM_TOKENS: ScimToken[] = [
  { id: 'st-1', name: 'Okta production', createdAt: '2026-09-02T09:00:00Z', lastUsedAt: '2026-11-29T06:45:00Z' },
  { id: 'st-2', name: 'Entra ID pilot', createdAt: '2026-11-20T11:10:00Z' },
];

// ---------- Send users to apps (outbound SCIM: WorldPosta → app) ----------

export type ProvisionedAppType = 'scim' | 'google';
export type PushScope = 'all' | 'selected';
export type RemovalAction = 'deactivate' | 'delete';
export type ConnectionState = 'untested' | 'connected' | 'failed';

export interface ProvisionedApp {
  id: string;
  type: ProvisionedAppType;
  name: string;
  /** SCIM apps only. */
  scimUrl: string;
  /** Google only: service account e-mail parsed from the key, shown for reference. */
  serviceAccountEmail: string;
  hasCredential: boolean;
  pushScope: PushScope;
  selectedUserIds: string[];
  onRemove: RemovalAction;
  enabled: boolean;
  connection: ConnectionState;
  lastCheckAt?: string;
  lastError?: string;
  createdAt: string;
}

export interface ProvisionedAppInput {
  type: ProvisionedAppType;
  name: string;
  scimUrl: string;
  /** SCIM token or Google service account JSON key. Empty on edit keeps the stored one. */
  credential: string;
  pushScope: PushScope;
  onRemove: RemovalAction;
}

export const APP_TYPE_OPTIONS: { value: ProvisionedAppType; label: string }[] = [
  { value: 'scim', label: 'SCIM app (Vultr, Datadog, GitLab…)' },
  { value: 'google', label: 'Google (Cloud Identity / Workspace)' },
];

export const PUSH_SCOPE_OPTIONS: { value: PushScope; label: string }[] = [
  { value: 'all', label: 'All users of the company' },
  { value: 'selected', label: 'Only users I select' },
];

export function removalOptions(type: ProvisionedAppType): { value: RemovalAction; label: string }[] {
  return type === 'google'
    ? [
        { value: 'deactivate', label: 'Suspend in Google (recommended)' },
        { value: 'delete', label: 'Delete in Google' },
      ]
    : [
        { value: 'deactivate', label: 'Deactivate in the app (recommended)' },
        { value: 'delete', label: 'Delete in the app' },
      ];
}

export interface DirectoryUser {
  id: string;
  name: string;
  email: string;
}

/** Mock company users that can be pushed to apps. */
export const MOCK_DIRECTORY_USERS: DirectoryUser[] = [
  { id: 'u-1', name: 'Sara Hassan', email: 'sara.hassan@example.com' },
  { id: 'u-2', name: 'Omar Khaled', email: 'omar.khaled@example.com' },
  { id: 'u-3', name: 'Mona Adel', email: 'mona.adel@example.com' },
  { id: 'u-4', name: 'Youssef Nabil', email: 'youssef.nabil@example.com' },
  { id: 'u-5', name: 'Laila Farouk', email: 'laila.farouk@example.com' },
  { id: 'u-6', name: 'Karim Mostafa', email: 'karim.mostafa@example.com' },
  { id: 'u-7', name: 'Nour El-Din Samir', email: 'nour.samir@example.com' },
  { id: 'u-8', name: 'Hana Ibrahim', email: 'hana.ibrahim@example.com' },
];

export const MOCK_PROVISIONED_APPS: ProvisionedApp[] = [
  {
    id: 'pa-1',
    type: 'scim',
    name: 'Datadog',
    scimUrl: 'https://app.datadoghq.com/api/scim/v2',
    serviceAccountEmail: '',
    hasCredential: true,
    pushScope: 'all',
    selectedUserIds: [],
    onRemove: 'deactivate',
    enabled: true,
    connection: 'connected',
    lastCheckAt: '2026-11-29T06:30:00Z',
    createdAt: '2026-10-05T10:00:00Z',
  },
  {
    id: 'pa-2',
    type: 'google',
    name: 'Google',
    scimUrl: '',
    serviceAccountEmail: 'worldposta-provisioning@example-project.iam.gserviceaccount.com',
    hasCredential: true,
    pushScope: 'selected',
    selectedUserIds: ['u-1', 'u-2', 'u-3'],
    onRemove: 'deactivate',
    enabled: false,
    connection: 'untested',
    createdAt: '2026-11-25T13:40:00Z',
  },
];

export const WORLDPOSTA_SAML = {
  entityId: 'https://adminserver.worldposta.com/saml',
  ssoUrl: 'https://adminserver.worldposta.com/saml/sso',
  signOutUrl: 'https://adminserver.worldposta.com',
};
