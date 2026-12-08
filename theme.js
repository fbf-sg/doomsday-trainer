// Apply before the stylesheet loads to avoid flashing the wrong theme.
(() => {
  const key = 'doomsday-theme';
  let theme = 'dark';
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch { /* Appearance still works when storage is unavailable. */ }
  function apply(value) {
    document.documentElement.dataset.theme = value;
    document.querySelector('meta[name="theme-color"]').content = value === 'light' ? '#f3f6fc' : '#101827';
  }
  apply(theme);
  document.addEventListener('DOMContentLoaded', () => {
    const choices = document.querySelectorAll('[data-theme-choice]');
    const update = () => choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme)));
    update();
    choices.forEach(button => button.addEventListener('click', () => {
      theme = button.dataset.themeChoice;
      apply(theme);
      update();
      try { localStorage.setItem(key, theme); }
      catch { document.getElementById('storage').textContent = 'Storage unavailable — appearance and progress will last only for this session.'; }
    }));
  });
})();
