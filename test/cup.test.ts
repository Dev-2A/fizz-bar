import { describe, expect, it } from "vitest";
import manifest from "../package.json";
import { cupLevel, LEVELS, pour } from "../src/cup";

describe("pour", () => {
  it("친 만큼 담김", () => {
    expect(pour(10, 3, 200)).toBe(13);
  });

  it("넘치는 양은 버리고 가득에서 멈춤", () => {
    expect(pour(195, 10, 200)).toBe(200);
  });

  it("가득 찬 컵에 더 따르면 새 컵에서 시작", () => {
    expect(pour(200, 1, 200)).toBe(1);
  });
});

describe("cupLevel", () => {
  it("처음은 빈 컵, 다 차면 마지막 단계", () => {
    expect(cupLevel(0, 200)).toBe(0);
    expect(cupLevel(199, 200)).toBe(LEVELS - 1);
    expect(cupLevel(200, 200)).toBe(LEVELS);
  });

  it("한 글자씩 치면 모든 단계를 순서대로 지나감", () => {
    const seen = new Set<number>();
    for (let filled = 0; filled <= 200; filled += 1)
      seen.add(cupLevel(filled, 200));
    expect([...seen]).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });
});

describe("package.json 아이콘", () => {
  it("모든 컵 단계가 서로 다른 글자로 등록되어 있음", () => {
    const icons = Object.entries(manifest.contributes.icons);
    expect(icons.map(([id]) => id)).toEqual(
      Array.from({ length: LEVELS + 1 }, (_, level) => `fizz-bar-cup-${level}`),
    );
    expect(icons.map(([, icon]) => icon.default.fontCharacter)).toEqual(
      Array.from({ length: LEVELS + 1 }, (_, level) => `\\E00${level}`),
    );
  });
});
