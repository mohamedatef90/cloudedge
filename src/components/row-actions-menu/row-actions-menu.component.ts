import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

const MENU_WIDTH = 208;

/**
 * "⋮" row menu. Project buttons as the items; any click inside the menu closes it.
 * The menu is position:fixed so it is never clipped by a scrolling table wrapper.
 * Closes on outside click, Escape, any scroll and resize.
 */
@Component({
  selector: 'app-row-actions-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  host: {
    class: 'relative inline-block',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'close()',
    '(window:resize)': 'close()',
  },
  template: `
    <button
      #trigger
      type="button"
      (click)="toggle()"
      [attr.aria-label]="'Actions for ' + itemName()"
      aria-haspopup="menu"
      [attr.aria-expanded]="open()"
      class="w-8 h-8 flex items-center justify-center rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#679a41]">
      <app-icon name="fas fa-ellipsis-v" />
    </button>
    @if (open()) {
      <div
        role="menu"
        (click)="close()"
        class="fixed w-52 rounded-md shadow-lg py-1 bg-white dark:bg-slate-800 ring-1 ring-black/5 dark:ring-white/10 z-40 text-left"
        [style.top.px]="position().top"
        [style.left.px]="position().left"
        [style.transform]="position().openUp ? 'translateY(-100%)' : null">
        <ng-content></ng-content>
      </div>
    }
  `,
})
export class RowActionsMenuComponent {
  private host = inject(ElementRef<HTMLElement>);
  private trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  itemName = input<string>('item');
  open = signal(false);
  position = signal({ top: 0, left: 0, openUp: false });

  // Scroll events from any scroll container (capture phase) would leave a fixed menu floating.
  private readonly onAnyScroll = () => this.close();

  constructor() {
    inject(DestroyRef).onDestroy(() => document.removeEventListener('scroll', this.onAnyScroll, true));
  }

  toggle(): void {
    if (this.open()) {
      this.close();
      return;
    }
    const rect = this.trigger().nativeElement.getBoundingClientRect();
    const openUp = window.innerHeight - rect.bottom < 240;
    this.position.set({
      top: openUp ? rect.top - 4 : rect.bottom + 4,
      left: Math.max(8, rect.right - MENU_WIDTH),
      openUp,
    });
    this.open.set(true);
    document.addEventListener('scroll', this.onAnyScroll, true);
  }

  close(): void {
    if (!this.open()) return;
    this.open.set(false);
    document.removeEventListener('scroll', this.onAnyScroll, true);
  }

  onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }
}
