/**
 * Strict input enforcement utility:
 * - data-force-input="digits"    : digits 0-9 only
 * - data-force-input="phone"     : optional leading '+' followed by digits 0-9 and spaces
 * - data-force-input="text-only" : letters (Latin, accented French, Arabic), spaces, hyphen, apostrophe — NO digits
 */

export type ForceInputMode = 'digits' | 'phone' | 'text-only';

function sanitizeValue(raw: string, mode: ForceInputMode): string {
  if (mode === 'digits') {
    return raw.replace(/[^0-9]/g, '');
  }
  if (mode === 'phone') {
    const hasLeadingPlus = raw.trimStart().startsWith('+');
    const digitsAndSpaces = raw.replace(/[^0-9\s]/g, '');
    return hasLeadingPlus ? `+${digitsAndSpaces}` : digitsAndSpaces;
  }
  // text-only: Latin + accented + Arabic letters, spaces, hyphen, apostrophe, dot (for "Dr.")
  return raw.replace(/[^a-zA-ZÀ-ÿ\u0600-\u06FF\s'\-.]/g, '');
}

function flashFeedback(el: HTMLInputElement): void {
  el.classList.add('input-guard-rejected');
  window.setTimeout(() => el.classList.remove('input-guard-rejected'), 300);
}

export function attachInputGuard(input: HTMLInputElement, mode: ForceInputMode): void {
  if (mode === 'digits') {
    input.setAttribute('inputmode', 'numeric');
    input.setAttribute('pattern', '[0-9]*');
  } else if (mode === 'phone') {
    input.setAttribute('inputmode', 'tel');
  } else {
    input.setAttribute('inputmode', 'text');
  }

  input.addEventListener('input', () => {
    const cleaned = sanitizeValue(input.value, mode);
    if (cleaned !== input.value) {
      input.value = cleaned;
      flashFeedback(input);
    }
  });

  input.addEventListener('paste', (e: ClipboardEvent) => {
    const pasted = e.clipboardData?.getData('text') ?? '';
    const cleaned = sanitizeValue(pasted, mode);
    if (cleaned !== pasted) {
      e.preventDefault();
      const start = input.selectionStart ?? input.value.length;
      const end = input.selectionEnd ?? input.value.length;
      input.value = input.value.slice(0, start) + cleaned + input.value.slice(end);
      flashFeedback(input);
    }
  });
}

export function initForceInputs(root: Document | HTMLElement = document): void {
  root.querySelectorAll<HTMLInputElement>('input[data-force-input]').forEach((input) => {
    const mode = input.getAttribute('data-force-input') as ForceInputMode | null;
    if (mode === 'digits' || mode === 'phone' || mode === 'text-only') {
      attachInputGuard(input, mode);
    }
  });
}
