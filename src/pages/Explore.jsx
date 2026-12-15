import { useCallback, useEffect, useMemo, useState } from 'react';
import { BIKE_ROWS, categories, queryBikes } from '../../js/lib/index.js';
import { useApp } from '../context/AppContext.jsx';
import { categoryName } from '../utils/display.js';
import { SearchIcon } from '../components/Icons.jsx';
import BikeCard from '../components/BikeCard.jsx';

const DEFAULT_FILTERS = { budget: 25, minMile: 0, minPower: 0, abs: false, tc: false, qs: false, bt: false };

export default function Explore() {
  const { param, navigate, compareIds, toggleCompare } = useApp();
  const [q, setQ] = useState(param || '');
  const [category, setCategory] = useState('all');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sort, setSort] = useState('popular');

  useEffect(() => {
    if (param != null) setQ(param);
  }, [param]);

  const cats = useMemo(() => categories(BIKE_ROWS), []);

  const results = useMemo(() => queryBikes(BIKE_ROWS, {
    q,
    category,
    budget: filters.budget < 25 ? filters.budget * 100000 : null,
    minMile: filters.minMile > 0 ? filters.minMile : null,
    minPower: filters.minPower > 0 ? filters.minPower : null,
    mustAbs: filters.abs,
    mustTc: filters.tc,
    mustQs: filters.qs,
    mustBt: filters.bt,
    sort,
  }), [q, category, filters, sort]);

  const openBike = useCallback((id) => navigate('details', id), [navigate]);

  const setFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setCategory('all');
    setQ('');
    setSort('popular');
  };

  return (
    <section id="page-explore" className="page active">
      <div className="container-wide">
        <div className="section-label">Catalogue</div>
        <h1 className="display page-title">Explore Bikes</h1>

        <div className="glass search-pill">
          <SearchIcon />
          <input
            id="exploreSearch"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search brand, model, or engine cc..."
            aria-label="Search the catalogue"
          />
        </div>

        <div className="scrollx pill-row" role="group" aria-label="Bike categories">
          {cats.map((cat) => (
            <button
              key={cat}
              type="button"
              className={'pill' + (category === cat ? ' active' : '')}
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
            >
              {categoryName(cat)}
            </button>
          ))}
        </div>

        <div className="explore-layout">
          <aside className="card filter-card hide-mobile" aria-label="Filters">
            <h4>Filters</h4>
            <div className="filter-group">
              <div className="filter-head">
                <span>Budget</span>
                <span className="mono">{filters.budget >= 25 ? 'Any' : '₹' + filters.budget + 'L'}</span>
              </div>
              <input
                type="range"
                min="1"
                max="25"
                value={filters.budget}
                onChange={(e) => setFilter('budget', Number(e.target.value))}
                className="filter-range"
                aria-label="Maximum budget in lakh rupees"
              />
            </div>
            <div className="filter-group">
              <div className="filter-head">
                <span>Min Mileage (km/l)</span>
                <span className="mono">{filters.minMile}</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                value={filters.minMile}
                onChange={(e) => setFilter('minMile', Number(e.target.value))}
                className="filter-range"
                aria-label="Minimum mileage"
              />
            </div>
            <div className="filter-group">
              <div className="filter-head">
                <span>Min Power (bhp)</span>
                <span className="mono">{filters.minPower}</span>
              </div>
              <input
                type="range"
                min="0"
                max="200"
                value={filters.minPower}
                onChange={(e) => setFilter('minPower', Number(e.target.value))}
                className="filter-range"
                aria-label="Minimum power"
              />
            </div>
            <div className="divider" />
            <div className="filter-checks">
              {[
                ['abs', 'ABS'],
                ['tc', 'Traction Control'],
                ['qs', 'Quick Shifter'],
                ['bt', 'Bluetooth'],
              ].map(([key, label]) => (
                <label key={key}>
                  <input
                    type="checkbox"
                    checked={filters[key]}
                    onChange={(e) => setFilter(key, e.target.checked)}
                  />
                  {label}
                </label>
              ))}
            </div>
            <button type="button" className="btn-ghost filter-reset" onClick={resetFilters}>
              Reset filters
            </button>
          </aside>

          <div>
            <div className="results-bar">
              <div className="result-count" aria-live="polite">
                {results.length} results
              </div>
              <select
                className="sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort bikes"
              >
                <option value="popular">Sort: Popular</option>
                <option value="priceLow">Price: Low to High</option>
                <option value="priceHigh">Price: High to Low</option>
                <option value="mileage">Best Mileage</option>
                <option value="power">Most Power</option>
              </select>
            </div>

            {results.length === 0 ? (
              <div className="empty-state">
                <h3>No bikes match these filters.</h3>
                <p>Try a wider budget or reset the filters.</p>
                <button type="button" className="btn-accent" onClick={resetFilters}>
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="bike-grid">
                {results.map((row) => (
                  <BikeCard
                    key={row.id}
                    row={row}
                    inCompare={compareIds.includes(row.id)}
                    onToggleCompare={toggleCompare}
                    onOpen={openBike}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
