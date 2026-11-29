import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ModalShellComponent } from '../../../../components/modal-shell/modal-shell.component';
import { ADMIN_UI, focusFirstInvalid, inputClass, shouldShowError } from '../../../../components/admin-ui/admin-ui';
import { NAME_ID_FORMATS, SamlServiceProvider, SamlServiceProviderInput } from '../../mock-data';
import { SamlServiceProvidersService } from '../../services/saml-service-providers.service';

const FORM_ID = 'saml-sp-form';

function httpUrl(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? null : { url: true };
  } catch {
    return { url: true };
  }
}

function pemCertificate(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value.trim();
  if (!value) return null;
  return /^-----BEGIN CERTIFICATE-----[\s\S]+-----END CERTIFICATE-----$/.test(value) ? null : { pem: true };
}

@Component({
  selector: 'app-saml-sp-form-modal',
  templateUrl: './saml-sp-form-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, ModalShellComponent],
})
export class SamlSpFormModalComponent {
  private fb = inject(NonNullableFormBuilder);
  private service = inject(SamlServiceProvidersService);
  readonly ui = ADMIN_UI;
  readonly formId = FORM_ID;
  readonly nameIdFormats = NAME_ID_FORMATS;

  isOpen = input.required<boolean>();
  sp = input<SamlServiceProvider | null>(null);

  close = output<void>();
  save = output<SamlServiceProviderInput>();

  isEdit = computed(() => !!this.sp());
  submitted = signal(false);

  private uniqueEntityId: ValidatorFn = (control: AbstractControl<string>) =>
    control.value.trim() && this.service.isEntityIdTaken(control.value, this.sp()?.id) ? { taken: true } : null;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    entityId: ['', [Validators.required, Validators.maxLength(1024), this.uniqueEntityId]],
    acsUrl: ['', [Validators.required, httpUrl]],
    audienceUri: [''],
    nameIdFormat: [''],
    spCertificate: ['', pemCertificate],
    enabled: [true],
  });

  constructor() {
    effect(() => {
      if (!this.isOpen()) return;
      const sp = this.sp();
      this.submitted.set(false);
      this.form.reset({
        name: sp?.name ?? '',
        entityId: sp?.entityId ?? '',
        acsUrl: sp?.acsUrl ?? '',
        audienceUri: sp?.audienceUri ?? '',
        nameIdFormat: sp?.nameIdFormat ?? '',
        spCertificate: sp?.spCertificate ?? '',
        enabled: sp?.enabled ?? true,
      });
    });
  }

  showError(name: keyof typeof this.form.controls): boolean {
    return shouldShowError(this.form.controls[name], this.submitted());
  }

  fieldClass(name: keyof typeof this.form.controls, extra = ''): string {
    return inputClass(this.showError(name), extra);
  }

  entityIdError(): string {
    return this.form.controls.entityId.hasError('taken')
      ? 'This Entity ID is already registered. Each Entity ID can be registered once.'
      : 'Enter the Entity ID from your application.';
  }

  onSubmit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focusFirstInvalid(FORM_ID);
      return;
    }
    const v = this.form.getRawValue();
    this.save.emit({
      name: v.name.trim(),
      entityId: v.entityId.trim(),
      acsUrl: v.acsUrl.trim(),
      audienceUri: v.audienceUri.trim(),
      nameIdFormat: v.nameIdFormat,
      spCertificate: v.spCertificate.trim(),
      enabled: v.enabled,
    });
  }
}
