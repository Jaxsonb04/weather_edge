import { expect, it } from "vitest";
import { monotonePath, resample } from "./linePath";

it("passes through every value and never beyond a peak", () => {
  const ys = [500, 100, 500, 500, 900];
  const numbers = monotonePath(ys).match(/-?[\d.]+/g)!.map(Number);
  const heights = numbers.filter((_, i) => i % 2 === 1);
  for (const y of ys) expect(heights).toContain(y);
  expect(Math.min(...heights)).toBe(100);
  expect(Math.max(...heights)).toBe(900);
});

it("handles an empty and a one-day season", () => {
  expect(monotonePath([])).toBe("");
  expect(monotonePath([40])).toBe("M0 40.0h.01");
});

it("keeps a line's ends and shape when it is read at another length", () => {
  expect(resample([0, 10], 3)).toEqual([0, 5, 10]);
  expect(resample([0, 10, 0], 2)).toEqual([0, 0]);
  expect(resample([7], 3)).toEqual([7, 7, 7]);
});
