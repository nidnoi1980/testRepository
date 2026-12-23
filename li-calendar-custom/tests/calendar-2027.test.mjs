import { test } from 'node:test';
import assert from 'node:assert/strict';
import dayjs from 'dayjs';
import { getCalendarRowWeekNumber } from '../src/utils/calendar/calendarWeekNumber.ts';
import { getCalendarCellViewModel } from '../src/utils/calendar/calendarCellModel.ts';

test('ISO weeks use the first Thursday, including every day of the year-crossing row', () => {
  const examples = [ ['2026-12-27', 52], ['2026-12-28', 53], ['2026-12-31', 53], ['2027-01-01', 53], ['2027-01-03', 53], ['2027-01-04', 1], ['2027-01-10', 1], ['2027-01-11', 2], ['2027-12-31', 52], ['2028-01-01', 52], ['2028-01-03', 1], ['2024-12-30', 1], ['2021-01-01', 53] ];
  for (const [date, want] of examples) assert.equal(getCalendarRowWeekNumber(dayjs(date), 'iso'), want, date);
});
test('existing W0 and W1 modes remain available', () => {
  for (const [mode, first] of [[0, 0], [1, 1]]) {
    assert.equal(getCalendarRowWeekNumber(dayjs('2026-12-28'), mode), first);
    assert.equal(getCalendarRowWeekNumber(dayjs('2027-01-04'), mode), first + 1);
  }
});
test('official 2027 vacations and makeup weekends show actual cell badges', () => {
  const ranges = [['2027-01-01','2027-01-03'],['2027-02-05','2027-02-13'],['2027-04-03','2027-04-05'],['2027-05-01','2027-05-05'],['2027-06-09','2027-06-09'],['2027-09-15','2027-09-15'],['2027-10-01','2027-10-07']];
  const expected = new Map();
  for (const [start,end] of ranges) for(let d=dayjs(start); !d.isAfter(dayjs(end)); d=d.add(1,'day')) expected.set(d.format('YYYY-MM-DD'), '休');
  for (const work of ['2027-01-31','2027-02-14','2027-05-08','2027-09-26','2027-10-09']) expected.set(work, '班');
  for (let d=dayjs('2027-01-01'); d.year()===2027; d=d.add(1,'day')) {
    const badge = getCalendarCellViewModel(d, d.startOf('month'), d, d).badgeText;
    assert.equal(badge, expected.get(d.format('YYYY-MM-DD')) ?? '', d.format('YYYY-MM-DD'));
  }
});
