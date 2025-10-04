from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from pydantic import BaseModel
import json
import os

from ads_client import ADSClient
from summarizer import Summarizer
from knowledge_graph import KnowledgeGraphBuilder

app = FastAPI(title="NASA Bio Explorer API")

# CORS для frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Глобальные объекты
ads_client = ADSClient()
summarizer = None  # Загружается по требованию
kg_builder = KnowledgeGraphBuilder()
publications_cache = []
graph_loaded = False

class Publication(BaseModel):
    bibcode: str
    title: str
    abstract: Optional[str] = None
    summary: Optional[str] = None
    year: Optional[str] = None
    authors: Optional[List[str]] = None

@app.get("/")
def root():
    return {
        "message": "NASA Bio Explorer API",
        "version": "1.0",
        "graph_loaded": graph_loaded,
        "status": "ready"
    }

@app.get("/api/status")
def get_status():
    """Проверка статуса API и графа"""
    return {
        "api": "online",
        "graph_loaded": graph_loaded,
        "graph_nodes": kg_builder.graph.number_of_nodes() if graph_loaded else 0,
        "graph_edges": kg_builder.graph.number_of_edges() if graph_loaded else 0,
        "cached_publications": len(publications_cache)
    }

@app.get("/api/publications")
def get_publications(
    query: str = Query(default="biological experiment microgravity"),
    limit: int = Query(default=20, le=100),
    offset: int = Query(default=0)
):
    """Получить список публикаций с AI резюме"""
    try:
        result = ads_client.search_publications(query=query, rows=limit, start=offset)
        pubs = result['response']['docs']

        # Форматируем ответ
        formatted = []
        for pub in pubs:
            formatted.append({
                'bibcode': pub.get('bibcode', ''),
                'title': pub.get('title', ['Без названия'])[0] if pub.get('title') else 'Без названия',
                'abstract': pub.get('abstract', ''),
                'year': pub.get('year', ''),
                'authors': pub.get('author', [])[:3],  # Первые 3 автора
                'summary': pub.get('summary', 'Загрузите модель для создания резюме')
            })

        return {
            'total': result['response']['numFound'],
            'publications': formatted
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/publication/{bibcode}")
def get_publication(bibcode: str):
    """Получить детальную информацию о публикации"""
    try:
        # Ищем публикацию по bibcode
        result = ads_client.search_publications(query=f"bibcode:{bibcode}", rows=1)

        if result['response']['numFound'] == 0:
            raise HTTPException(status_code=404, detail="Публикация не найдена")

        pub = result['response']['docs'][0]

        return {
            'bibcode': pub.get('bibcode', ''),
            'title': pub.get('title', [''])[0],
            'abstract': pub.get('abstract', ''),
            'year': pub.get('year', ''),
            'authors': pub.get('author', []),
            'keywords': pub.get('keyword', []),
            'summary': pub.get('summary', ''),
            'publication': pub.get('pub', ''),  # Журнал публикации
            'doi': pub.get('doi', []),  # DOI
            'citations': pub.get('citation_count', 0)  # Количество цитирований
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/graph/{bibcode}")
def get_publication_graph(bibcode: str):
    """Получить граф знаний для публикации"""
    global graph_loaded

    if not graph_loaded:
        raise HTTPException(
            status_code=503,
            detail="Граф еще не построен. Запустите /api/process для обработки данных"
        )

    try:
        graph_data = kg_builder.get_graph_for_publication(bibcode)
        related = kg_builder.get_related_publications(bibcode, limit=5)

        return {
            'graph': graph_data,
            'related_publications': related
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/process")
def process_publications(query: str = "biological experiment microgravity", limit: int = 50):
    """
    Обработать публикации: суммаризация + построение графа

    ВНИМАНИЕ: Может занять много времени при первом запуске (загрузка моделей)
    """
    global summarizer, graph_loaded, publications_cache

    try:
        # Загружаем модель суммаризации если нужно
        if summarizer is None:
            summarizer = Summarizer()

        # Получаем публикации
        print(f"Получение {limit} публикаций...")
        pubs = ads_client.search_publications(query=query, rows=limit)['response']['docs']

        # Суммаризация
        print("Создание резюме...")
        pubs = summarizer.summarize_batch(pubs)

        # Построение графа
        print("Построение графа знаний...")
        kg_builder.build_graph(pubs)
        graph_loaded = True

        # Сохраняем
        publications_cache = pubs
        kg_builder.save_graph('../data/knowledge_graph.json')

        with open('../data/publications.json', 'w', encoding='utf-8') as f:
            json.dump(pubs, f, ensure_ascii=False, indent=2)

        return {
            'status': 'success',
            'processed': len(pubs),
            'graph_nodes': kg_builder.graph.number_of_nodes(),
            'graph_edges': kg_builder.graph.number_of_edges()
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/search")
def search_publications(
    q: str = Query(..., description="Поисковый запрос"),
    year_from: Optional[int] = None,
    year_to: Optional[int] = None,
    limit: int = 20
):
    """Поиск публикаций с фильтрами"""
    query = q

    # Добавляем фильтры по году
    if year_from:
        query += f" year:[{year_from} TO *]"
    if year_to:
        query += f" year:[* TO {year_to}]"

    try:
        result = ads_client.search_publications(query=query, rows=limit)
        pubs = result['response']['docs']

        formatted = []
        for pub in pubs:
            formatted.append({
                'bibcode': pub.get('bibcode', ''),
                'title': pub.get('title', [''])[0] if pub.get('title') else '',
                'year': pub.get('year', ''),
                'authors': pub.get('author', [])[:3],
                'abstract': pub.get('abstract', '')[:200] + '...' if pub.get('abstract') else ''
            })

        return {
            'total': result['response']['numFound'],
            'results': formatted
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
