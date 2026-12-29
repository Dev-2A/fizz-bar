import { LEVELS } from "./cup";

/** 거품 그림 두 장. 번갈아 보여주면 보글거림 */
export type FizzFrame = "a" | "b";

export function nextFrame(frame: FizzFrame | undefined): FizzFrame {
  return frame === "a" ? "b" : "a";
}

/** 상태 표시줄에 넣을 글자: 컵 아이콘 + 오늘 마신 잔 수 */
export function cupText(
  level: number,
  frame: FizzFrame | undefined,
  cups: number,
): string {
  const icon = frame === undefined ? `cup-${level}` : `cup-${level}-${frame}`;
  return `$(fizz-bar-${icon}) ${cups}`;
}

/** 다 마셨을 때 잠깐 보여줄 글자 */
export const BURP_TEXT = `$(fizz-bar-cup-${LEVELS}) 꺼억`;
