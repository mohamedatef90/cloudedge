import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ModalShellComponent } from '../../../../components/modal-shell/modal-shell.component';
import { IconComponent } from '../../../../components/icon/icon.component';
import { ADMIN_UI, focusFirstInvalid, inputClass, shouldShowError } from '../../../../components/admin-ui/admin-ui';
import {
  APP_TYPE_OPTIONS,
  ConnectionState,
  ProvisionedApp,
  ProvisionedAppInput,
  ProvisionedAppType,
  PushScope,
  PUSH_SCOPE_OPTIONS,
  RemovalAction,
  removalOptions,
} from '../../mock-data';
import { CredentialCheck, ScimService, parseGoogleKey } from '../../services/scim.service';

const FORM_ID = 'provisioned-app-form';

function httpsUrl(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value.trim();
  if (!value) return null;
  try {
    return new URL(value).protocol === 'https:' ? null : { https: true };
  } catch {
    return { https: true };
  }
}

function googleKey(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value.trim();
  if (!value) return null;
  const parsed = parseGoogleKey(value);
  return parsed.error ? { googleKey: parsed.error } : null;
}

export interface ProvisionedAppSave {
  input: ProvisionedAppInput;
  /** Result of a test run in the modal for the current values, if any. */
  connection?: ConnectionState;
}

@Component({
  selector: 'app-provisioned-app-form-modal',
  templateUrl: './provisioned-app-form-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, ModalShellComponent, IconComponent],
})
export class ProvisionedAppFormModalComponent {
  private fb = inject(NonNullableFormBuilder);
  private service = inject(ScimService);
  readonly ui = ADMIN_UI;
  readonly formId = FORM_ID;
  readonly typeOptions = APP_TYPE_OPTIONS;
  readonly pushOptions = PUSH_SCOPE_OPTIONS;

  isOpen = input.required<boolean>();
  app = input<ProvisionedApp | null>(null);

  close = output<void>();
  save = output<ProvisionedAppSave>();

  isEdit = computed(() => !!this.app());
  submitted = signal(false);
  testing = signal(false);
  testResult = signal<CredentialCheck | null>(null);

  form = this.fb.group({
    type: ['scim' as ProvisionedAppType],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    scimUrl: [''],
    credential: [''],
    pushScope: ['all' as PushScope],
    onRemove: ['deactivate' as RemovalAction],
  });

  private typeValue = toSignal(this.form.controls.type.valueChanges, { initialValue: 'scim' as ProvisionedAppType });
  isGoogle = computed(() => this.typeValue() === 'google');
  removalChoices = computed(() => removalOptions(this.typeValue()));

  constructor() {
    effect(() => {
      if (!this.isOpen()) return;
      const app = this.app();
      this.submitted.set(false);
      this.testing.set(false);
      this.testResult.set(null);
      this.form.reset({
        type: app?.type ?? 'scim',
        name: app?.name ?? '',
        scimUrl: app?.scimUrl ?? '',
        credential: '',
        pushScope: app?.pushScope ?? 'all',
        onRemove: app?.onRemove ?? 'deactivate',
      });
      // The type cannot change after creation: the stored credential belongs to one type.
      if (app) this.form.controls.type.disable();
      else this.form.controls.type.enable();
      this.applyValidators();
    });

    // Switching type changes which credential fields apply; earlier test results no longer count.
    this.form.controls.type.valueChanges.subscribe(() => {
      this.form.controls.credential.setValue('');
      this.testResult.set(null);
      this.applyValidators();
    });
    this.form.controls.credential.valueChanges.subscribe(() => this.testResult.set(null));
    this.form.controls.scimUrl.valueChanges.subscribe(() => this.testResult.set(null));
  }

  private applyValidators(): void {
    const google = this.form.controls.type.value === 'google';
    const keepsCredential = !!this.app()?.hasCredential;
    const { scimUrl, credential } = this.form.controls;
    scimUrl.setValidators(google ? [] : [Validators.required, httpsUrl]);
    credential.setValidators([...(keepsCredential ? [] : [Validators.required]), ...(google ? [googleKey] : [])]);
    scimUrl.updateValueAndValidity({ emitEvent: false });
    credential.updateValueAndValidity({ emitEvent: false });
  }

  showError(name: keyof typeof this.form.controls): boolean {
    return shouldShowError(this.form.controls[name], this.submitted());
  }

  fieldClass(name: keyof typeof this.form.controls, extra = ''): string {
    return inputClass(this.showError(name), extra);
  }

  credentialError(): string {
    const c = this.form.controls.credential;
    if (c.hasError('required')) return this.isGoogle() ? 'Paste the service account JSON key.' : 'Paste the token from the app.';
    return c.getError('googleKey') ?? '';
  }

  /** Test needs the connection fields; a stored credential cannot be re-sent from here. */
  async test(): Promise<void> {
    const { scimUrl, credential, type } = this.form.controls;
    scimUrl.markAsTouched();
    credential.markAsTouched();
    if (!credential.value.trim()) {
      if (this.app()?.hasCredential) {
        this.testResult.set({ ok: false, error: 'Paste the credential again to test it here, or save and use Test on the list.' });
      } else {
        credential.setErrors({ ...(credential.errors ?? {}), required: true });
      }
      return;
    }
    if (scimUrl.invalid || credential.invalid) return;
    this.testing.set(true);
    this.testResult.set(null);
    const result = await this.service.checkCredential(type.value, scimUrl.value.trim(), credential.value.trim());
    this.testing.set(false);
    this.testResult.set(result);
  }

  onSubmit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focusFirstInvalid(FORM_ID);
      return;
    }
    const v = this.form.getRawValue();
    const result = this.testResult();
    this.save.emit({
      input: {
        type: v.type,
        name: v.name.trim(),
        scimUrl: v.type === 'scim' ? v.scimUrl.trim() : '',
        credential: v.credential.trim(),
        pushScope: v.pushScope,
        onRemove: v.onRemove,
      },
      connection: result ? (result.ok ? 'connected' : 'failed') : undefined,
    });
  }
}
