import { initForceInputs } from '../utils/inputGuards.js';

function showSavedToast(): void {
  const banner = document.getElementById('saveBanner');
  if (!banner) return;
  banner.hidden = false;
  window.setTimeout(() => {
    banner.hidden = true;
  }, 2600);
}

document.addEventListener('DOMContentLoaded', () => {
  initForceInputs(document);

  document.getElementById('cabinetProfileForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    showSavedToast();
  });

  document.getElementById('doctorProfileForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    showSavedToast();
  });
});
