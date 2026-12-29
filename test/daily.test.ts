import { describe, expect, it } from "vitest";
import { cupsToday, drinkOne, toDay } from "../src/daily";

const lateNight = new Date(2026, 11, 31, 23, 59);
const afterMidnight = new Date(2027, 0, 1, 0, 0);

describe("하루 잔 수", () => {
  it("날짜는 컴퓨터 시간 기준 YYYY-MM-DD", () => {
    expect(toDay(lateNight)).toBe("2026-12-31");
    expect(toDay(afterMidnight)).toBe("2027-01-01");
  });

  it("기록이 없으면 0잔", () => {
    expect(cupsToday(undefined, lateNight)).toBe(0);
  });

  it("마실 때마다 한 잔씩 늘어남", () => {
    const first = drinkOne(undefined, lateNight);
    const second = drinkOne(first, lateNight);
    expect(cupsToday(second, lateNight)).toBe(2);
  });

  it("자정이 지나면 0부터 다시", () => {
    const yesterday = { day: "2026-12-31", cups: 7 };
    expect(cupsToday(yesterday, afterMidnight)).toBe(0);
    expect(drinkOne(yesterday, afterMidnight)).toEqual({
      day: "2027-01-01",
      cups: 1,
    });
  });
});
