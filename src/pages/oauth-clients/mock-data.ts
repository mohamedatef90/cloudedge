export interface OAuthClient {
  id: string;
  name: string;
  clientId: string;
  redirectUris: string[];
  scopes: string[];
  enabled: boolean;
  firstParty: boolean;
  crossTenant: boolean;
  createdAt: string;
  lastUsedAt?: string;
}

export interface OAuthClientInput {
  name: string;
  redirectUris: string[];
  scopes: string[];
  enabled: boolean;
  firstParty: boolean;
  crossTenant: boolean;
}

export const SUPPORTED_SCOPES = ['openid', 'profile', 'email'] as const;
export const DEFAULT_SCOPES = [...SUPPORTED_SCOPES];

const ISSUER = 'https://adminserver.worldposta.com';

/** WorldPosta OpenID Provider details shown in the setup guide. */
export const OIDC_ENDPOINTS: { label: string; value: string; note?: string }[] = [
  { label: 'Issuer', value: ISSUER, note: 'Most libraries need only this (or the discovery URL) plus your client ID and secret.' },
  { label: 'Discovery URL', value: `${ISSUER}/.well-known/openid-configuration` },
  { label: 'Authorization endpoint', value: `${ISSUER}/oauth/authorize` },
  { label: 'Token endpoint', value: `${ISSUER}/oauth/token` },
  { label: 'UserInfo endpoint', value: `${ISSUER}/api/v1/userinfo` },
  { label: 'JWKS (signing keys)', value: `${ISSUER}/.well-known/jwks.json` },
  { label: 'Token revocation', value: `${ISSUER}/api/v1/auth/revoke` },
];

export const MOCK_OAUTH_CLIENTS: OAuthClient[] = [
  {
    id: 'oc-1',
    name: 'HR Portal',
    clientId: 'hr-portal-3f9a1c2e',
    redirectUris: ['https://hr.example.com/auth/callback'],
    scopes: ['openid', 'profile', 'email'],
    enabled: true,
    firstParty: true,
    crossTenant: false,
    createdAt: '2026-08-21T10:15:00Z',
    lastUsedAt: '2026-11-28T16:40:00Z',
  },
  {
    id: 'oc-2',
    name: 'Partner Dashboard',
    clientId: 'partner-dashboard-b71d04aa',
    redirectUris: ['https://partners.example.com/oidc/callback', 'http://localhost:3000/callback'],
    scopes: ['openid', 'email'],
    enabled: false,
    firstParty: false,
    crossTenant: true,
    createdAt: '2026-10-11T08:00:00Z',
  },
];
