export type LegalHoldScope = 'tenant';
export type LegalHoldStatus = 'active' | 'released';
export type LegalHoldFilter = LegalHoldStatus | 'all';

export interface LegalHold {
  id: string;
  scope: LegalHoldScope;
  reason: string;
  reference: string;
  placedAt: string;
  placedBy: string;
  status: LegalHoldStatus;
  releasedAt?: string;
  releasedBy?: string;
}

export interface LegalHoldInput {
  scope: LegalHoldScope;
  reason: string;
  reference: string;
}

export const LEGAL_HOLD_SCOPES: { value: LegalHoldScope; label: string }[] = [
  { value: 'tenant', label: 'All Data (entire tenant)' },
];

export const LEGAL_HOLD_FILTERS: { value: LegalHoldFilter; label: string }[] = [
  { value: 'active', label: 'Active Holds' },
  { value: 'released', label: 'Released Holds' },
  { value: 'all', label: 'All Holds' },
];

export const MOCK_LEGAL_HOLDS: LegalHold[] = [
  {
    id: 'lh-1',
    scope: 'tenant',
    reason: 'Preserve all records for the vendor contract dispute.',
    reference: 'CASE-2026-014',
    placedAt: '2026-11-03T10:30:00Z',
    placedBy: 'Admin',
    status: 'active',
  },
  {
    id: 'lh-2',
    scope: 'tenant',
    reason: 'Internal audit for fiscal year 2025.',
    reference: '',
    placedAt: '2026-05-12T08:00:00Z',
    placedBy: 'Admin',
    status: 'released',
    releasedAt: '2026-08-01T14:20:00Z',
    releasedBy: 'Admin',
  },
];
