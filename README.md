# Alef File Manager

Файловый менеджер — приложение для [Alef runtime](https://github.com/PHPCraftdream/alef-runtime). Страница на React,
TypeScript и Tailwind работает внутри встроенного Servo и ходит к системе через `@alef-runtime/api`:
папки читает модуль `fs`, язык интерфейса (ru, en, he с RTL) хранит `store`, заголовок окна и его состояние ведёт `window`.
Манифест — `alef.ktav` (id `org.alef.filemanager`): чтение и запись на всех дисках (`$DISKS/**`), запуск программ
(`shell.launch`) и чтение буфера обмена; сеть и команды закрыты, а `external.load.images` разрешает `data:` для значков
файлов. Эти права рискованные: runtime спрашивает о них пользователя.

Репозиторий — обычное приложение Alef, устроенное как проект из `npm create alef-runtime`: манифест и `icon.png` лежат
в корне, веб-ресурсы собираются в `dist`, команды `dev`, `build` и `pack` даёт `@alef-runtime/tools`.

## Что умеет

Просмотр папок: история, путь крошками и строкой ввода, боковая панель с известными папками и
дисками, список с сортировкой и виртуальной прокруткой, чтение большой папки порциями, живое обновление, значки
системы, управление клавиатурой и мышью, интерфейс en (по умолчанию), ru, he с RTL. Двойной щелчок открывает файл или
запускает программу. `Ctrl+C`, `Ctrl+X`, `Ctrl+V` копируют и переносят файлы через системный буфер обмена, с прогрессом
и отменой; ничего не перезаписывается, занятое имя получает номер. Удаления и переименования пока нет.

Устройство: `src/logic` — чистая логика без React и runtime (тесты в `tests`), `src/native` — единственный доступ
к runtime, `src/ui` — интерфейс, `src/i18n` — переводы.

## Пакеты runtime

`@alef-runtime/api` и `@alef-runtime/tools` не опубликованы в npm, поэтому обычный `npm install` пока не работает.
Пакеты берутся из клона репозитория runtime (ветка `fm-ready`, пока она не влита в `main`):

```sh
git clone -b fm-ready https://github.com/PHPCraftdream/alef-runtime.git ../alef-runtime
npm run link:runtime
```

Другое расположение клона задаётся переменной `ALEF_RUNTIME_DIR`. Скрипт `scripts/link-runtime.mjs`:

1. ставит зависимости клона (`npm ci`), если в нём нет TypeScript;
2. собирает `dist` пакета `api` (его `exports` указывают на `dist`, не на `src`; `tools` сборки не требует);
3. упаковывает оба пакета в `.runtime/packs` и выполняет `npm install --no-package-lock`, временно подставив эти
   архивы в `package.json`; после установки файл восстанавливается.

Параметры после `--` уходят в `npm install`. После обновления клона запустите скрипт снова. Когда пакеты
опубликуют, достаточно обычного `npm install`.

## Работа

Нужен Node.js >= 22.12.0.

```sh
npm run dev              # сервер Rsbuild на 127.0.0.1:3000
npx alef-runtime dev     # запускает сервер и окно runtime
npm run typecheck
npm run lint
npm test
npx alef-runtime build   # каталог приложения: манифест, иконка, ресурсы
npx alef-runtime pack --key <имя ключа>   # пакет .alef
```

Окно открывает runtime (`alef`, пакет `@alef-runtime/runtime`): `alef run <пакет.alef>` или
`npx alef-runtime bundle <пакет.alef> --platform <платформа>`, когда нужен установщик с runtime внутри.

## Лицензия

MIT OR Apache-2.0, тексты в `LICENSE-MIT` и `LICENSE-APACHE`.
