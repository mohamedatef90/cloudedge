import { Injectable, computed, signal } from '@angular/core';
import { DEFAULT_SCOPES, MOCK_OAUTH_CLIENTS, OAuthClient, OAuthClientInput } from '../mock-data';
import { mockId, mockSecret } from '../../../components/admin-ui/admin-ui';

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'app';
}

/** Mock store for OAuth / OIDC clients. Mirrors /api/v1/admin/oauth-clients. */
@Injectable({ providedIn: 'root' })
export class OAuthClientsService {
  private _clients = signal<OAuthClient[]>(MOCK_OAUTH_CLIENTS);
  clients = computed(() => [...this._clients()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));

  /** Returns the client and its secret. The secret is only available here, once. */
  create(input: OAuthClientInput): { client: OAuthClient; secret: string } {
    const client: OAuthClient = {
      ...input,
      scopes: input.scopes.length ? input.scopes : DEFAULT_SCOPES,
      enabled: true,
      id: mockId('oc'),
      clientId: `${slugify(input.name)}-${mockSecret(4)}`,
      createdAt: new Date().toISOString(),
    };
    this._clients.update(list => [client, ...list]);
    return { client, secret: mockSecret(32) };
  }

  update(id: string, input: OAuthClientInput): void {
    this._clients.update(list =>
      list.map(c => (c.id === id ? { ...c, ...input, scopes: input.scopes.length ? input.scopes : DEFAULT_SCOPES } : c))
    );
  }

  setEnabled(id: string, enabled: boolean): void {
    this._clients.update(list => list.map(c => (c.id === id ? { ...c, enabled } : c)));
  }

  /** The old secret stops working immediately. */
  rotateSecret(_id: string): string {
    return mockSecret(32);
  }

  delete(id: string): void {
    this._clients.update(list => list.filter(c => c.id !== id));
  }
}
