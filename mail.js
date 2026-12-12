/* Обратный email: адрес лежит в data-mail задом наперёд,
   чтобы его не сгребали простые боты. */
(() => {
  const source = document.querySelector('[data-mail]');
  if (!source) return;

  const addr = Array.from(source.dataset.mail).reverse().join('');
  document.querySelectorAll('[data-mail]').forEach((el) => {
    el.href = 'mailto:' + addr;
    el.setAttribute('aria-label', 'Написать на ' + addr);
  });
})();
