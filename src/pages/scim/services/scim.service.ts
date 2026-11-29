import { Injectable, computed, signal } from '@angular/core';
import { mockId, mockSecret } from '../../../components/admin-ui/admin-ui';
import {
  ConnectionState,
  MOCK_DIRECTORY_USERS,
  MOCK_PROVISIONED_APPS,
  MOCK_SCIM_TOKENS,
  ProvisionedApp,
  ProvisionedAppInput,
  ProvisionedAppType,
  ScimToken,
} from '../mock-data';

export interface CredentialCheck {
  ok: boolean;
  error?: string;
}

/** Parses a Google service account JSON key. Returns the e-mail or an error. */
export function parseGoogleKey(json: string): { email?: string; error?: string } {
  try {
    const key = JSON.parse(json);
    if (key?.type !== 'service_account') return { error: 'This is not a service account key ("type" must be "service_account").' };
    if (!key.client_email || !key.private_key) return { error: 'The key is missing client_email or private_key.' };
    return { email: String(key.client_email) };
  } catch {
    return { error: 'Paste the whole JSON key file, from { to }.' };
  }
}

/**
 * Mock store for SCIM: inbound tokens (IdP → WorldPosta) and outbound app provisioning
 * (WorldPosta → other apps). Inbound mirrors /api/v1/me/scim/tokens.
 */
@Injectable({ providedIn: 'root' })
export class ScimService {
  readonly directoryUsers = MOCK_DIRECTORY_USERS;

  // ----- Tokens -----
  private _tokens = signal<ScimToken[]>(MOCK_SCIM_TOKENS);
  tokens = computed(() => [...this._tokens()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));

  /** Returns the bearer token. It is only available here, once. */
  createToken(name: string): string {
    this._tokens.update(list => [{ id: mockId('st'), name, createdAt: new Date().toISOString() }, ...list]);
    // 32 random bytes, like the server; hex here instead of base64url.
    return mockSecret(32);
  }

  revokeToken(id: string): void {
    this._tokens.update(list => list.filter(t => t.id !== id));
  }

  // ----- App provisioning -----
  private _apps = signal<ProvisionedApp[]>(MOCK_PROVISIONED_APPS);
  private _checking = signal<ReadonlySet<string>>(new Set());
  apps = computed(() => [...this._apps()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  checking = this._checking.asReadonly();

  pushedCount(app: ProvisionedApp): number {
    return app.pushScope === 'all' ? this.directoryUsers.length : app.selectedUserIds.length;
  }

  /** Simulates checking a credential before it is saved (modal "Test connection"). */
  checkCredential(type: ProvisionedAppType, scimUrl: string, credential: string): Promise<CredentialCheck> {
    return new Promise(resolve =>
      setTimeout(() => {
        if (type === 'google') {
          const parsed = parseGoogleKey(credential);
          resolve(parsed.error ? { ok: false, error: parsed.error } : { ok: true });
          return;
        }
        if (credential.trim().length < 16) {
          resolve({ ok: false, error: 'The app rejected the token (401 Unauthorized).' });
          return;
        }
        resolve({ ok: true });
      }, 1000)
    );
  }

  create(input: ProvisionedAppInput, connection: ConnectionState): ProvisionedApp {
    const app: ProvisionedApp = {
      id: mockId('pa'),
      type: input.type,
      name: input.name,
      scimUrl: input.type === 'scim' ? input.scimUrl : '',
      serviceAccountEmail: input.type === 'google' ? parseGoogleKey(input.credential).email ?? '' : '',
      hasCredential: true,
      pushScope: input.pushScope,
      selectedUserIds: [],
      onRemove: input.onRemove,
      // New connections start off; turn them on after a successful test.
      enabled: false,
      connection,
      lastCheckAt: connection === 'untested' ? undefined : new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    this._apps.update(list => [app, ...list]);
    return app;
  }

  update(id: string, input: ProvisionedAppInput, connection?: ConnectionState): void {
    this._apps.update(list =>
      list.map(app => {
        if (app.id !== id) return app;
        const credentialChanged = !!input.credential || (app.type === 'scim' && app.scimUrl !== input.scimUrl);
        const nextConnection = connection ?? (credentialChanged ? 'untested' : app.connection);
        return {
          ...app,
          name: input.name,
          scimUrl: app.type === 'scim' ? input.scimUrl : '',
          serviceAccountEmail:
            app.type === 'google' && input.credential ? parseGoogleKey(input.credential).email ?? '' : app.serviceAccountEmail,
          pushScope: input.pushScope,
          onRemove: input.onRemove,
          connection: nextConnection,
          lastCheckAt: connection ? new Date().toISOString() : app.lastCheckAt,
          lastError: nextConnection === 'failed' ? app.lastError : undefined,
          // A connection that no longer passes cannot stay on.
          enabled: nextConnection === 'connected' ? app.enabled : false,
        };
      })
    );
  }

  /** Simulates re-testing a saved connection. */
  testApp(id: string): void {
    const app = this._apps().find(a => a.id === id);
    if (!app || this._checking().has(id)) return;
    this._checking.update(s => new Set(s).add(id));
    setTimeout(() => {
      const ok = app.hasCredential;
      this._apps.update(list =>
        list.map(a =>
          a.id === id
            ? {
                ...a,
                connection: ok ? 'connected' : 'failed',
                lastCheckAt: new Date().toISOString(),
                lastError: ok ? undefined : 'No credential stored.',
                enabled: ok ? a.enabled : false,
              }
            : a
        )
      );
      this._checking.update(s => {
        const next = new Set(s);
        next.delete(id);
        return next;
      });
    }, 1000);
  }

  setEnabled(id: string, enabled: boolean): void {
    this._apps.update(list => list.map(a => (a.id === id && (!enabled || a.connection === 'connected') ? { ...a, enabled } : a)));
  }

  setSelectedUsers(id: string, userIds: string[]): void {
    this._apps.update(list => list.map(a => (a.id === id ? { ...a, selectedUserIds: userIds } : a)));
  }

  deleteApp(id: string): void {
    this._apps.update(list => list.filter(a => a.id !== id));
  }
}
