import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { IconComponent } from '../../../../components/icon/icon.component';
import { RowActionsMenuComponent } from '../../../../components/row-actions-menu/row-actions-menu.component';
import { AdvancedDeleteConfirmationModalComponent } from '../../../../components/advanced-delete-confirmation-modal/advanced-delete-confirmation-modal.component';
import { ADMIN_UI, BadgeTone, badgeClass } from '../../../../components/admin-ui/admin-ui';
import { ScimService } from '../../services/scim.service';
import { ProvisionedApp } from '../../mock-data';
import { ProvisionedAppFormModalComponent, ProvisionedAppSave } from '../provisioned-app-form-modal/provisioned-app-form-modal.component';
import { SelectUsersModalComponent } from '../select-users-modal/select-users-modal.component';
import { ScimSendGuidesComponent } from '../scim-send-guides/scim-send-guides.component';

@Component({
  selector: 'app-app-provisioning-panel',
  templateUrl: './app-provisioning-panel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    IconComponent,
    RowActionsMenuComponent,
    AdvancedDeleteConfirmationModalComponent,
    ProvisionedAppFormModalComponent,
    SelectUsersModalComponent,
    ScimSendGuidesComponent,
  ],
})
export class AppProvisioningPanelComponent {
  readonly service = inject(ScimService);
  readonly ui = ADMIN_UI;
  readonly badge = badgeClass;

  apps = this.service.apps;
  checking = this.service.checking;

  isFormOpen = signal(false);
  editing = signal<ProvisionedApp | null>(null);
  selectingFor = signal<ProvisionedApp | null>(null);
  deleting = signal<ProvisionedApp | null>(null);
  refreshing = signal(false);

  status(app: ProvisionedApp): { label: string; tone: BadgeTone; icon: string } {
    if (app.connection === 'failed') return { label: 'Error', tone: 'red', icon: 'fas fa-triangle-exclamation' };
    if (app.enabled) return { label: 'On', tone: 'green', icon: 'fas fa-circle' };
    if (app.connection === 'untested') return { label: 'Off · not tested', tone: 'gray', icon: 'far fa-circle' };
    return { label: 'Off', tone: 'gray', icon: 'far fa-circle' };
  }

  openCreate(): void {
    this.editing.set(null);
    this.isFormOpen.set(true);
  }

  openEdit(app: ProvisionedApp): void {
    this.editing.set(app);
    this.isFormOpen.set(true);
  }

  closeForm(): void {
    this.isFormOpen.set(false);
    this.editing.set(null);
  }

  onSave({ input, connection }: ProvisionedAppSave): void {
    const current = this.editing();
    this.closeForm();
    if (current) {
      this.service.update(current.id, input, connection);
      return;
    }
    const app = this.service.create(input, connection ?? 'untested');
    // "Only users I select" needs a selection before anything is pushed.
    if (app.pushScope === 'selected') this.selectingFor.set(app);
  }

  saveSelection(userIds: string[]): void {
    const app = this.selectingFor();
    if (app) this.service.setSelectedUsers(app.id, userIds);
    this.selectingFor.set(null);
  }

  confirmDelete(): void {
    const app = this.deleting();
    if (app) this.service.deleteApp(app.id);
    this.deleting.set(null);
  }

  refresh(): void {
    this.refreshing.set(true);
    setTimeout(() => this.refreshing.set(false), 600);
  }
}
