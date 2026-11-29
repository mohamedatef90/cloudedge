import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../components/icon/icon.component';
import { RowActionsMenuComponent } from '../../components/row-actions-menu/row-actions-menu.component';
import { AdvancedDeleteConfirmationModalComponent } from '../../components/advanced-delete-confirmation-modal/advanced-delete-confirmation-modal.component';
import { ADMIN_UI, badgeClass } from '../../components/admin-ui/admin-ui';
import { AuthSourcesService } from './services/auth-sources.service';
import { AuthSource, AuthSourceInput } from './mock-data';
import { AuthSourceFormModalComponent } from './components/auth-source-form-modal/auth-source-form-modal.component';
import { AuthSourcesGuideComponent } from './components/auth-sources-guide/auth-sources-guide.component';

@Component({
  selector: 'app-auth-sources',
  templateUrl: './auth-sources.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    FormsModule,
    IconComponent,
    RowActionsMenuComponent,
    AdvancedDeleteConfirmationModalComponent,
    AuthSourceFormModalComponent,
    AuthSourcesGuideComponent,
  ],
})
export class AuthSourcesComponent {
  private service = inject(AuthSourcesService);
  readonly ui = ADMIN_UI;
  readonly badge = badgeClass;

  searchTerm = signal('');
  testing = this.service.testing;

  sources = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const all = this.service.sources();
    if (!term) return all;
    return all.filter(s => s.name.toLowerCase().includes(term) || s.ldapUrl.toLowerCase().includes(term));
  });
  totalCount = computed(() => this.service.sources().length);

  isFormOpen = signal(false);
  editing = signal<AuthSource | null>(null);
  deleting = signal<AuthSource | null>(null);
  refreshing = signal(false);

  openCreate(): void {
    this.editing.set(null);
    this.isFormOpen.set(true);
  }

  openEdit(source: AuthSource): void {
    this.editing.set(source);
    this.isFormOpen.set(true);
  }

  closeForm(): void {
    this.isFormOpen.set(false);
    this.editing.set(null);
  }

  onSave(input: AuthSourceInput): void {
    const current = this.editing();
    if (current) {
      this.service.update(current.id, input);
    } else {
      this.service.create(input);
    }
    this.closeForm();
  }

  test(source: AuthSource): void {
    this.service.testConnection(source.id);
  }

  toggleEnabled(source: AuthSource): void {
    this.service.setEnabled(source.id, !source.enabled);
  }

  confirmDelete(): void {
    const s = this.deleting();
    if (s) this.service.delete(s.id);
    this.deleting.set(null);
  }

  /** Mock refresh: the list is local, so this only shows the loading state briefly. */
  refresh(): void {
    this.refreshing.set(true);
    setTimeout(() => this.refreshing.set(false), 600);
  }
}
