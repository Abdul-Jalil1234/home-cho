/** Money is stored in the store currency and rounded to cents at every step. */
export const toCents = (n: number): number => Math.round((Number(n) || 0) * 100);
export const fromCents = (c: number): number => c / 100;
export const round2 = (n: number): number => fromCents(toCents(n));
export const sumMoney = (values: number[]): number => fromCents(values.reduce((t, v) => t + toCents(v), 0));
