import { describe, expect, it } from "vitest";
import {
  countTypedChars,
  MAX_CHARS_PER_INPUT,
  type TextChange,
} from "../src/typing";

/** 입력을 순서대로 넣었을 때 세어진 글자 수의 합 */
const typeAll = (inputs: TextChange[]): number =>
  inputs.reduce((sum, input) => sum + countTypedChars([input]), 0);

describe("countTypedChars", () => {
  it("한 글자를 치면 1", () => {
    expect(countTypedChars([{ text: "a", rangeLength: 0 }])).toBe(1);
  });

  it("지우기는 0", () => {
    expect(countTypedChars([{ text: "", rangeLength: 3 }])).toBe(0);
  });

  it("변경이 없으면 0", () => {
    expect(countTypedChars([])).toBe(0);
  });

  it("한글 조합(ㅎ → 하 → 한)은 한 글자", () => {
    expect(
      typeAll([
        { text: "ㅎ", rangeLength: 0 },
        { text: "하", rangeLength: 1 },
        { text: "한", rangeLength: 1 },
      ]),
    ).toBe(1);
  });

  it("받침이 다음 글자로 넘어가도(한 → 하나) 두 글자", () => {
    expect(
      typeAll([
        { text: "한", rangeLength: 0 },
        { text: "하나", rangeLength: 1 },
      ]),
    ).toBe(2);
  });

  it("자동완성은 늘어난 만큼만", () => {
    expect(countTypedChars([{ text: "console", rangeLength: 3 }])).toBe(4);
  });

  it("붙여넣기는 상한까지만", () => {
    expect(countTypedChars([{ text: "x".repeat(5000), rangeLength: 0 }])).toBe(
      MAX_CHARS_PER_INPUT,
    );
  });

  it("여러 커서 입력은 합쳐서", () => {
    expect(
      countTypedChars([
        { text: "a", rangeLength: 0 },
        { text: "a", rangeLength: 0 },
      ]),
    ).toBe(2);
  });
});
