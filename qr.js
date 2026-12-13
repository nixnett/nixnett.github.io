/* Кнопка с QR-кодом сайта: открывает модалку, закрывает по фону и крестику. */
(() => {
  const dialog = document.getElementById('qr-dialog');
  const opener = document.querySelector('[data-qr-open]');
  if (!dialog || !opener) return;

  opener.addEventListener('click', () => {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  });

  /* клик по затемнённому фону */
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.querySelectorAll('[data-qr-close]').forEach((button) => {
    button.addEventListener('click', () => dialog.close());
  });
})();
