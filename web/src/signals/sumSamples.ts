const FROM = 3200;
const TO = 4200;

/** Sum of absolute samples 3200–4199, rounded to 3 decimals. */
export function sumSamples(samples: Float32Array): number {
  const sum = samples
    .slice(FROM, TO)
    .reduce((total, sample) => total + Math.abs(sample), 0);
  return Math.round(sum * 1000) / 1000;
}
