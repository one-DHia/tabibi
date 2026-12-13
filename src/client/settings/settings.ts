import { initForceInputs } from '../utils/inputGuards.js';

document.addEventListener('DOMContentLoaded', () => {
  initForceInputs(document);

  const orgSelect = document.getElementById('orgModeSelect') as HTMLSelectElement | null;
  const savedMode = localStorage.getItem('tabibi_org_mode');
  if (orgSelect && savedMode) {
    orgSelect.value = savedMode;
  }

  document.getElementById('settingsForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (orgSelect) {
      localStorage.setItem('tabibi_org_mode', orgSelect.value);
    }
    const banner = document.getElementById('settingsSavedBanner');
    if (banner) {
      banner.hidden = false;
      window.setTimeout(() => {
        banner.hidden = true;
      }, 2600);
    }
  });
});
