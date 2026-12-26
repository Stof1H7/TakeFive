/**
 * TAKE FIVE — minimal layout draft
 * Keep only the selection state for the records (no labels/timer UI yet).
 */
(() => {
  const records = Array.from(document.querySelectorAll('.record[data-minutes]'));
  if (!records.length) return;

  function selectRecord(record) {
    records.forEach((r) => {
      r.classList.toggle('is-selected', r === record);
    });
  }

  records.forEach((record) => {
    record.addEventListener('click', () => selectRecord(record));
  });
})();
