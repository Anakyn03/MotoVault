import { useEffect, useRef } from 'react';
import {
  Chart,
  LineController,
  BarController,
  DoughnutController,
  PieController,
  RadarController,
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js';

// Register only the chart types this app uses (smaller bundle than chart.js/auto).
Chart.register(
  LineController,
  BarController,
  DoughnutController,
  PieController,
  RadarController,
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Filler,
  Legend
);

/** Thin React wrapper: creates one Chart per mount and destroys it on unmount. */
export default function ChartCanvas({ type, data, options, ariaLabel }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const chart = new Chart(canvasRef.current, { type, data, options });
    return () => chart.destroy();
  }, [type, data, options]);

  return <canvas ref={canvasRef} role="img" aria-label={ariaLabel || type + ' chart'} />;
}
