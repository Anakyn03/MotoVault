const TICK_COLOR = '#ADB0B8';
const GRID_COLOR = 'rgba(255,255,255,0.05)';

export const baseChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { ticks: { color: TICK_COLOR, font: { size: 10 } }, grid: { color: GRID_COLOR } },
    y: { beginAtZero: true, ticks: { color: TICK_COLOR, font: { size: 10 } }, grid: { color: GRID_COLOR } },
  },
};

export const barWithLegendOptions = {
  ...baseChartOptions,
  plugins: { legend: { labels: { color: TICK_COLOR, font: { size: 10 } } } },
};

export const legendBottomOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: 'bottom', labels: { color: TICK_COLOR, font: { size: 11 } } } },
};

export const radarOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: TICK_COLOR, font: { size: 10 } } } },
  scales: {
    r: {
      min: 0,
      max: 100,
      angleLines: { color: 'rgba(255,255,255,0.08)' },
      grid: { color: 'rgba(255,255,255,0.08)' },
      ticks: { display: false },
      pointLabels: { color: TICK_COLOR, font: { size: 10 } },
    },
  },
};
