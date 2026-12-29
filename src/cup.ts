/** 빈 컵에서 가득 찬 컵까지의 단계 수 */
export const LEVELS = 8;

export const DEFAULT_CHARS_PER_CUP = 200;
export const MIN_CHARS_PER_CUP = 20;

export interface PourResult {
  /** 따르고 난 뒤 컵에 담긴 글자 수 */
  readonly filled: number;
  /** 이번에 한 잔을 다 채웠는지 */
  readonly finished: boolean;
}

/** 컵에 콜라를 따름. 다 차면 빈 컵으로 돌아가고, 넘치는 양은 버림 */
export function pour(
  filled: number,
  added: number,
  charsPerCup: number,
): PourResult {
  const next = filled + added;
  return next >= charsPerCup
    ? { filled: 0, finished: true }
    : { filled: next, finished: false };
}

/** 담긴 글자 수에 맞는 컵 단계 (0 = 빈 컵, LEVELS = 가득) */
export function cupLevel(filled: number, charsPerCup: number): number {
  return Math.min(Math.floor((filled / charsPerCup) * LEVELS), LEVELS);
}

/** 설정값 정리. settings.json에는 아무 값이나 적을 수 있어서 한 번 거름 */
export function toCharsPerCup(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value))
    return DEFAULT_CHARS_PER_CUP;
  return Math.max(Math.floor(value), MIN_CHARS_PER_CUP);
}
