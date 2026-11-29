import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ModalShellComponent } from '../../../../components/modal-shell/modal-shell.component';
import { CopyValueComponent } from '../../../../components/copy-value/copy-value.component';
import { ADMIN_UI, focusFirstInvalid, inputClass, shouldShowError, splitList } from '../../../../components/admin-ui/admin-ui';
import { OAuthClient, OAuthClientInput, SUPPORTED_SCOPES } from '../../mock-data';

const FORM_ID = 'oauth-client-form';

/** Each redirect URI must be https://, or http://localhost for development. */
function redirectUrisValidator(control: AbstractControl<string>): ValidationErrors | null {
  const uris = splitList(control.value);
  if (!uris.length) return null;
  const bad = uris.filter(u => {
    try {
      const url = new URL(u);
      return !(url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)));
    } catch {
      return true;
    }
  });
  return bad.length ? { redirectUris: bad } : null;
}

function scopesValidator(control: AbstractControl<string>): ValidationErrors | null {
  const unsupported = splitList(control.value).filter(s => !(SUPPORTED_SCOPES as readonly string[]).includes(s));
  return unsupported.length ? { scopes: unsupported } : null;
}

@Component({
  selector: 'app-oauth-client-form-modal',
  templateUrl: './oauth-client-form-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, ModalShellComponent, CopyValueComponent],
})
export class OAuthClientFormModalComponent {
  private fb = inject(NonNullableFormBuilder);
  readonly ui = ADMIN_UI;
  readonly formId = FORM_ID;
  readonly supportedScopes = SUPPORTED_SCOPES.join(', ');

  isOpen = input.required<boolean>();
  client = input<OAuthClient | null>(null);

  close = output<void>();
  save = output<OAuthClientInput>();

  isEdit = computed(() => !!this.client());
  submitted = signal(false);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    redirectUris: ['', [Validators.required, redirectUrisValidator]],
    scopes: ['', scopesValidator],
    enabled: [true],
    firstParty: [false],
    crossTenant: [false],
  });

  constructor() {
    effect(() => {
      if (!this.isOpen()) return;
      const c = this.client();
      this.submitted.set(false);
      this.form.reset({
        name: c?.name ?? '',
        redirectUris: c?.redirectUris.join(', ') ?? '',
        scopes: c?.scopes.join(', ') ?? '',
        enabled: c?.enabled ?? true,
        firstParty: c?.firstParty ?? false,
        crossTenant: c?.crossTenant ?? false,
      });
    });
  }

  showError(name: keyof typeof this.form.controls): boolean {
    return shouldShowError(this.form.controls[name], this.submitted());
  }

  fieldClass(name: keyof typeof this.form.controls): string {
    return inputClass(this.showError(name));
  }

  redirectError(): string {
    const c = this.form.controls.redirectUris;
    if (c.hasError('required')) return 'Enter at least one redirect URI.';
    const bad: string[] = c.getError('redirectUris') ?? [];
    return `Must start with https:// (http://localhost is allowed for development): ${bad.join(', ')}`;
  }

  scopesError(): string {
    const bad: string[] = this.form.controls.scopes.getError('scopes') ?? [];
    return `Not supported: ${bad.join(', ')}. Use ${this.supportedScopes}.`;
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
      redirectUris: splitList(v.redirectUris),
      scopes: splitList(v.scopes),
      enabled: v.enabled,
      firstParty: v.firstParty,
      crossTenant: v.crossTenant,
    });
  }
}
