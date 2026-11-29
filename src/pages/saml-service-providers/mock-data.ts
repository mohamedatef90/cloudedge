export interface SamlServiceProvider {
  id: string;
  name: string;
  entityId: string;
  acsUrl: string;
  audienceUri: string;
  nameIdFormat: string;
  spCertificate: string;
  enabled: boolean;
  createdAt: string;
  lastUsedAt?: string;
}

export type SamlServiceProviderInput = Omit<SamlServiceProvider, 'id' | 'createdAt' | 'lastUsedAt'>;

/** Empty value means the server default (emailAddress). */
export const NAME_ID_FORMATS: { value: string; label: string }[] = [
  { value: '', label: 'Default (email address)' },
  { value: 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress', label: 'Email address' },
  { value: 'urn:oasis:names:tc:SAML:2.0:nameid-format:persistent', label: 'Persistent' },
  { value: 'urn:oasis:names:tc:SAML:1.1:nameid-format:unspecified', label: 'Unspecified' },
];

const BASE = 'https://adminserver.worldposta.com';

export const SAML_IDP_DETAILS: { label: string; value: string; note?: string }[] = [
  { label: 'Metadata URL', value: `${BASE}/saml/metadata`, note: 'Most applications can import everything from this address.' },
  { label: 'Entity ID / Issuer', value: `${BASE}/saml` },
  { label: 'Single Sign-On URL', value: `${BASE}/saml/sso`, note: 'HTTP-Redirect and HTTP-POST bindings.' },
];

export const MOCK_SAML_SPS: SamlServiceProvider[] = [
  {
    id: 'sp-1',
    name: 'Salesforce',
    entityId: 'https://example.my.salesforce.com',
    acsUrl: 'https://example.my.salesforce.com?so=00D000000000001',
    audienceUri: '',
    nameIdFormat: '',
    spCertificate: '',
    enabled: true,
    createdAt: '2026-07-30T12:00:00Z',
    lastUsedAt: '2026-11-28T09:12:00Z',
  },
  {
    id: 'sp-2',
    name: 'Zendesk',
    entityId: 'https://example.zendesk.com',
    acsUrl: 'https://example.zendesk.com/access/saml',
    audienceUri: '',
    nameIdFormat: 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress',
    spCertificate: '',
    enabled: false,
    createdAt: '2026-10-19T15:30:00Z',
  },
];
