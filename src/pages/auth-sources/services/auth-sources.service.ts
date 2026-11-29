import { Injectable, computed, signal } from '@angular/core';
import { AuthSource, AuthSourceInput, MOCK_AUTH_SOURCES } from '../mock-data';
import { mockId } from '../../../components/admin-ui/admin-ui';

/** Mock store for directory (AD / LDAP) auth sources. Mirrors /api/v1/admin/auth-sources. */
@Injectable({ providedIn: 'root' })
export class AuthSourcesService {
  private _sources = signal<AuthSource[]>(MOCK_AUTH_SOURCES);
  private _testing = signal<ReadonlySet<string>>(new Set());

  /** Lower priority is tried first, the same order the server uses. */
  sources = computed(() =>
    [...this._sources()].sort((a, b) => a.priority - b.priority || a.createdAt.localeCompare(b.createdAt))
  );
  testing = this._testing.asReadonly();

  create(input: AuthSourceInput): AuthSource {
    const { servicePassword, ...rest } = input;
    const source: AuthSource = {
      ...rest,
      id: mockId('as'),
      type: 'ad',
      hasServicePassword: !!servicePassword,
      createdAt: new Date().toISOString(),
    };
    this._sources.update(list => [...list, source]);
    return source;
  }

  update(id: string, input: AuthSourceInput): void {
    const { servicePassword, ...rest } = input;
    this._sources.update(list =>
      list.map(s =>
        s.id === id
          ? {
              ...s,
              ...rest,
              hasServicePassword: s.hasServicePassword || !!servicePassword,
              // Connection details changed, so an earlier test result no longer applies.
              lastTest: s.ldapUrl === rest.ldapUrl && s.serviceDn === rest.serviceDn && !servicePassword ? s.lastTest : undefined,
            }
          : s
      )
    );
  }

  setEnabled(id: string, enabled: boolean): void {
    this._sources.update(list => list.map(s => (s.id === id ? { ...s, enabled } : s)));
  }

  delete(id: string): void {
    this._sources.update(list => list.filter(s => s.id !== id));
  }

  /** Simulates POST /{id}/test: binds with the service account over the network. */
  testConnection(id: string): Promise<void> {
    const source = this._sources().find(s => s.id === id);
    if (!source || this._testing().has(id)) return Promise.resolve();
    this._testing.update(set => new Set(set).add(id));

    return new Promise(resolve => {
      setTimeout(() => {
        const plainLdap = source.ldapUrl.toLowerCase().startsWith('ldap://');
        const lastTest = plainLdap
          ? { ok: false, at: new Date().toISOString(), error: 'Plain LDAP is blocked. Use LDAPS (ldaps://…:636).' }
          : source.hasServicePassword
            ? { ok: true, at: new Date().toISOString() }
            : { ok: false, at: new Date().toISOString(), error: 'No service credentials configured.' };
        this._sources.update(list => list.map(s => (s.id === id ? { ...s, lastTest } : s)));
        this._testing.update(set => {
          const next = new Set(set);
          next.delete(id);
          return next;
        });
        resolve();
      }, 1200);
    });
  }
}
