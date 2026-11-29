import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ModalShellComponent } from '../../../../components/modal-shell/modal-shell.component';
import { IconComponent } from '../../../../components/icon/icon.component';
import { ADMIN_UI } from '../../../../components/admin-ui/admin-ui';
import { DirectoryUser } from '../../mock-data';

/** Picks which company users are pushed to an app whose "Who is pushed" is "Only users I select". */
@Component({
  selector: 'app-select-users-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, ModalShellComponent, IconComponent],
  template: `
    <app-modal-shell [isOpen]="isOpen()" [title]="'Select users for ' + appName()" (close)="close.emit()">
      <div class="relative">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <app-icon name="fas fa-search" className="text-gray-400" />
        </div>
        <input type="search" [ngModel]="search()" (ngModelChange)="search.set($event)" placeholder="Search by name or email"
               aria-label="Search users" [class]="ui.search" />
      </div>

      <div class="flex items-center justify-between text-sm">
        <span class="text-gray-600 dark:text-gray-300" aria-live="polite">{{ selected().size }} of {{ users().length }} selected</span>
        <span class="flex gap-3">
          <button type="button" (click)="selectVisible(true)" class="font-medium text-[#679a41] dark:text-[#8cc866] hover:underline">Select all shown</button>
          <button type="button" (click)="selectVisible(false)" class="font-medium text-gray-600 dark:text-gray-300 hover:underline">Clear shown</button>
        </span>
      </div>

      <fieldset class="max-h-72 overflow-y-auto rounded-md border border-gray-200 dark:border-slate-700 divide-y divide-gray-100 dark:divide-slate-700">
        <legend class="sr-only">Users</legend>
        @for (u of visible(); track u.id) {
          <label class="flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700/50">
            <input type="checkbox" [checked]="selected().has(u.id)" (change)="toggle(u.id)" [class]="ui.checkbox" />
            <span class="min-w-0">
              <span class="block text-sm font-medium text-[#293c51] dark:text-gray-200">{{ u.name }}</span>
              <span class="block text-xs text-gray-500 dark:text-gray-400 truncate">{{ u.email }}</span>
            </span>
          </label>
        } @empty {
          <p class="px-3 py-6 text-center text-sm text-gray-500 dark:text-gray-400">No users match “{{ search() }}”.</p>
        }
      </fieldset>

      <div modal-footer class="flex gap-2">
        <button type="button" (click)="close.emit()" [class]="ui.ghostButton">Cancel</button>
        <button type="button" (click)="save.emit([...selected()])" [class]="ui.primaryButton">Save selection</button>
      </div>
    </app-modal-shell>
  `,
})
export class SelectUsersModalComponent {
  readonly ui = ADMIN_UI;

  isOpen = input.required<boolean>();
  appName = input<string>('');
  users = input.required<DirectoryUser[]>();
  initialSelection = input<string[]>([]);

  close = output<void>();
  save = output<string[]>();

  search = signal('');
  selected = signal<ReadonlySet<string>>(new Set());

  visible = computed(() => {
    const term = this.search().trim().toLowerCase();
    return term ? this.users().filter(u => u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)) : this.users();
  });

  constructor() {
    effect(() => {
      if (!this.isOpen()) return;
      this.search.set('');
      this.selected.set(new Set(this.initialSelection()));
    });
  }

  toggle(id: string): void {
    this.selected.update(s => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  selectVisible(select: boolean): void {
    this.selected.update(s => {
      const next = new Set(s);
      for (const u of this.visible()) {
        if (select) next.add(u.id);
        else next.delete(u.id);
      }
      return next;
    });
  }
}
