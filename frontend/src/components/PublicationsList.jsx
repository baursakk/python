function PublicationsList({ publications, onSelect }) {
  if (publications.length === 0) {
    return <div className="loading">Публикации не найдены</div>
  }

  return (
    <div className="publications-list">
      {publications.map((pub) => (
        <div
          key={pub.bibcode}
          className="publication-card"
          onClick={() => onSelect(pub.bibcode)}
        >
          <h3>{pub.title}</h3>
          <div className="publication-meta">
            {pub.year} · {pub.bibcode} ·
            <a
              href={`https://ui.adsabs.harvard.edu/abs/${pub.bibcode}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#60a5fa', marginLeft: '8px' }}
              onClick={(e) => e.stopPropagation()}
            >
              🔗 ADS
            </a>
          </div>
          {pub.abstract && (
            <div className="publication-summary">
              {pub.abstract.substring(0, 250)}...
            </div>
          )}
          {pub.authors && pub.authors.length > 0 && (
            <div className="publication-authors">
              {pub.authors.join(', ')}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default PublicationsList
