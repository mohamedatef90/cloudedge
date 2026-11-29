import { ChangeDetectionStrategy, Component, ViewEncapsulation, input, signal } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

let nextGuideId = 0;

/** Collapsible help panel used above admin tables ("… setup guide"). Content is projected. */
@Component({
  selector: 'app-setup-guide',
  templateUrl: './setup-guide.component.html',
  styleUrls: ['./setup-guide.component.css'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
})
export class SetupGuideComponent {
  title = input.required<string>();
  icon = input<string>('fas fa-book-open');
  initiallyOpen = input<boolean>(false);

  readonly panelId = `setup-guide-panel-${nextGuideId++}`;
  private toggled = signal<boolean | null>(null);

  isOpen(): boolean {
    return this.toggled() ?? this.initiallyOpen();
  }

  toggle(): void {
    this.toggled.set(!this.isOpen());
  }
}
