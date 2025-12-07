# Инструкция по загрузке проекта на GitHub

## Шаг 1: Инициализация Git репозитория

Откройте терминал в папке проекта и выполните:

```bash
git init
```

## Шаг 2: Добавление файлов

```bash
git add .
```

## Шаг 3: Создание первого коммита

```bash
git commit -m "Initial commit: File upload server with Express, Multer, and SQLite"
```

## Шаг 4: Добавление удаленного репозитория

```bash
git remote add origin https://github.com/asholxee/upload.git
```

## Шаг 5: Отправка на GitHub

```bash
git branch -M main
git push -u origin main
```

---

## Альтернативный способ (если репозиторий уже существует)

Если репозиторий на GitHub уже создан и содержит файлы:

```bash
git init
git add .
git commit -m "Initial commit: File upload server"
git remote add origin https://github.com/asholxee/upload.git
git pull origin main --allow-unrelated-histories
git push -u origin main
```

---

## Полная последовательность команд (скопируйте и вставьте в терминал)

```bash
git init
git add .
git commit -m "Initial commit: File upload server with Express, Multer, and SQLite"
git remote add origin https://github.com/asholxee/upload.git
git branch -M main
git push -u origin main
```

---

## Если возникнут проблемы

### Проблема: "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/asholxee/upload.git
```

### Проблема: "failed to push some refs"
```bash
git pull origin main --rebase
git push -u origin main
```

### Проблема: Требуется аутентификация
Используйте Personal Access Token вместо пароля:
1. Перейдите на GitHub → Settings → Developer settings → Personal access tokens
2. Создайте новый token с правами `repo`
3. Используйте token вместо пароля при push

---

## Проверка статуса

После выполнения команд проверьте:
```bash
git status
git remote -v
```
