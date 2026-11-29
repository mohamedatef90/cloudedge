import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { IconComponent } from '../../components/icon/icon.component';
import { ADMIN_UI } from '../../components/admin-ui/admin-ui';
import { ScimTokensPanelComponent } from './components/scim-tokens-panel/scim-tokens-panel.component';
import { AppProvisioningPanelComponent } from './components/app-provisioning-panel/app-provisioning-panel.component';

type ScimTab = 'receive' | 'send';

const TABS: { id: ScimTab; label: string; hint: string; icon: string }[] = [
  { id: 'receive', label: 'Receive users', hint: 'from Okta, Microsoft Entra, …', icon: 'fas fa-right-to-bracket' },
  { id: 'send', label: 'Send users to apps', hint: 'Datadog, GitLab, Vultr, …', icon: 'fas fa-share-from-square' },
];

@Component({
  selector: 'app-scim',
  templateUrl: './scim.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, ScimTokensPanelComponent, AppProvisioningPanelComponent],
})
export class ScimComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  readonly ui = ADMIN_UI;
  readonly tabs = TABS;

  /** The tab lives in the URL (?tab=send) so it survives reloads and can be linked to. */
  activeTab = toSignal(this.route.queryParamMap.pipe(map(p => (p.get('tab') === 'send' ? 'send' : 'receive') as ScimTab)), {
    initialValue: 'receive' as ScimTab,
  });

  select(tab: ScimTab): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: { tab: tab === 'send' ? 'send' : null }, queryParamsHandling: 'merge' });
  }

  /** Arrow keys move between tabs, as in the WAI-ARIA tabs pattern. */
  onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const idx = TABS.findIndex(t => t.id === this.activeTab());
    const next = TABS[(idx + (event.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length];
    this.select(next.id);
    queueMicrotask(() => document.getElementById(`scim-tab-${next.id}`)?.focus());
  }
}
