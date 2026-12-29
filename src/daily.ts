/** 저장하는 값은 이것뿐. 코드 내용은 저장하지 않음 */
export interface DailyCups {
  /** 컴퓨터 시간 기준 날짜 (YYYY-MM-DD) */
  readonly day: string;
  readonly cups: number;
}

export function toDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** 오늘 마신 잔 수. 저장된 날짜가 오늘이 아니면 0 */
export function cupsToday(saved: DailyCups | undefined, now: Date): number {
  return saved?.day === toDay(now) ? saved.cups : 0;
}

/** 한 잔 더 마신 기록 */
export function drinkOne(saved: DailyCups | undefined, now: Date): DailyCups {
  return { day: toDay(now), cups: cupsToday(saved, now) + 1 };
}
