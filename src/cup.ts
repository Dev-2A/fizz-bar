/** 빈 컵에서 가득 찬 컵까지의 단계 수. 아이콘은 0~8로 9개 */
export const LEVELS = 8;

/** 한 잔을 채우는 데 필요한 글자 수 */
export const CHARS_PER_CUP = 200;

/**
 * 컵에 콜라를 따르고, 컵에 담긴 글자 수를 돌려줌.
 * 가득 찬 컵에 더 따르면 새 컵에서 시작하고, 넘치는 양은 버림.
 */
export function pour(
  filled: number,
  added: number,
  charsPerCup: number,
): number {
  const current = filled >= charsPerCup ? 0 : filled;
  return Math.min(current + added, charsPerCup);
}

/** 담긴 글자 수에 맞는 컵 단계 (0 = 빈 컵, LEVELS = 가득) */
export function cupLevel(filled: number, charsPerCup: number): number {
  return Math.floor((filled / charsPerCup) * LEVELS);
}
