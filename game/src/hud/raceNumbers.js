// Race numbers as the poster sets them: clock, lap time, gap, signed km/h, and a driver's surname.
const MINUS = '−';

export function clockText(t) {
  if (!(t > 0)) return '0:00.0';
  const tenths = Math.floor(t * 10);
  const m = Math.floor(tenths / 600);
  const s = Math.floor((tenths - m * 600) / 10);
  return m + ':' + (s < 10 ? '0' : '') + s + '.' + (tenths % 10);
}

export function lapTimeText(t) {
  if (!(t > 0) || !isFinite(t)) return '–';
  const hundredths = Math.round(t * 100);
  const m = Math.floor(hundredths / 6000);
  const rest = (hundredths - m * 6000) / 100;
  return m + ':' + (rest < 10 ? '0' : '') + rest.toFixed(2);
}

export function gapText(seconds, digits = 1) {
  if (!(seconds >= 0) || !isFinite(seconds)) return '';
  return '+' + seconds.toFixed(digits);
}

export function signedKmh(n) {
  const v = Math.round(n || 0);
  return (v < 0 ? MINUS : '+') + Math.abs(v);
}

export function surname(driver) {
  if (!driver) return '';
  const parts = String(driver).trim().split(/\s+/);
  return parts[parts.length - 1].toUpperCase().slice(0, 10);
}

export function gearFor(kmh, topKmh) {
  const f = kmh / (topKmh || 200);
  return f < 0.16 ? 1 : f < 0.36 ? 2 : f < 0.58 ? 3 : f < 0.8 ? 4 : 5;
}
