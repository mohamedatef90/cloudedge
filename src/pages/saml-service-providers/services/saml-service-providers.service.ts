import { Injectable, computed, signal } from '@angular/core';
import { MOCK_SAML_SPS, SamlServiceProvider, SamlServiceProviderInput } from '../mock-data';
import { mockId } from '../../../components/admin-ui/admin-ui';

/** Mock store for SAML service providers. Mirrors /api/v1/admin/saml-sps. */
@Injectable({ providedIn: 'root' })
export class SamlServiceProvidersService {
  private _sps = signal<SamlServiceProvider[]>(MOCK_SAML_SPS);
  serviceProviders = computed(() => [...this._sps()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));

  /** Each Entity ID can be registered once. */
  isEntityIdTaken(entityId: string, exceptId?: string): boolean {
    const needle = entityId.trim();
    return this._sps().some(sp => sp.entityId === needle && sp.id !== exceptId);
  }

  create(input: SamlServiceProviderInput): void {
    const sp: SamlServiceProvider = { ...input, enabled: true, id: mockId('sp'), createdAt: new Date().toISOString() };
    this._sps.update(list => [sp, ...list]);
  }

  update(id: string, input: SamlServiceProviderInput): void {
    this._sps.update(list => list.map(sp => (sp.id === id ? { ...sp, ...input } : sp)));
  }

  setEnabled(id: string, enabled: boolean): void {
    this._sps.update(list => list.map(sp => (sp.id === id ? { ...sp, enabled } : sp)));
  }

  delete(id: string): void {
    this._sps.update(list => list.filter(sp => sp.id !== id));
  }
}
