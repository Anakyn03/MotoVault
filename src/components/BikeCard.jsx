import { memo } from 'react';
import BikeArt from './BikeArt.jsx';
import {
  categoryColor,
  categoryName,
  priceLabel,
  shortPower,
  shortMileage,
} from '../utils/display.js';
import { engineLabel } from '../../js/lib/index.js';

function BikeCard({ row, inCompare, onToggleCompare, onOpen }) {
  const tint = categoryColor(row.category);
  const title = row.brand + ' ' + row.name;

  return (
    <article className="card bike-card">
      <button
        type="button"
        className="bike-card-art"
        style={{ '--tint': tint }}
        onClick={() => onOpen(row.id)}
        aria-label={'View details for ' + title}
      >
        <span className="card-badge left">{categoryName(row.category)}</span>
        {row.variant && <span className="card-badge right">{row.variant}</span>}
        <BikeArt color={tint} />
      </button>
      <div className="bike-card-body">
        <div className="bike-card-head">
          <div>
            <div className="bike-brand">{row.brand}</div>
            <h4 className="bike-name">{row.name}</h4>
          </div>
          <div className="mono bike-price">{priceLabel(row)}</div>
        </div>
        <div className="bike-specs">
          <span>{engineLabel(row)}</span>
          <span aria-hidden="true">·</span>
          <span>{shortPower(row)}</span>
          <span aria-hidden="true">·</span>
          <span>{shortMileage(row)}</span>
        </div>
        <div className="bike-actions">
          <button
            type="button"
            className="btn-ghost btn-sm"
            onClick={() => onToggleCompare(row.id)}
            aria-pressed={inCompare}
          >
            {inCompare ? '✓ In compare' : '+ Compare'}
          </button>
          <button type="button" className="btn-accent btn-sm" onClick={() => onOpen(row.id)}>
            View Details
          </button>
        </div>
      </div>
    </article>
  );
}

export default memo(BikeCard);
