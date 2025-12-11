import React from 'react';

function SearchFilter({ searchParams, setSearchParams, onSearch, onReset }) {
  const handleChange = (e) => {
    setSearchParams({
      ...searchParams,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="search-filter">
      <div className="filter-row">
        <div className="filter-group">
          <label>Room Type</label>
          <select 
            name="roomType"
            value={searchParams.roomType}
            onChange={handleChange}
            className="form-control"
          >
            <option value="">All Types</option>
            <option value="SINGLE">Single</option>
            <option value="DOUBLE">Double</option>
            <option value="SUITE">Suite</option>
            <option value="DELUXE">Deluxe</option>
          </select>
        </div>
        
        <div className="filter-group">
          <label>Max Price ($)</label>
          <input
            type="number"
            name="maxPrice"
            value={searchParams.maxPrice}
            onChange={handleChange}
            className="form-control"
            placeholder="e.g., 200"
            min="0"
          />
        </div>
        
        <div className="filter-group">
          <label>Min Guests</label>
          <input
            type="number"
            name="minGuests"
            value={searchParams.minGuests}
            onChange={handleChange}
            className="form-control"
            placeholder="e.g., 2"
            min="1"
          />
        </div>
      </div>
      
      <div className="filter-actions">
        <button onClick={onSearch} className="btn btn-primary">
          Apply Filters
        </button>
        <button onClick={onReset} className="btn btn-secondary">
          Reset
        </button>
      </div>
    </div>
  );
}

export default SearchFilter;