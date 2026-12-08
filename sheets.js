(() => {
  const centuryButton = document.getElementById('centuries');
  const centurySheet = document.getElementById('century-sheet');
  const centuryOptions = document.getElementById('century-options');
  const applyCenturies = document.getElementById('apply-centuries');
  const updateCenturyLabel = () => {
    centuryButton.textContent = centuryLabel() + ' ⌄';
    centuryButton.setAttribute('aria-label', 'Choose centuries: ' + selectedCenturies.map(value => `${value}–${value+99}`).join(', '));
  };
  updateCenturyLabel();
  centuryButton.addEventListener('click', () => {
    centuryOptions.replaceChildren();
    availableCenturies.forEach(century => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox'; input.value = century; input.checked = selectedCenturies.includes(century);
      label.append(input, document.createTextNode(`${century}–${century+99}`));
      centuryOptions.append(label);
    });
    applyCenturies.disabled = false;
    centurySheet.showModal();
  });
  centuryOptions.addEventListener('change', () => {
    applyCenturies.disabled = !centuryOptions.querySelector('input:checked');
  });
  applyCenturies.addEventListener('click', () => {
    const values = [...centuryOptions.querySelectorAll('input:checked')].map(input => Number(input.value));
    if (setCenturies(values)) { updateCenturyLabel(); centurySheet.close(); }
  });
  const mode = document.getElementById('mode');
  const chooser = document.getElementById('mode-sheet');
  const choices = [...chooser.querySelectorAll('[data-mode]')];
  mode.addEventListener('click', () => {
    choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode.value)));
    chooser.showModal();
  });
  choices.forEach(button => button.addEventListener('click', () => {
    const changed = mode.value !== button.dataset.mode;
    mode.value = button.dataset.mode;
    mode.textContent = button.querySelector('span').firstChild.textContent + ' ⌄';
    chooser.close();
    if (changed) mode.onchange();
  }));
  document.getElementById('explanation').addEventListener('click', () => document.getElementById('feedback-sheet').showModal());
  document.querySelectorAll('.sheet').forEach(sheet => {
    sheet.querySelector('.sheet-close').addEventListener('click', () => sheet.close());
    sheet.addEventListener('click', event => {
      if (event.target !== sheet) return;
      const rect = sheet.getBoundingClientRect();
      if (event.clientY < rect.top || event.clientY > rect.bottom || event.clientX < rect.left || event.clientX > rect.right) sheet.close();
    });
  });
})();
