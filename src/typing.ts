/** 한 번의 입력에서 인정하는 최대 글자 수 (붙여넣기·자동완성 대비) */
export const MAX_CHARS_PER_INPUT = 10;

/** 글자 수를 세는 데 필요한 정보만. VS Code의 변경 이벤트가 그대로 들어맞음 */
export interface TextChange {
  /** 새로 들어온 글자 */
  readonly text: string;
  /** 그 자리에서 지워진 글자 수 */
  readonly rangeLength: number;
}

/**
 * 입력 한 번에 늘어난 글자 수.
 *
 * 들어온 글자에서 지워진 글자를 빼기 때문에, 한글 조합(ㅎ → 하 → 한)처럼
 * 같은 자리를 계속 바꿔 쓰는 입력은 한 글자로만 세어짐.
 */
export function countTypedChars(changes: readonly TextChange[]): number {
  let added = 0;
  for (const change of changes) {
    added += change.text.length - change.rangeLength;
  }
  return Math.min(Math.max(added, 0), MAX_CHARS_PER_INPUT);
}
