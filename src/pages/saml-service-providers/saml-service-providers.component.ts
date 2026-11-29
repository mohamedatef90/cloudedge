import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../components/icon/icon.component';
import { RowActionsMenuComponent } from '../../components/row-actions-menu/row-actions-menu.component';
import { AdvancedDeleteConfirmationModalComponent } from '../../components/advanced-delete-confirmation-modal/advanced-delete-confirmation-modal.component';
import { ADMIN_UI, badgeClass } from '../../components/admin-ui/admin-ui';
import { SamlServiceProvidersService } from './services/saml-service-providers.service';
import { SamlServiceProvider, SamlServiceProviderInput } from './mock-data';
import { SamlSpFormModalComponent } from './components/saml-sp-form-modal/saml-sp-form-modal.component';
import { SamlGuideComponent } from './components/saml-guide/saml-guide.component';

@Component({
  selector: 'app-saml-service-providers',
  templateUrl: './saml-service-providers.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FormsModule, IconComponent, RowActionsMenuComponent, AdvancedDeleteConfirmationModalComponent, SamlSpFormModalComponent, SamlGuideComponent],
})
export class SamlServiceProvidersComponent {
  private service = inject(SamlServiceProvidersService);
  readonly ui = ADMIN_UI;
  readonly badge = badgeClass;

  searchTerm = signal('');
  sps = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const all = this.service.serviceProviders();
    if (!term) return all;
    return all.filter(sp => sp.name.toLowerCase().includes(term) || sp.entityId.toLowerCase().includes(term));
  });
  totalCount = computed(() => this.service.serviceProviders().length);

  isFormOpen = signal(false);
  editing = signal<SamlServiceProvider | null>(null);
  deleting = signal<SamlServiceProvider | null>(null);
  refreshing = signal(false);

  openCreate(): void {
    this.editing.set(null);
    this.isFormOpen.set(true);
  }

  openEdit(sp: SamlServiceProvider): void {
    this.editing.set(sp);
    this.isFormOpen.set(true);
  }

  closeForm(): void {
    this.isFormOpen.set(false);
    this.editing.set(null);
  }

  onSave(input: SamlServiceProviderInput): void {
    const current = this.editing();
    if (current) this.service.update(current.id, input);
    else this.service.create(input);
    this.closeForm();
  }

  toggleEnabled(sp: SamlServiceProvider): void {
    this.service.setEnabled(sp.id, !sp.enabled);
  }

  confirmDelete(): void {
    const sp = this.deleting();
    if (sp) this.service.delete(sp.id);
    this.deleting.set(null);
  }

  refresh(): void {
    this.refreshing.set(true);
    setTimeout(() => this.refreshing.set(false), 600);
  }
}
