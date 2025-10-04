import requests
import os
from dotenv import load_dotenv
from typing import List, Dict, Optional

load_dotenv()

class ADSClient:
    """Клиент для работы с NASA ADS API"""

    def __init__(self):
        self.api_key = os.getenv("ADS_API_KEY")
        self.base_url = "https://api.adsabs.harvard.edu/v1"
        self.headers = {"Authorization": f"Bearer {self.api_key}"}

    def search_publications(
        self,
        query: str = "biological experiment microgravity",
        fields: List[str] = None,
        rows: int = 100,
        start: int = 0
    ) -> Dict:
        """
        Поиск публикаций в ADS

        Args:
            query: поисковый запрос
            fields: список полей для возврата
            rows: количество результатов
            start: смещение для пагинации
        """
        if fields is None:
            fields = ["bibcode", "title", "abstract", "year", "author", "keyword", "pub", "doi", "citation_count"]

        params = {
            "q": query,
            "fl": ",".join(fields),
            "rows": rows,
            "start": start
        }

        response = requests.get(
            f"{self.base_url}/search/query",
            headers=self.headers,
            params=params
        )
        response.raise_for_status()
        return response.json()

    def get_all_publications(self, query: str = "biological experiment microgravity") -> List[Dict]:
        """Получить все публикации по запросу (с пагинацией)"""
        publications = []
        start = 0
        rows = 100

        # Первый запрос для определения общего количества
        result = self.search_publications(query=query, rows=rows, start=start)
        total = result['response']['numFound']
        publications.extend(result['response']['docs'])

        # Получаем остальные страницы
        while start + rows < total:
            start += rows
            result = self.search_publications(query=query, rows=rows, start=start)
            publications.extend(result['response']['docs'])
            print(f"Загружено {len(publications)}/{total} публикаций")

        return publications

if __name__ == "__main__":
    # Тест
    client = ADSClient()
    pubs = client.search_publications(rows=3)
    print(f"Найдено: {pubs['response']['numFound']} публикаций")
    print(f"Первая публикация: {pubs['response']['docs'][0]['title'][0]}")
