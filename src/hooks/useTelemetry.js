import { useEffect, useState } from 'react';

const INITIAL = { rpm: 4200, speed: 62, temp: 88, fuel: 64, battery: 12.6, tyreF: 29, tyreR: 32, lean: 4 };

/** Simulated telemetry for the Smart Bike demo console. */
export default function useTelemetry() {
  const [state, setState] = useState(INITIAL);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const cur = { rpm: 4200, speed: 62, temp: 88, fuel: 64 };
    const targets = { ...cur };

    const pickTargets = () => {
      targets.rpm = Math.round(2200 + Math.random() * 4500);
      targets.speed = Math.round(30 + Math.random() * 70);
      targets.temp = Math.round(78 + Math.random() * 20);
      targets.fuel = Math.max(20, targets.fuel - Math.round(Math.random() * 3));
    };

    pickTargets();
    const id = window.setInterval(() => {
      ['rpm', 'speed', 'temp', 'fuel'].forEach((key) => {
        cur[key] += (targets[key] - cur[key]) * 0.12;
      });
      if (Math.random() < 0.35) pickTargets();
      const now = Date.now();
      setState({
        rpm: Math.round(cur.rpm),
        speed: Math.round(cur.speed),
        temp: Math.round(cur.temp),
        fuel: Math.round(cur.fuel),
        battery: +(12.2 + Math.sin(now / 4000) * 0.3).toFixed(1),
        tyreF: Math.round(27 + Math.random() * 3),
        tyreR: Math.round(30 + Math.random() * 3),
        lean: Math.round(Math.abs(Math.sin(now / 1500)) * 28),
      });
    }, 220);

    return () => window.clearInterval(id);
  }, []);

  return state;
}
