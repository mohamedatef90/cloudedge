import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input, output } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

let nextModalId = 0;

/**
 * Shared modal frame: backdrop, header with close button, scrollable body and a footer slot.
 * Body content goes in the default slot; buttons go in an element marked `modal-footer`.
 */
@Component({
  selector: 'app-modal-shell',
  templateUrl: './modal-shell.component.html',
  styleUrls: ['./modal-shell.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class ModalShellComponent {
  private host = inject(ElementRef<HTMLElement>);

  isOpen = input.required<boolean>();
  title = input.required<string>();
  description = input<string>('');
  size = input<'md' | 'lg'>('md');

  close = output<void>();

  readonly titleId = `modal-shell-title-${nextModalId++}`;

  constructor() {
    // Move focus into the dialog when it opens so keyboard users start inside it.
    effect(() => {
      if (!this.isOpen()) return;
      queueMicrotask(() => {
        const root: HTMLElement = this.host.nativeElement;
        const body = root.querySelector<HTMLElement>('[data-modal-body]');
        const target =
          root.querySelector<HTMLElement>('[autofocus]') ??
          body?.querySelector<HTMLElement>('input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled])') ??
          root.querySelector<HTMLElement>('[modal-footer] button:not([disabled])');
        target?.focus();
      });
    });
  }

  onEscape(): void {
    if (this.isOpen()) this.close.emit();
  }
}
