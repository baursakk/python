# 🚀 Быстрый старт

## Запуск

### Backend (Терминал 1)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm
python main.py
```

### Frontend (Терминал 2)

```bash
cd frontend
npm install
npm run dev
```

Откроется:
- Backend API: http://localhost:8000
- Frontend: http://localhost:3000

## Первый запуск

1. **Обработка данных** (создание AI резюме и графа):

```bash
curl -X POST "http://localhost:8000/api/process?limit=50"
```

⏳ Первый запуск займёт ~5-10 минут (загрузка BART модели)

2. **Открыть интерфейс**: http://localhost:3000

3. **Использовать поиск**:
   - "human cells microgravity"
   - "plants ISS experiment"
   - "radiation biological effects"

## API Примеры

### Поиск публикаций
```bash
curl "http://localhost:8000/api/search?q=microgravity&limit=10"
```

### Получить публикацию
```bash
curl "http://localhost:8000/api/publication/2007MicST..19...75W"
```

### Граф знаний
```bash
curl "http://localhost:8000/api/graph/2007MicST..19...75W"
```

## Проверка работы

```bash
# API работает?
curl http://localhost:8000/

# Frontend работает?
curl http://localhost:3000/
```

## Остановка

Нажмите `Ctrl+C` в терминале

---

**Проблемы?** Проверьте:
- Python 3.8+
- Node.js 16+
- API ключ в `backend/.env`
