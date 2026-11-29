import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ModalShellComponent } from '../../../../components/modal-shell/modal-shell.component';
import { IconComponent } from '../../../../components/icon/icon.component';
import { ADMIN_UI, focusFirstInvalid, inputClass, shouldShowError } from '../../../../components/admin-ui/admin-ui';
import { AuthSource, AuthSourceInput, BIND_FORMAT_OPTIONS, BindUsernameFormat } from '../../mock-data';

const LDAP_URL = /^ldaps?:\/\/[^\s/:]+(:\d{1,5})?\/?$/i;

/** Base DN must be in DC=… form (an e-mail domain is a common mistake). */
function baseDnValidator(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value.trim();
  if (!value) return null;
  if (value.includes('@') || !/(^|,)\s*DC=[^,]+/i.test(value)) return { baseDn: true };
  return null;
}

@Component({
  selector: 'app-auth-source-form-modal',
  templateUrl: './auth-source-form-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, ModalShellComponent, IconComponent],
})
export class AuthSourceFormModalComponent {
  private fb = inject(NonNullableFormBuilder);
  readonly ui = ADMIN_UI;
  readonly bindFormats = BIND_FORMAT_OPTIONS;

  isOpen = input.required<boolean>();
  source = input<AuthSource | null>(null);

  close = output<void>();
  save = output<AuthSourceInput>();

  isEdit = computed(() => !!this.source());
  submitted = signal(false);
  showPassword = signal(false);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    ldapUrl: ['', [Validators.required, Validators.pattern(LDAP_URL)]],
    baseDn: ['', [Validators.required, baseDnValidator]],
    serviceDn: ['', [Validators.required, Validators.maxLength(512)]],
    servicePassword: [''],
    bindUsernameFormat: ['' as BindUsernameFormat | '', Validators.required],
    priority: [0, [Validators.required, Validators.min(0), Validators.max(999)]],
    enabled: [true],
    skipTlsVerify: [false],
    autoCreateUsers: [true],
  });

  private ldapUrlValue = toSignal(this.form.controls.ldapUrl.valueChanges, { initialValue: '' });
  private bindFormatValue = toSignal(this.form.controls.bindUsernameFormat.valueChanges, { initialValue: '' });
  private skipTlsValue = toSignal(this.form.controls.skipTlsVerify.valueChanges, { initialValue: false });

  isPlainLdap = computed(() => this.ldapUrlValue().trim().toLowerCase().startsWith('ldap://'));
  bindFormatHint = computed(() => this.bindFormats.find(f => f.value === this.bindFormatValue())?.hint ?? '');
  skipTls = computed(() => this.skipTlsValue());

  constructor() {
    effect(() => {
      if (!this.isOpen()) return;
      const s = this.source();
      this.submitted.set(false);
      this.showPassword.set(false);
      this.form.reset({
        name: s?.name ?? '',
        ldapUrl: s?.ldapUrl ?? '',
        baseDn: s?.baseDn ?? '',
        serviceDn: s?.serviceDn ?? '',
        servicePassword: '',
        bindUsernameFormat: s?.bindUsernameFormat ?? '',
        priority: s?.priority ?? 0,
        enabled: s?.enabled ?? true,
        skipTlsVerify: s?.skipTlsVerify ?? false,
        autoCreateUsers: s?.autoCreateUsers ?? true,
      });
      // The password is write-only: required on create, optional on edit (blank keeps it).
      const pw = this.form.controls.servicePassword;
      pw.setValidators(s?.hasServicePassword ? [] : [Validators.required]);
      pw.updateValueAndValidity();
    });
  }

  showError(name: keyof typeof this.form.controls): boolean {
    return shouldShowError(this.form.controls[name], this.submitted());
  }

  fieldClass(name: keyof typeof this.form.controls, extra = ''): string {
    return inputClass(this.showError(name), extra);
  }

  ldapUrlError(): string {
    return this.form.controls.ldapUrl.hasError('required')
      ? 'Enter the LDAP URL.'
      : 'Use the form ldaps://host:636 (a domain controller address).';
  }

  baseDnError(): string {
    return this.form.controls.baseDn.hasError('required') ? 'Enter the Base DN.' : 'Use DC=… form, not an e-mail domain.';
  }

  onSubmit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focusFirstInvalid('auth-source-form');
      return;
    }
    const v = this.form.getRawValue();
    this.save.emit({
      ...v,
      name: v.name.trim(),
      ldapUrl: v.ldapUrl.trim(),
      baseDn: v.baseDn.trim(),
      serviceDn: v.serviceDn.trim(),
      bindUsernameFormat: v.bindUsernameFormat as BindUsernameFormat,
      priority: Number(v.priority),
    });
  }
}
