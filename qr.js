/* Кнопка с QR-кодом: открывает модалку, плавно закрывает по фону, крестику и Esc.
   Снег модалку не трогает: он остаётся на своём фоновом слое и продолжает идти,
   просто чуть приглушается затемнением, как и вся страница. */
(() => {
  const dialog = document.getElementById('qr-dialog');
  const opener = document.querySelector('[data-qr-open]');
  if (!dialog || !opener) return;

  const card = dialog.querySelector('.qr-card');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let closing = false;
  let closeTimer = 0;

  const finishClose = () => {
    clearTimeout(closeTimer);
    closeTimer = 0;
    closing = false;
    dialog.classList.remove('is-closing');
    dialog.close();
  };

  const closeDialog = () => {
    if (closing || !dialog.open) return;

    /* без анимации (reduced motion или старый браузер) — закрываем сразу */
    const noAnimation = reduced.matches || !card ||
      getComputedStyle(card).animationName === 'none';

    if (noAnimation) {
      finishClose();
      return;
    }

    closing = true;
    dialog.classList.add('is-closing');
    closeTimer = setTimeout(finishClose, 450);
  };

  opener.addEventListener('click', () => {
    clearTimeout(closeTimer);
    closeTimer = 0;
    closing = false;
    dialog.classList.remove('is-closing');
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
  });

  /* анимация закрытия закончилась — убираем диалог */
  dialog.addEventListener('animationend', (event) => {
    if (!closing) return;
    if (event.animationName === 'qr-out' || event.animationName === 'qr-backdrop-out') {
      finishClose();
    }
  });

  /* Esc не закрывает мгновенно, а запускает нашу анимацию */
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeDialog();
  });

  /* клик по затемнённому фону */
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeDialog();
  });

  dialog.querySelectorAll('[data-qr-close]').forEach((button) => {
    button.addEventListener('click', closeDialog);
  });

  /* страховка, если animationend не пришёл */
  dialog.addEventListener('close', () => {
    closing = false;
    dialog.classList.remove('is-closing');
  });
})();
