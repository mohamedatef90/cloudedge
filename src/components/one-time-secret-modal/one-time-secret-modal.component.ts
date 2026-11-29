import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ModalShellComponent } from '../modal-shell/modal-shell.component';
import { CopyValueComponent } from '../copy-value/copy-value.component';
import { IconComponent } from '../icon/icon.component';

export interface SecretField {
  label: string;
  value: string;
}

/** Shows credentials that the server returns only once (SCIM token, OAuth client secret). */
@Component({
  selector: 'app-one-time-secret-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalShellComponent, CopyValueComponent, IconComponent],
  template: `
    <app-modal-shell [isOpen]="isOpen()" [title]="title()" (close)="close.emit()">
      <div role="alert" class="flex gap-3 rounded-md border border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200">
        <app-icon name="fas fa-triangle-exclamation" className="mt-0.5" />
        <p>{{ warning() }}</p>
      </div>
      @for (field of fields(); track field.label) {
        <div>
          <p class="block text-sm font-medium text-[#293c51] dark:text-gray-300 mb-1">{{ field.label }}</p>
          <app-copy-value [value]="field.value" [label]="field.label" [block]="true" />
        </div>
      }
      <div modal-footer>
        <button
          type="button"
          (click)="close.emit()"
          class="bg-[#679a41] text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-[#537d34] dark:bg-[#8cc866] dark:text-slate-900 dark:hover:bg-[#7ab856] transition-colors shadow-sm">
          Done, I saved it
        </button>
      </div>
    </app-modal-shell>
  `,
})
export class OneTimeSecretModalComponent {
  isOpen = input.required<boolean>();
  title = input.required<string>();
  fields = input.required<SecretField[]>();
  warning = input<string>('Copy this now. It is shown only once and cannot be shown again.');

  close = output<void>();
}
