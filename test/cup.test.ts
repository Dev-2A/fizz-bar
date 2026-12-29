import { describe, expect, it } from "vitest";
import manifest from "../package.json";
import {
  cupLevel,
  DEFAULT_CHARS_PER_CUP,
  LEVELS,
  MIN_CHARS_PER_CUP,
  pour,
  toCharsPerCup,
} from "../src/cup";

describe("pour", () => {
  it("친 만큼 담김", () => {
    expect(pour(10, 3, 200)).toEqual({ filled: 13, finished: false });
  });

  it("딱 채우면 한 잔 끝, 빈 컵으로", () => {
    expect(pour(199, 1, 200)).toEqual({ filled: 0, finished: true });
  });

  it("넘치는 양은 버림", () => {
    expect(pour(195, 10, 200)).toEqual({ filled: 0, finished: true });
  });
});

describe("cupLevel", () => {
  it("한 글자씩 치면 모든 단계를 순서대로 지나감", () => {
    const seen = new Set<number>();
    for (let filled = 0; filled <= 200; filled += 1)
      seen.add(cupLevel(filled, 200));
    expect([...seen]).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("설정을 줄여서 담긴 양이 한 잔을 넘어도 가득에서 멈춤", () => {
    expect(cupLevel(150, 20)).toBe(LEVELS);
  });
});

describe("toCharsPerCup", () => {
  it("정상 값은 그대로, 소수는 내림", () => {
    expect(toCharsPerCup(500)).toBe(500);
    expect(toCharsPerCup(99.9)).toBe(99);
  });

  it("너무 작으면 최솟값", () => {
    expect(toCharsPerCup(0)).toBe(MIN_CHARS_PER_CUP);
    expect(toCharsPerCup(-5)).toBe(MIN_CHARS_PER_CUP);
  });

  it("숫자가 아니면 기본값", () => {
    expect(toCharsPerCup("많이")).toBe(DEFAULT_CHARS_PER_CUP);
    expect(toCharsPerCup(undefined)).toBe(DEFAULT_CHARS_PER_CUP);
  });

  it("package.json에 적은 기본값·최솟값과 같음", () => {
    const setting =
      manifest.contributes.configuration.properties["fizzBar.charsPerCup"];
    expect(setting.default).toBe(DEFAULT_CHARS_PER_CUP);
    expect(setting.minimum).toBe(MIN_CHARS_PER_CUP);
  });
});
