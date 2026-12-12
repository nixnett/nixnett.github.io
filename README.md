# nixnett

Личная визитка: `nixnett`, 14 y.o., main dev of [NixGram](https://github.com/digitalmadd/NixGram).

Живой сайт: **https://digitalmadd.github.io/**

Статика без сборки: открывается как обычный `index.html`.

## Файлы

- `index.html` — разметка и весь текст
- `style.css` — тема, раскладка, анимации
- `mail.js` — сборка `mailto` из перевёрнутого адреса
- `snow.js` — мягкий снег на canvas
- `frost.js` — процедурный иней по углам, растёт при открытии
- `fonts/` — Find Sans Pro (Light / Regular / Medium / Bold), WOFF2-сабсеты
- `badges/` — бейджи 88×31
- `favicon.svg`

При правках `style.css` / `*.js` поднимай `?v=` в ссылках в `index.html`, иначе Chrome может отдать старую версию из кэша.

## Шрифт

Find Sans Pro © 2025 PawaPawa Type, лицензия SIL Open Font License 1.1.
Тексты лицензии лежат в `fonts/LICENSE.txt` и `fonts/COPYRIGHT.txt`.

## Локальный просмотр

```sh
python3 -m http.server 8123
```

Затем открыть `http://127.0.0.1:8123`.
