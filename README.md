# StudyPlanner — планировщик учебных задач

[![CI/CD](https://github.com/seppenotti-glitch/study-planner-ci/actions/workflows/ci.yml/badge.svg)](https://github.com/seppenotti-glitch/study-planner-ci/actions/workflows/ci.yml)

Учебный проект для итоговой работы «CI/CD, пользовательские истории и тестирование».

**Демо:** https://seppenotti-glitch.github.io/study-planner-ci/

## Возможности
- добавление задачи (название, предмет, срок) с валидацией;
- отметка выполнения;
- поиск и фильтрация по предмету и статусу;
- удаление с подтверждением;
- роль «Куратор»: только просмотр и статистика выполнения.

## Стек
HTML, CSS, JavaScript (ES-модули) · localStorage · Node.js test runner · Docker + Nginx · GitHub Actions · GitHub Pages.

## Запуск
```bash
# автотесты и проверки
npm run lint
npm test

# в Docker
docker compose up -d --build   # http://localhost:8080
```

## CI/CD
`.github/workflows/ci.yml`: push/PR в `main` → lint + автотесты → сборка Docker-образа и smoke-тест контейнера → подготовка артефакта → деплой на GitHub Pages (только push в `main`). Любая ошибка останавливает публикацию.
