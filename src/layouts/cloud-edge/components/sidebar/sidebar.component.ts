import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { IconComponent } from '../../../../components/icon/icon.component';
import { AuthService } from '../../../../services/auth.service';

interface SidebarItem {
  name: string;
  icon?: string;
  path?: string;
  children?: SidebarItem[];
}

interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

@Component({
  selector: 'app-cloud-edge-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, RouterLink, RouterLinkActive],
})
export class CloudEdgeSidebarComponent {
  isCollapsed = input.required<boolean>();
  
  private authService = inject(AuthService);
  // FIX: Explicitly type router to fix a type inference issue where it was being inferred as 'unknown'.
  private router: Router = inject(Router);

  expandedItems = signal<{ [key: string]: boolean }>({
    'Scheduled Tasks': false,
    'Backup': false
  });

  toggleExpand(itemName: string) {
    this.expandedItems.update(state => ({...state, [itemName]: !state[itemName]}));
  }
  user = this.authService.user;
  activeSectionTitle = signal<string>('');

  constructor() {
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.updateActiveSection(event.urlAfterRedirects);
    });
    this.updateActiveSection(this.router.url);
  }

  private updateActiveSection(url: string): void {
    const sections = this.sidebarSections();
    let bestMatch = { path: '', section: '' };

    for (const section of sections) {
        for (const item of section.items) {
            // Check for exact match for dashboard
            if (item.path === '/app/cloud-edge' && url === item.path) {
                if (item.path.length > bestMatch.path.length) {
                    bestMatch = { path: item.path, section: section.title };
                }
            } 
            // Check for prefix match for others
            else if (item.path !== '/app/cloud-edge' && url.startsWith(item.path)) {
                if (item.path.length > bestMatch.path.length) {
                    bestMatch = { path: item.path, section: section.title };
                }
            }
        }
    }

    this.activeSectionTitle.set(bestMatch.section);
  }

  sidebarSections = computed<SidebarSection[]>(() => {
    let dashboardIcon = 'fas fa-home';
    const userRole = this.user()?.role;
    if (userRole === 'admin' || userRole === 'reseller') {
        dashboardIcon = 'fas fa-tachometer-alt';
    }

    const allSections: SidebarSection[] = [
      { 
        title: '', 
        items: [
          { name: 'Dashboard', icon: dashboardIcon, path: '/app/cloud-edge' }
        ] 
      },
      { 
        title: 'Administration', 
        items: [
          { name: 'Organizations', icon: 'fas fa-building', path: '/app/cloud-edge/administration/organizations' },
          { name: 'Profiles', icon: 'fas fa-id-badge', path: '/app/cloud-edge/administration/profiles' },
          // Identity & access settings are for tenant admins only (routes use roleGuard(['admin'])).
          ...(userRole === 'admin' ? [
            { name: 'Auth Sources', icon: 'fas fa-server', path: '/app/cloud-edge/administration/auth-sources' },
            { name: 'SCIM', icon: 'fas fa-key', path: '/app/cloud-edge/administration/scim' },
            { name: 'OAuth Clients', icon: 'fas fa-lock', path: '/app/cloud-edge/administration/oauth-clients' },
            { name: 'SAML Service Providers', icon: 'fas fa-id-card', path: '/app/cloud-edge/administration/saml-service-providers' },
            { name: 'Legal Holds', icon: 'fas fa-gavel', path: '/app/cloud-edge/administration/legal-holds' },
          ] : []),
        ] 
      },
      { 
        title: 'Resources', 
        items: [
          { name: 'Virtual Machines', icon: 'fas fa-desktop', path: '/app/cloud-edge/resources/virtual-machines' },
          { name: 'Storage', icon: 'fas fa-database', path: '/app/cloud-edge/resources/storage' },
        ]
      },
      {
        title: 'Network',
        items: [
            { name: 'Gateways', icon: 'fas fa-dungeon', path: '/app/cloud-edge/network/gateways' },
            { name: 'NATs', icon: 'fas fa-network-wired', path: '/app/cloud-edge/network/nats' },
            { name: 'Reserved IP', icon: 'fas fa-location-dot', path: '/app/cloud-edge/network/reserved-ip' },
            { name: 'Routes', icon: 'fas fa-route', path: '/app/cloud-edge/network/routes' },
        ]
      },
      {
        title: 'Inventory',
        items: [
            { name: 'Applications', icon: 'far fa-file-alt', path: '/app/cloud-edge/inventory/applications' },
            { name: 'Groups', icon: 'fas fa-layer-group', path: '/app/cloud-edge/inventory/firewall-groups' },
            { name: 'Services', icon: 'fas fa-gears', path: '/app/cloud-edge/inventory/firewall-services' }
        ]
      },
      { 
        title: 'Security',
        items: [
            { name: 'Security Hub', icon: 'fas fa-shield-alt', path: '/app/cloud-edge/security/hub' },
            { name: 'Distributed Firewall (Legacy)', icon: 'fas fa-project-diagram', path: '/app/cloud-edge/security/distributed-firewall-old' },
            { name: 'Gateway Firewall', icon: 'fas fa-dungeon', path: '/app/cloud-edge/security/gateway-firewall' },
        ]
      },
      {
          title: 'Operations',
          items: [
              { 
                name: 'Scheduled Tasks', 
                icon: 'fas fa-clock', 
                children: [
                  { name: 'Tasks', path: '/app/cloud-edge/operations/scheduled-tasks' },
                  { name: 'Scheduled Groups', path: '/app/cloud-edge/operations/scheduled-groups' }
                ]
              },
              { 
                name: 'Backup', 
                icon: 'fas fa-database', 
                children: [
                  { name: 'Jobs', path: '/app/cloud-edge/operations/backup/jobs' },
                  { name: 'Restore Requests', path: '/app/cloud-edge/operations/backup/restore-requests' }
                ]
              },
              { name: 'Running Tasks', icon: 'fas fa-tasks', path: '/app/cloud-edge/operations/running-tasks' },
          ]
      }
    ];

    if (userRole === 'micro') {
      return allSections.filter(section => 
          section.title === '' || // Keep dashboard
          section.title === 'Inventory' || 
          section.title === 'Security'
      );
    }

    return allSections;
  });
}