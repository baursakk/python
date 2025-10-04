function PublicationDetail({ publication }) {
  return (
    <div className="publication-detail">
      <div className="publication-card" style={{ marginBottom: '30px' }}>
        <h2 style={{ color: '#60a5fa', marginBottom: '15px' }}>
          {publication.title}
        </h2>

        <div className="publication-meta" style={{ marginBottom: '20px' }}>
          <div style={{ marginBottom: '10px' }}>
            <strong>Год:</strong> {publication.year}
            {publication.citations > 0 && (
              <span style={{ marginLeft: '15px' }}>
                <strong>Цитирований:</strong> {publication.citations}
              </span>
            )}
          </div>
          <div style={{ marginBottom: '10px' }}>
            <strong>Bibcode:</strong> {publication.bibcode}
          </div>
          {publication.publication && (
            <div style={{ marginBottom: '10px', color: '#9ca3af' }}>
              <strong>Источник:</strong> {publication.publication}
            </div>
          )}
          {publication.doi && publication.doi.length > 0 && (
            <div style={{ marginBottom: '10px' }}>
              <strong>DOI:</strong>{' '}
              <a
                href={`https://doi.org/${publication.doi[0]}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#60a5fa' }}
              >
                {publication.doi[0]}
              </a>
            </div>
          )}
          <div>
            <a
              href={`https://ui.adsabs.harvard.edu/abs/${publication.bibcode}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#60a5fa',
                textDecoration: 'none',
                borderBottom: '1px solid #60a5fa',
                marginRight: '15px'
              }}
            >
              🔗 NASA ADS
            </a>
            <a
              href={`https://scholar.google.com/scholar?q=${encodeURIComponent(publication.title)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#60a5fa',
                textDecoration: 'none',
                borderBottom: '1px solid #60a5fa'
              }}
            >
              📚 Google Scholar
            </a>
          </div>
        </div>

        {publication.authors && publication.authors.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <strong style={{ color: '#93c5fd' }}>Авторы:</strong>
            <div style={{ color: '#9ca3af', marginTop: '5px' }}>
              {publication.authors.join(', ')}
            </div>
          </div>
        )}

        {publication.summary && (
          <div style={{ marginBottom: '20px' }}>
            <strong style={{ color: '#93c5fd' }}>AI Резюме:</strong>
            <div style={{ color: '#d1d5db', marginTop: '10px', lineHeight: '1.8' }}>
              {publication.summary}
            </div>
          </div>
        )}

        {publication.abstract && (
          <div>
            <strong style={{ color: '#93c5fd' }}>Аннотация:</strong>
            <div style={{ color: '#d1d5db', marginTop: '10px', lineHeight: '1.8' }}>
              {publication.abstract}
            </div>
          </div>
        )}

        {publication.keywords && publication.keywords.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <strong style={{ color: '#93c5fd' }}>Ключевые слова:</strong>
            <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {publication.keywords.map((keyword, idx) => (
                <span
                  key={idx}
                  style={{
                    background: '#1e293b',
                    color: '#60a5fa',
                    padding: '4px 12px',
                    borderRadius: '6px',
                    fontSize: '0.85rem'
                  }}
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PublicationDetail
