from transformers import pipeline
from typing import List, Dict

class Summarizer:
    """AI суммаризатор для научных текстов"""

    def __init__(self, model_name: str = "facebook/bart-large-cnn"):
        """
        Инициализация модели суммаризации

        Args:
            model_name: имя модели из HuggingFace
        """
        print(f"Загрузка модели {model_name}...")
        self.summarizer = pipeline("summarization", model=model_name)
        print("Модель загружена!")

    def summarize(self, text: str, max_length: int = 130, min_length: int = 30) -> str:
        """
        Создать краткое резюме текста (3-4 предложения)

        Args:
            text: исходный текст (abstract публикации)
            max_length: максимальная длина резюме
            min_length: минимальная длина резюме
        """
        if not text or len(text.strip()) < 50:
            return "Резюме недоступно"

        # Обрезаем текст если он слишком длинный (ограничение модели ~1024 токена)
        if len(text) > 1024:
            text = text[:1024]

        try:
            result = self.summarizer(
                text,
                max_length=max_length,
                min_length=min_length,
                do_sample=False
            )
            return result[0]['summary_text']
        except Exception as e:
            print(f"Ошибка суммаризации: {e}")
            return "Ошибка при создании резюме"

    def summarize_batch(self, publications: List[Dict]) -> List[Dict]:
        """
        Обработать список публикаций и добавить резюме

        Args:
            publications: список публикаций из ADS
        """
        for pub in publications:
            abstract = pub.get('abstract', '')
            pub['summary'] = self.summarize(abstract)
            print(f"Обработано: {pub.get('title', ['Без названия'])[0][:50]}...")

        return publications

if __name__ == "__main__":
    # Тест
    summarizer = Summarizer()
    test_text = """
    Gravity affects all living organisms on Earth, and plays a role in multiple processes in them.
    In microgravity conditions (e.g., on board of a spacecraft) many of these processes are disturbed,
    e.g., spatial orientation is lost, mass and heat exchange is distorted, many adaptive mechanisms
    no longer function, etc. Negation of these adverse effects by creation of pseudo-gravity to by
    centrifugation is complicated, expensive and unpractical.
    """
    summary = summarizer.summarize(test_text)
    print(f"Резюме: {summary}")
