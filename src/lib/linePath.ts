/** A smooth SVG path through evenly spaced heights, across a 1000-wide box. The
    curve never overshoots a value (Steffen's monotone cubic), so a peak on the
    line is always a real day. */
export function monotonePath(ys: number[]): string {
  const last = ys.length - 1;
  if (last < 0) return "";
  if (last === 0) return `M0 ${ys[0].toFixed(1)}h.01`;
  const rise = (i: number) => ys[i + 1] - ys[i];
  const inner = (i: number) => {
    const before = rise(i - 1);
    const after = rise(i);
    return (Math.sign(before) + Math.sign(after)) * Math.min(Math.abs(before), Math.abs(after), Math.abs(before + after) / 4);
  };
  const slope = (i: number) => {
    if (last === 1) return rise(0);
    if (i === 0) return (3 * rise(0) - inner(1)) / 2;
    if (i === last) return (3 * rise(last - 1) - inner(last - 1)) / 2;
    return inner(i);
  };
  const step = 1000 / last;
  let path = `M0 ${ys[0].toFixed(1)}`;
  for (let i = 0; i < last; i++) {
    const x = i * step;
    path += `C${(x + step / 3).toFixed(1)} ${(ys[i] + slope(i) / 3).toFixed(1)} ${(x + (2 * step) / 3).toFixed(1)} ${(ys[i + 1] - slope(i + 1) / 3).toFixed(1)} ${(x + step).toFixed(1)} ${ys[i + 1].toFixed(1)}`;
  }
  return path;
}

/** The same shape read at `count` evenly spaced places, so two lines of
    different lengths can be blended. */
export function resample(ys: number[], count: number): number[] {
  return Array.from({ length: count }, (_, i) => {
    const x = count > 1 ? (i / (count - 1)) * (ys.length - 1) : 0;
    const low = Math.floor(x);
    return ys[low] + ((ys[low + 1] ?? ys[low]) - ys[low]) * (x - low);
  });
}
