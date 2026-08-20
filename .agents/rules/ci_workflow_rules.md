# GitHub Actions & CI Build Rules

1. **Запрет авто-запуска GitHub Actions**: Воркфлоу `.github/workflows/build-apk.yml` всегда должен использовать только ручной запуск (`workflow_dispatch`).
2. **Никогда не добавлять триггер `push`** в `.github/workflows/*.yml`.
3. **Строгое одобрение пользователем**: Никогда не запускать сборку APK в GitHub Actions и не отправлять коммиты с авто-запуском без явного согласия пользователя.
