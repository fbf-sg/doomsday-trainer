(() => {
  const names = ['practice', 'learn', 'progress'];
  const tabs = names.map(name => document.getElementById(`tab-${name}`));
  const positions = new Map();
  let active = 'practice';
  function select(name, focus = false) {
    if (name === active) return;
    positions.set(active, window.scrollY);
    active = name;
    if (name === 'learn') {
      document.querySelectorAll('#learn details').forEach(section => { section.open = false; });
    }
    names.forEach((item, index) => {
      const selected = item === name;
      document.getElementById(item).hidden = !selected;
      tabs[index].setAttribute('aria-selected', String(selected));
      tabs[index].tabIndex = selected ? 0 : -1;
      if (selected && focus) tabs[index].focus();
    });
    window.scrollTo({top: positions.get(name) || 0, behavior: 'instant'});
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(names[index]));
    tab.addEventListener('keydown', event => {
      let target;
      if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') target = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = tabs.length - 1;
      if (target !== undefined) { event.preventDefault(); select(names[target], true); }
    });
  });
})();
