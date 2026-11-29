import { ChangeDetectionStrategy, Component, effect, inject, input, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalShellComponent } from '../../../../components/modal-shell/modal-shell.component';
import { ADMIN_UI, focusFirstInvalid, inputClass, shouldShowError } from '../../../../components/admin-ui/admin-ui';
import { LEGAL_HOLD_SCOPES, LegalHoldInput, LegalHoldScope } from '../../mock-data';

const FORM_ID = 'place-hold-form';
const REASON_MAX = 500;

@Component({
  selector: 'app-place-hold-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, ModalShellComponent],
  template: `
    <app-modal-shell
      [isOpen]="isOpen()"
      title="Place Legal Hold"
      description="Placing a hold prevents deletion of the selected resource until released."
      (close)="close.emit()">
      <form [id]="formId" [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="space-y-5">
        <div>
          <label for="lh-scope" [class]="ui.label">What do you want to hold?</label>
          <select id="lh-scope" formControlName="scope" [class]="ui.input">
            @for (s of scopes; track s.value) { <option [value]="s.value">{{ s.label }}</option> }
          </select>
        </div>

        <div>
          <label for="lh-reason" [class]="ui.label">Reason <span [class]="ui.required" aria-hidden="true">*</span></label>
          <textarea id="lh-reason" formControlName="reason" rows="3" [attr.maxlength]="reasonMax"
                    placeholder="e.g. Legal investigation case #12345"
                    [class]="fieldClass('reason')" [attr.aria-invalid]="showError('reason')" aria-describedby="lh-reason-msg"></textarea>
          <div id="lh-reason-msg" class="flex justify-between gap-2">
            <p [class]="showError('reason') ? ui.error : ui.hint">
              {{ showError('reason') ? 'Enter why this data is being held.' : 'Shown in the hold list and the audit log.' }}
            </p>
            <p [class]="ui.hint" class="tabular-nums">{{ form.controls.reason.value.length }}/{{ reasonMax }}</p>
          </div>
        </div>

        <div>
          <label for="lh-reference" [class]="ui.label">
            External Reference <span class="font-normal text-xs text-gray-500">(optional — case number, ticket ID)</span>
          </label>
          <input id="lh-reference" type="text" formControlName="reference" maxlength="100" placeholder="e.g. CASE-2026-001" autocomplete="off"
                 [class]="ui.input" />
        </div>
      </form>

      <div modal-footer class="flex gap-2">
        <button type="button" (click)="close.emit()" [class]="ui.ghostButton">Cancel</button>
        <button type="submit" [attr.form]="formId" [class]="ui.primaryButton">Place Hold</button>
      </div>
    </app-modal-shell>
  `,
})
export class PlaceHoldModalComponent {
  private fb = inject(NonNullableFormBuilder);
  readonly ui = ADMIN_UI;
  readonly formId = FORM_ID;
  readonly scopes = LEGAL_HOLD_SCOPES;
  readonly reasonMax = REASON_MAX;

  isOpen = input.required<boolean>();
  close = output<void>();
  place = output<LegalHoldInput>();

  submitted = signal(false);

  form = this.fb.group({
    scope: ['tenant' as LegalHoldScope],
    reason: ['', [Validators.required, Validators.maxLength(REASON_MAX)]],
    reference: ['', Validators.maxLength(100)],
  });

  constructor() {
    effect(() => {
      if (!this.isOpen()) return;
      this.submitted.set(false);
      this.form.reset({ scope: 'tenant', reason: '', reference: '' });
    });
  }

  showError(name: keyof typeof this.form.controls): boolean {
    return shouldShowError(this.form.controls[name], this.submitted());
  }

  fieldClass(name: keyof typeof this.form.controls): string {
    return inputClass(this.showError(name));
  }

  onSubmit(): void {
    this.submitted.set(true);
    // A whitespace-only reason is not a reason.
    if (!this.form.controls.reason.value.trim()) this.form.controls.reason.setErrors({ required: true });
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focusFirstInvalid(FORM_ID);
      return;
    }
    const v = this.form.getRawValue();
    this.place.emit({ scope: v.scope, reason: v.reason.trim(), reference: v.reference.trim() });
  }
}
