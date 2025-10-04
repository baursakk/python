import { useState, useEffect } from 'react'
import axios from 'axios'
import SearchBar from './components/SearchBar'
import PublicationsList from './components/PublicationsList'
import PublicationDetail from './components/PublicationDetail'
import GraphVisualization from './components/GraphVisualization'

const API_URL = 'http://localhost:8000/api'

function App() {
  const [publications, setPublications] = useState([])
  const [selectedPublication, setSelectedPublication] = useState(null)
  const [graphData, setGraphData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [total, setTotal] = useState(0)
  const [graphLoaded, setGraphLoaded] = useState(false)

  const searchPublications = async (query, yearFrom, yearTo) => {
    setLoading(true)
    setError(null)
    try {
      const params = { q: query, limit: 50 }
      if (yearFrom) params.year_from = yearFrom
      if (yearTo) params.year_to = yearTo

      const response = await axios.get(`${API_URL}/search`, { params })
      setPublications(response.data.results)
      setTotal(response.data.total)
    } catch (err) {
      setError('Ошибка при поиске публикаций: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const loadPublicationDetail = async (bibcode) => {
    setLoading(true)
    setError(null)
    try {
      const [pubResponse, graphResponse] = await Promise.all([
        axios.get(`${API_URL}/publication/${bibcode}`),
        axios.get(`${API_URL}/graph/${bibcode}`).catch(() => null)
      ])

      setSelectedPublication(pubResponse.data)
      setGraphData(graphResponse?.data || null)
    } catch (err) {
      setError('Ошибка при загрузке публикации: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  // Загружаем начальные данные и проверяем статус графа
  useEffect(() => {
    searchPublications('biological experiment microgravity')

    // Проверяем статус графа
    axios.get(`${API_URL}/status`).then(response => {
      setGraphLoaded(response.data.graph_loaded)
    }).catch(() => {
      setGraphLoaded(false)
    })
  }, [])

  return (
    <div className="container">
      <header className="header">
        <h1>🚀 NASA Bio Explorer</h1>
        <p>Исследование биологических экспериментов в космосе с помощью AI</p>
      </header>

      <SearchBar onSearch={searchPublications} />

      {!graphLoaded && (
        <div style={{
          background: '#1e3a8a',
          border: '1px solid #3b82f6',
          borderRadius: '8px',
          padding: '20px',
          marginBottom: '20px',
          color: '#dbeafe'
        }}>
          <h3 style={{ color: '#60a5fa', marginBottom: '10px' }}>ℹ️ Граф знаний не построен</h3>
          <p style={{ marginBottom: '10px' }}>
            Для использования графов и AI резюме запустите обработку данных:
          </p>
          <code style={{
            background: '#1e293b',
            padding: '8px 12px',
            borderRadius: '4px',
            display: 'block',
            marginBottom: '10px'
          }}>
            curl -X POST "http://localhost:8000/api/process?limit=50"
          </code>
          <small style={{ color: '#93c5fd' }}>
            ⏳ Первый запуск займёт ~5-10 минут (загрузка BART модели)
          </small>
        </div>
      )}

      {error && <div className="error">{error}</div>}

      {loading && <div className="loading">Загрузка...</div>}

      {!loading && !selectedPublication && (
        <>
          <div className="stats">
            <div className="stat-card">
              <div className="number">{total}</div>
              <div className="label">Найдено публикаций</div>
            </div>
            <div className="stat-card">
              <div className="number">{publications.length}</div>
              <div className="label">Показано</div>
            </div>
          </div>

          <PublicationsList
            publications={publications}
            onSelect={loadPublicationDetail}
          />
        </>
      )}

      {!loading && selectedPublication && (
        <>
          <button
            onClick={() => setSelectedPublication(null)}
            className="back-button"
            style={{
              padding: '10px 20px',
              background: '#374151',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              marginBottom: '20px'
            }}
          >
            ← Назад к списку
          </button>

          <PublicationDetail publication={selectedPublication} />

          {graphData && (
            <>
              <GraphVisualization data={graphData.graph} />

              {graphData.related_publications?.length > 0 && (
                <div className="related-section">
                  <h3>Похожие публикации</h3>
                  <div className="related-list">
                    {graphData.related_publications.map((related) => (
                      <div
                        key={related.bibcode}
                        className="related-item"
                        onClick={() => loadPublicationDetail(related.bibcode)}
                      >
                        <h4>{related.title}</h4>
                        <p>{related.summary}</p>
                        <small style={{ color: '#6b7280' }}>
                          Общих связей: {related.shared_entities}
                        </small>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}

      <footer style={{
        marginTop: '60px',
        paddingTop: '30px',
        borderTop: '1px solid #2a3f5f',
        textAlign: 'center',
        color: '#6b7280',
        fontSize: '0.9rem'
      }}>
        <div style={{ marginBottom: '15px' }}>
          <strong style={{ color: '#93c5fd' }}>Источники данных:</strong>
        </div>
        <div style={{ marginBottom: '10px' }}>
          📡 <a href="https://ui.adsabs.harvard.edu" target="_blank" rel="noopener noreferrer" style={{ color: '#60a5fa' }}>
            NASA Astrophysics Data System (ADS)
          </a> - база данных научных публикаций
        </div>
        <div style={{ marginBottom: '10px' }}>
          🤖 <a href="https://huggingface.co/facebook/bart-large-cnn" target="_blank" rel="noopener noreferrer" style={{ color: '#60a5fa' }}>
            BART-large-CNN
          </a> - модель для AI суммаризации (Facebook/Meta)
        </div>
        <div style={{ marginBottom: '10px' }}>
          🧠 <a href="https://spacy.io" target="_blank" rel="noopener noreferrer" style={{ color: '#60a5fa' }}>
            spaCy
          </a> - извлечение сущностей для графа знаний
        </div>
        <div style={{ marginTop: '20px', fontSize: '0.85rem' }}>
          💡 Найдено {total} публикаций по биологическим экспериментам в космосе
        </div>
      </footer>
    </div>
  )
}

export default App
