import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../components/icon/icon.component';
import { RowActionsMenuComponent } from '../../components/row-actions-menu/row-actions-menu.component';
import { CopyValueComponent } from '../../components/copy-value/copy-value.component';
import { ConfirmationModalComponent } from '../../components/confirmation-modal/confirmation-modal.component';
import { AdvancedDeleteConfirmationModalComponent } from '../../components/advanced-delete-confirmation-modal/advanced-delete-confirmation-modal.component';
import { OneTimeSecretModalComponent, SecretField } from '../../components/one-time-secret-modal/one-time-secret-modal.component';
import { ADMIN_UI, badgeClass } from '../../components/admin-ui/admin-ui';
import { OAuthClientsService } from './services/oauth-clients.service';
import { OAuthClient, OAuthClientInput } from './mock-data';
import { OAuthClientFormModalComponent } from './components/oauth-client-form-modal/oauth-client-form-modal.component';
import { OAuthClientsGuideComponent } from './components/oauth-clients-guide/oauth-clients-guide.component';

@Component({
  selector: 'app-oauth-clients',
  templateUrl: './oauth-clients.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    FormsModule,
    IconComponent,
    RowActionsMenuComponent,
    CopyValueComponent,
    ConfirmationModalComponent,
    AdvancedDeleteConfirmationModalComponent,
    OneTimeSecretModalComponent,
    OAuthClientFormModalComponent,
    OAuthClientsGuideComponent,
  ],
})
export class OAuthClientsComponent {
  private service = inject(OAuthClientsService);
  readonly ui = ADMIN_UI;
  readonly badge = badgeClass;

  searchTerm = signal('');
  clients = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const all = this.service.clients();
    if (!term) return all;
    return all.filter(c => c.name.toLowerCase().includes(term) || c.clientId.toLowerCase().includes(term));
  });
  totalCount = computed(() => this.service.clients().length);

  isFormOpen = signal(false);
  editing = signal<OAuthClient | null>(null);
  rotating = signal<OAuthClient | null>(null);
  deleting = signal<OAuthClient | null>(null);
  secret = signal<{ title: string; fields: SecretField[] } | null>(null);
  refreshing = signal(false);

  openCreate(): void {
    this.editing.set(null);
    this.isFormOpen.set(true);
  }

  openEdit(client: OAuthClient): void {
    this.editing.set(client);
    this.isFormOpen.set(true);
  }

  closeForm(): void {
    this.isFormOpen.set(false);
    this.editing.set(null);
  }

  onSave(input: OAuthClientInput): void {
    const current = this.editing();
    if (current) {
      this.service.update(current.id, input);
      this.closeForm();
      return;
    }
    const { client, secret } = this.service.create(input);
    this.closeForm();
    this.secret.set({
      title: `Client created: ${client.name}`,
      fields: [
        { label: 'Client ID', value: client.clientId },
        { label: 'Client Secret', value: secret },
      ],
    });
  }

  confirmRotate(): void {
    const c = this.rotating();
    this.rotating.set(null);
    if (!c) return;
    const secret = this.service.rotateSecret(c.id);
    this.secret.set({ title: `New secret for ${c.name}`, fields: [{ label: 'Client Secret', value: secret }] });
  }

  toggleEnabled(client: OAuthClient): void {
    this.service.setEnabled(client.id, !client.enabled);
  }

  confirmDelete(): void {
    const c = this.deleting();
    if (c) this.service.delete(c.id);
    this.deleting.set(null);
  }

  refresh(): void {
    this.refreshing.set(true);
    setTimeout(() => this.refreshing.set(false), 600);
  }
}
