import spacy
import networkx as nx
from typing import List, Dict, Set, Tuple
import json

class KnowledgeGraphBuilder:
    """Построение графа знаний из публикаций"""

    def __init__(self):
        """Загрузка модели spaCy для извлечения сущностей"""
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except OSError:
            print("Модель spaCy не найдена. Установите: python -m spacy download en_core_web_sm")
            self.nlp = None

        self.graph = nx.Graph()

        # Ключевые термины для биологических экспериментов
        self.bio_keywords = {
            'cells', 'microgravity', 'gravity', 'space', 'ISS', 'experiment',
            'growth', 'plants', 'organisms', 'bacteria', 'protein', 'gene',
            'radiation', 'cosmic', 'weightlessness', 'culture', 'biological'
        }

    def extract_entities(self, text: str) -> Set[str]:
        """Извлечь ключевые сущности из текста"""
        if not self.nlp or not text:
            return set()

        doc = self.nlp(text.lower())
        entities = set()

        # Извлекаем именованные сущности
        for ent in doc.ents:
            if ent.label_ in ['ORG', 'PRODUCT', 'GPE', 'EVENT']:
                entities.add(ent.text)

        # Извлекаем ключевые термины
        for token in doc:
            if token.text in self.bio_keywords and not token.is_stop:
                entities.add(token.text)

        # Извлекаем биграммы (словосочетания из 2 слов)
        for i in range(len(doc) - 1):
            bigram = f"{doc[i].text} {doc[i+1].text}"
            if any(keyword in bigram for keyword in self.bio_keywords):
                entities.add(bigram)

        return entities

    def build_graph(self, publications: List[Dict]) -> nx.Graph:
        """
        Построить граф знаний из публикаций

        Узлы: публикации, сущности (эксперименты, условия, объекты)
        Рёбра: связи между публикациями и сущностями
        """
        for pub in publications:
            bibcode = pub.get('bibcode', '')
            title = pub.get('title', [''])[0]
            abstract = pub.get('abstract', '')
            summary = pub.get('summary', '')

            # Добавляем узел публикации
            self.graph.add_node(
                bibcode,
                type='publication',
                title=title,
                summary=summary,
                year=pub.get('year', '')
            )

            # Извлекаем сущности из title + abstract + summary
            text = f"{title} {abstract} {summary}"
            entities = self.extract_entities(text)

            # Создаем связи между публикацией и сущностями
            for entity in entities:
                # Добавляем узел сущности если его нет
                if entity not in self.graph:
                    self.graph.add_node(entity, type='entity')

                # Создаем ребро между публикацией и сущностью
                self.graph.add_edge(bibcode, entity)

        print(f"Граф создан: {self.graph.number_of_nodes()} узлов, {self.graph.number_of_edges()} рёбер")
        return self.graph

    def get_related_publications(self, bibcode: str, limit: int = 5) -> List[Dict]:
        """Найти похожие публикации через общие сущности"""
        if bibcode not in self.graph:
            return []

        # Находим сущности связанные с публикацией
        entities = [n for n in self.graph.neighbors(bibcode) if self.graph.nodes[n]['type'] == 'entity']

        # Находим другие публикации с общими сущностями
        related = {}
        for entity in entities:
            for neighbor in self.graph.neighbors(entity):
                if self.graph.nodes[neighbor]['type'] == 'publication' and neighbor != bibcode:
                    related[neighbor] = related.get(neighbor, 0) + 1

        # Сортируем по количеству общих сущностей
        sorted_related = sorted(related.items(), key=lambda x: x[1], reverse=True)[:limit]

        return [
            {
                'bibcode': bib,
                'title': self.graph.nodes[bib]['title'],
                'summary': self.graph.nodes[bib]['summary'],
                'shared_entities': count
            }
            for bib, count in sorted_related
        ]

    def get_graph_for_publication(self, bibcode: str) -> Dict:
        """Получить подграф для конкретной публикации"""
        if bibcode not in self.graph:
            return {'nodes': [], 'edges': []}

        # Узлы: публикация + её сущности + связанные публикации
        entities = [n for n in self.graph.neighbors(bibcode) if self.graph.nodes[n]['type'] == 'entity']

        nodes = [{'id': bibcode, 'label': self.graph.nodes[bibcode]['title'][:50], 'type': 'publication'}]
        edges = []

        for entity in entities:
            nodes.append({'id': entity, 'label': entity, 'type': 'entity'})
            edges.append({'source': bibcode, 'target': entity})

        return {'nodes': nodes, 'edges': edges}

    def save_graph(self, filepath: str):
        """Сохранить граф в JSON"""
        data = nx.node_link_data(self.graph)
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"Граф сохранён в {filepath}")

if __name__ == "__main__":
    # Тест
    builder = KnowledgeGraphBuilder()
    test_text = "Human cells growth in microgravity on ISS experiment"
    entities = builder.extract_entities(test_text)
    print(f"Извлечённые сущности: {entities}")
