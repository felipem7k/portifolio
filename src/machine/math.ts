export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
export const smooth = (value: number): number => value * value * (3 - 2 * value);
export const lerp = (from: number, to: number, amount: number): number => from + (to - from) * amount;
