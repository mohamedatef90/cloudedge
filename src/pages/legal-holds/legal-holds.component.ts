import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../components/icon/icon.component';
import { FilterPanelComponent } from '../../components/filter-panel/filter-panel.component';
import { ConfirmationModalComponent } from '../../components/confirmation-modal/confirmation-modal.component';
import { ADMIN_UI, badgeClass } from '../../components/admin-ui/admin-ui';
import { LegalHoldsService } from './services/legal-holds.service';
import { LEGAL_HOLD_FILTERS, LEGAL_HOLD_SCOPES, LegalHold, LegalHoldFilter, LegalHoldInput } from './mock-data';
import { PlaceHoldModalComponent } from './components/place-hold-modal/place-hold-modal.component';

@Component({
  selector: 'app-legal-holds',
  templateUrl: './legal-holds.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FormsModule, IconComponent, FilterPanelComponent, ConfirmationModalComponent, PlaceHoldModalComponent],
})
export class LegalHoldsComponent {
  private service = inject(LegalHoldsService);
  readonly ui = ADMIN_UI;
  readonly badge = badgeClass;
  readonly filterOptions = LEGAL_HOLD_FILTERS;

  /** Applied filter; the panel edits a draft that is applied on "Apply". */
  statusFilter = signal<LegalHoldFilter>('active');
  draftStatus = signal<LegalHoldFilter>('active');
  isFilterOpen = signal(false);

  isPlaceOpen = signal(false);
  releasing = signal<LegalHold | null>(null);
  refreshing = signal(false);

  holds = computed(() => {
    const status = this.statusFilter();
    const all = this.service.holds();
    return status === 'all' ? all : all.filter(h => h.status === status);
  });
  activeCount = computed(() => this.service.holds().filter(h => h.status === 'active').length);
  filterLabel = computed(() => this.filterOptions.find(f => f.value === this.statusFilter())?.label ?? '');
  isDefaultFilter = computed(() => this.statusFilter() === 'active');

  scopeLabel(scope: LegalHold['scope']): string {
    return LEGAL_HOLD_SCOPES.find(s => s.value === scope)?.label ?? scope;
  }

  openFilters(): void {
    this.draftStatus.set(this.statusFilter());
    this.isFilterOpen.set(true);
  }

  applyFilters(): void {
    this.statusFilter.set(this.draftStatus());
    this.isFilterOpen.set(false);
  }

  clearFilters(): void {
    this.draftStatus.set('active');
    this.statusFilter.set('active');
    this.isFilterOpen.set(false);
  }

  onPlace(input: LegalHoldInput): void {
    this.service.place(input);
    this.isPlaceOpen.set(false);
    // Make sure the new hold is visible.
    if (this.statusFilter() === 'released') this.statusFilter.set('active');
  }

  confirmRelease(): void {
    const h = this.releasing();
    if (h) this.service.release(h.id);
    this.releasing.set(null);
  }

  refresh(): void {
    this.refreshing.set(true);
    setTimeout(() => this.refreshing.set(false), 600);
  }
}
