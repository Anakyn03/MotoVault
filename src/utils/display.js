import {
  fmtPrice,
  powerLabel,
  engineLabel,
  torqueLabel,
  mileageLabel,
  weightLabel,
  seatLabel,
  featureLabel,
  categoryLabel,
  CATEGORY_LABELS,
} from '../../js/lib/index.js';

export const CATEGORY_COLORS = {
  adventure: '#FF8A3D',
  sports: '#FF6A00',
  cruiser: '#FFC53D',
  touring: '#3ECF8E',
  electric: '#00E5FF',
  scooter: '#FF8A3D',
  commuter: '#ADB0B8',
  unverified: '#7E818A',
};

export function categoryColor(category) {
  return CATEGORY_COLORS[category] || '#FF6A00';
}

export function categoryName(category) {
  if (CATEGORY_LABELS[category]) return CATEGORY_LABELS[category];
  if (!category) return 'Unclassified';
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export function priceLabel(row) {
  return row.price && row.price.value != null ? fmtPrice(row.price) : 'Price not published';
}

export function powerValue(row) {
  if (row.power_bhp != null) return row.power_bhp;
  if (row.power_ps != null) return row.power_ps;
  if (row.power_kw != null) return row.power_kw * 1.341;
  return null;
}

export function mileageValue(row) {
  if (row.mileage_claimed != null) return row.mileage_claimed;
  if (row.range_km != null) return row.range_km;
  return null;
}

export function shortPower(row) {
  if (row.power_bhp != null) return row.power_bhp + ' bhp';
  if (row.power_ps != null) return row.power_ps + ' PS';
  if (row.power_kw != null) return row.power_kw + ' kW';
  return 'Power not published';
}

export function shortMileage(row) {
  if (row.category === 'electric') {
    return row.range_km != null ? row.range_km + ' km range' : 'Range not published';
  }
  return row.mileage_claimed != null ? row.mileage_claimed + ' km/l' : 'Mileage not published';
}

export function formatINR(amount) {
  return '₹' + Math.round(Number(amount) || 0).toLocaleString('en-IN');
}

export function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function monthLabel(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { month: 'short' });
}

export { fmtPrice, powerLabel, engineLabel, torqueLabel, mileageLabel, weightLabel, seatLabel, featureLabel, categoryLabel };
