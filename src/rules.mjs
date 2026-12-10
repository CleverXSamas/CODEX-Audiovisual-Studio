export function intensityFor(margin, intensities) {
  return intensities.find(({min, max}) =>
    (min === null || margin >= min) && (max === null || margin <= max)
  );
}

export function summarizeRoll({dice, threshold}, intensities) {
  const values = dice.map(({value}) => value);
  const total = values.reduce((sum, value) => sum + value, 0);
  const margin = total - threshold;
  return {
    high: Math.max(...values),
    low: Math.min(...values),
    total,
    margin,
    intensity: intensityFor(margin, intensities)
  };
}

export const signed = (value) => value > 0 ? `+${value}` : String(value).replace('-', '−');

export function rangeLabel({min, max}) {
  if (min === null) return `${signed(max)} ou menos`;
  if (max === null) return `${signed(min)} ou mais`;
  return `${signed(min)} a ${signed(max)}`;
}

export const durationSeconds = (scenes) => scenes.reduce((total, scene) => total + scene.seconds, 0);
