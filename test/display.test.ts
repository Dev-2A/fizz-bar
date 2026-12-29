import { describe, expect, it } from "vitest";
import manifest from "../package.json";
import { LEVELS } from "../src/cup";
import { BURP_TEXT, cupText, nextFrame } from "../src/display";

const registered = Object.keys(manifest.contributes.icons);
const iconId = (text: string): string | undefined =>
  /^\$\(([\w-]+)\) /.exec(text)?.[1];

describe("상태 표시줄 글자", () => {
  it("쉴 때는 컵과 잔 수", () => {
    expect(cupText(3, undefined, 2)).toBe("$(fizz-bar-cup-3) 2");
  });

  it("칠 때는 거품 그림이 번갈아 나옴", () => {
    const first = nextFrame(undefined);
    const second = nextFrame(first);
    expect(cupText(3, first, 2)).toBe("$(fizz-bar-cup-3-a) 2");
    expect(cupText(3, second, 2)).toBe("$(fizz-bar-cup-3-b) 2");
    expect(nextFrame(second)).toBe(first);
  });

  it("쓰는 아이콘이 모두 package.json에 있음", () => {
    expect(registered).toContain(iconId(BURP_TEXT));
    for (let level = 0; level < LEVELS; level += 1) {
      for (const frame of [undefined, "a", "b"] as const) {
        expect(registered).toContain(iconId(cupText(level, frame, 0)));
      }
    }
  });
});
