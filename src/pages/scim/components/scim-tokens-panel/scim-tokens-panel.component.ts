import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../../../components/icon/icon.component';
import { ModalShellComponent } from '../../../../components/modal-shell/modal-shell.component';
import { ConfirmationModalComponent } from '../../../../components/confirmation-modal/confirmation-modal.component';
import { OneTimeSecretModalComponent, SecretField } from '../../../../components/one-time-secret-modal/one-time-secret-modal.component';
import { ADMIN_UI, inputClass } from '../../../../components/admin-ui/admin-ui';
import { ScimService } from '../../services/scim.service';
import { SCIM_BASE_URL, ScimToken } from '../../mock-data';
import { ScimReceiveGuideComponent } from '../scim-receive-guide/scim-receive-guide.component';

@Component({
  selector: 'app-scim-tokens-panel',
  templateUrl: './scim-tokens-panel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FormsModule, IconComponent, ModalShellComponent, ConfirmationModalComponent, OneTimeSecretModalComponent, ScimReceiveGuideComponent],
})
export class ScimTokensPanelComponent {
  private service = inject(ScimService);
  readonly ui = ADMIN_UI;
  tokens = this.service.tokens;

  isCreateOpen = signal(false);
  tokenName = signal('');
  nameTouched = signal(false);
  revoking = signal<ScimToken | null>(null);
  created = signal<SecretField[] | null>(null);
  refreshing = signal(false);

  nameError(): boolean {
    return this.nameTouched() && !this.tokenName().trim();
  }

  nameClass(): string {
    return inputClass(this.nameError());
  }

  openCreate(): void {
    this.tokenName.set('');
    this.nameTouched.set(false);
    this.isCreateOpen.set(true);
  }

  create(): void {
    this.nameTouched.set(true);
    const name = this.tokenName().trim();
    if (!name) return;
    const token = this.service.createToken(name);
    this.isCreateOpen.set(false);
    this.created.set([
      { label: 'SCIM token', value: token },
      { label: 'SCIM base URL (Tenant URL)', value: SCIM_BASE_URL },
    ]);
  }

  confirmRevoke(): void {
    const t = this.revoking();
    if (t) this.service.revokeToken(t.id);
    this.revoking.set(null);
  }

  refresh(): void {
    this.refreshing.set(true);
    setTimeout(() => this.refreshing.set(false), 600);
  }
}
