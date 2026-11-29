/**
 * Shared Tailwind class strings for the identity admin pages (Auth Sources, SCIM, OAuth Clients,
 * SAML Service Providers, Legal Holds). Components expose this as `ui` so templates stay consistent.
 */
export const ADMIN_UI = {
  card: 'rounded-xl p-6 bg-white dark:bg-slate-800 shadow-sm border border-gray-100 dark:border-slate-700',
  pageTitle: 'text-2xl font-bold text-[#293c51] dark:text-gray-200',
  pageSubtitle: 'text-sm text-gray-500 dark:text-gray-400 mt-1',

  primaryButton:
    'inline-flex items-center justify-center gap-2 bg-[#679a41] text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-[#537d34] dark:bg-[#8cc866] dark:text-slate-900 dark:hover:bg-[#7ab856] transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#679a41]',
  secondaryButton:
    'inline-flex items-center justify-center gap-2 border border-[#679a41] text-[#679a41] dark:border-[#8cc866] dark:text-[#8cc866] px-4 py-2 rounded-md text-sm font-semibold hover:bg-[#679a41]/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#679a41]',
  ghostButton:
    'inline-flex items-center justify-center bg-transparent text-[#293c51] dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700 px-4 py-2 rounded-md text-sm font-semibold transition-colors',
  iconButton:
    'w-9 h-9 inline-flex items-center justify-center rounded-md border border-gray-300 dark:border-slate-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#679a41]',
  dangerButton:
    'inline-flex items-center justify-center gap-2 bg-red-600 text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-red-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed',

  search:
    'block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#679a41] focus:border-[#679a41] sm:text-sm',

  label: 'block text-sm font-medium text-[#293c51] dark:text-gray-300 mb-1',
  required: 'text-red-500',
  input:
    'block w-full border border-gray-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#679a41] focus:border-[#679a41] sm:text-sm disabled:bg-gray-100 disabled:text-gray-500 dark:disabled:bg-slate-900 disabled:cursor-not-allowed',
  inputError: '!border-red-500 focus:!ring-red-500',
  hint: 'mt-1 text-xs text-gray-500 dark:text-gray-400',
  error: 'mt-1 text-xs text-red-600 dark:text-red-400',
  warning: 'mt-1 text-xs text-amber-700 dark:text-amber-300',
  checkbox:
    'w-4 h-4 rounded border-gray-300 text-[#679a41] focus:ring-[#679a41] dark:bg-slate-700 dark:border-slate-600',
  checkboxLabel: 'inline-flex items-center gap-2 text-sm text-[#293c51] dark:text-gray-300 cursor-pointer',

  tableWrap: 'overflow-x-auto rounded-lg border border-gray-200 dark:border-slate-700',
  table: 'w-full text-sm text-left rtl:text-right text-gray-600 dark:text-gray-300',
  thead: 'text-xs text-gray-600 uppercase tracking-wide bg-gray-50 dark:bg-slate-700 dark:text-gray-300',
  th: 'px-4 py-3 font-semibold whitespace-nowrap',
  tr: 'bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700 hover:bg-gray-50/60 dark:hover:bg-slate-700/40',
  td: 'px-4 py-3 align-middle',

  menu: 'origin-top-right absolute right-0 mt-1 w-52 rounded-md shadow-lg py-1 bg-white dark:bg-slate-800 ring-1 ring-black/5 dark:ring-white/10 z-20 text-left',
  menuItem:
    'w-full flex items-center gap-3 px-4 py-2 text-sm text-[#293c51] dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-[#679a41] dark:hover:text-[#8cc866] transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
  menuItemDanger:
    'w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors',
} as const;

export type BadgeTone = 'green' | 'gray' | 'red' | 'amber' | 'blue';

const BADGE_TONES: Record<BadgeTone, string> = {
  green: 'bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300',
  gray: 'bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-gray-300',
  red: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
  amber: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  blue: 'bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300',
};

export function badgeClass(tone: BadgeTone): string {
  return `inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${BADGE_TONES[tone]}`;
}

/** Splits a comma/space/newline separated list into trimmed, de-duplicated values. */
export function splitList(value: string): string[] {
  return [...new Set(value.split(/[\s,]+/).map(v => v.trim()).filter(Boolean))];
}

/** Mock credential generator (hex). Real secrets come from the backend. */
export function mockSecret(bytes = 32): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf, b => b.toString(16).padStart(2, '0')).join('');
}

export function mockId(prefix: string): string {
  return `${prefix}-${mockSecret(4)}`;
}

/** True when a control should show its error: invalid and touched, or after a submit attempt. */
export function shouldShowError(control: { invalid: boolean; touched: boolean }, submitted: boolean): boolean {
  return control.invalid && (control.touched || submitted);
}

/** Input classes with the error border when needed. */
export function inputClass(hasError: boolean, extra = ''): string {
  return [ADMIN_UI.input, hasError ? ADMIN_UI.inputError : '', extra].filter(Boolean).join(' ');
}

/** Focuses the first invalid field inside a form element after the error state renders. */
export function focusFirstInvalid(formId: string): void {
  queueMicrotask(() => document.querySelector<HTMLElement>(`#${formId} [aria-invalid="true"]`)?.focus());
}
