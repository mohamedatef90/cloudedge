import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

/** Monospace value with a copy-to-clipboard button and short "Copied" feedback. */
@Component({
  selector: 'app-copy-value',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <span class="inline-flex items-center gap-2 max-w-full" [class.w-full]="block()">
      <code [class]="codeClass()">{{ value() }}</code>
      <button
        type="button"
        (click)="copy()"
        [attr.aria-label]="copied() ? 'Copied' : 'Copy ' + (label() || 'value')"
        class="flex-shrink-0 inline-flex items-center gap-1 rounded px-1.5 py-1 text-xs font-medium text-[#679a41] dark:text-[#8cc866] hover:bg-[#679a41]/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#679a41]">
        <app-icon [name]="copied() ? 'fas fa-check' : 'far fa-copy'" />
        @if (copied()) { <span>Copied</span> }
      </button>
      <span class="sr-only" aria-live="polite">{{ copied() ? 'Copied to clipboard' : '' }}</span>
    </span>
  `,
})
export class CopyValueComponent {
  value = input.required<string>();
  label = input<string>('');
  /** Renders the value as a full-width boxed field (used for secrets). */
  block = input<boolean>(false);

  codeClass = computed(() =>
    this.block()
      ? 'flex-1 block font-mono text-[13px] break-all text-[#293c51] dark:text-gray-100 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-md px-3 py-2'
      : 'font-mono text-[13px] break-all text-[#c0265a] dark:text-pink-300'
  );

  copied = signal(false);
  private resetTimer?: ReturnType<typeof setTimeout>;

  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.value());
    } catch {
      // Clipboard API can be blocked (non-secure context); fall back to a hidden textarea.
      const area = document.createElement('textarea');
      area.value = this.value();
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    this.copied.set(true);
    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => this.copied.set(false), 2000);
  }
}
