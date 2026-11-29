import { Injectable, computed, inject, signal } from '@angular/core';
import { LegalHold, LegalHoldInput, MOCK_LEGAL_HOLDS } from '../mock-data';
import { mockId } from '../../../components/admin-ui/admin-ui';
import { AuthService } from '../../../services/auth.service';

/** Mock store for legal holds. A hold blocks deletion of the held data until it is released. */
@Injectable({ providedIn: 'root' })
export class LegalHoldsService {
  private auth = inject(AuthService);
  private _holds = signal<LegalHold[]>(MOCK_LEGAL_HOLDS);
  holds = computed(() => [...this._holds()].sort((a, b) => b.placedAt.localeCompare(a.placedAt)));

  private currentUser(): string {
    return this.auth.user()?.displayName ?? 'Admin';
  }

  place(input: LegalHoldInput): void {
    const hold: LegalHold = {
      ...input,
      id: mockId('lh'),
      status: 'active',
      placedAt: new Date().toISOString(),
      placedBy: this.currentUser(),
    };
    this._holds.update(list => [hold, ...list]);
  }

  release(id: string): void {
    this._holds.update(list =>
      list.map(h =>
        h.id === id ? { ...h, status: 'released', releasedAt: new Date().toISOString(), releasedBy: this.currentUser() } : h
      )
    );
  }
}
