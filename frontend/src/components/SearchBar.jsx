import { useState } from 'react'

function SearchBar({ onSearch }) {
  const [query, setQuery] = useState('biological experiment microgravity')
  const [yearFrom, setYearFrom] = useState('')
  const [yearTo, setYearTo] = useState('')

  const handleSearch = () => {
    onSearch(query, yearFrom, yearTo)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <div className="search-container">
      <div className="search-box">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Поиск публикаций (например: human cells microgravity)"
        />
        <button onClick={handleSearch}>Искать</button>
      </div>

      <div className="filters">
        <div className="filter-group">
          <label>Год от:</label>
          <input
            type="number"
            value={yearFrom}
            onChange={(e) => setYearFrom(e.target.value)}
            placeholder="1990"
          />
        </div>
        <div className="filter-group">
          <label>Год до:</label>
          <input
            type="number"
            value={yearTo}
            onChange={(e) => setYearTo(e.target.value)}
            placeholder="2024"
          />
        </div>
      </div>
    </div>
  )
}

export default SearchBar
