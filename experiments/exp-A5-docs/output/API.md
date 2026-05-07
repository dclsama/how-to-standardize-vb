# DateUtils API Reference

## Overview

`DateUtils` is a lightweight JavaScript utility module providing common date manipulation and formatting functions. It wraps the native `Date` API with a more ergonomic interface, supporting operations such as date formatting, arithmetic, comparison, and week-boundary calculations.

**Import / require:**

```js
const DateUtils = require('./date-utils');
```

All functions accept date inputs in any format accepted by the `Date` constructor (ISO 8601 strings, timestamps, existing `Date` objects, etc.).

---

## Function Reference

### `formatDate(date, format)`

Formats a date into a string using the specified token pattern.

**Parameters:**

| Name     | Type                   | Default       | Description                                                              |
| -------- | ---------------------- | ------------- | ------------------------------------------------------------------------ |
| `date`   | `string\|number\|Date` | _required_    | The date to format. Must be parseable by the `Date` constructor.         |
| `format` | `string`               | `'YYYY-MM-DD'`| The output format string. Supported tokens are listed below.             |

**Supported tokens:**

| Token  | Meaning            | Example |
| ------ | ------------------ | ------- |
| `YYYY` | Full year          | `2026`  |
| `MM`   | Month (01-12)      | `05`    |
| `DD`   | Day of month (01-31) | `07`  |
| `HH`   | Hours (00-23)      | `14`    |
| `mm`   | Minutes (00-59)    | `30`    |
| `ss`   | Seconds (00-59)    | `45`    |

**Returns:** `string` -- the formatted date string.

**Throws:** `TypeError` -- if the `date` argument cannot be parsed into a valid `Date`.

**Example:**

```js
DateUtils.formatDate('2026-05-07');
// '2026-05-07'

DateUtils.formatDate('2026-05-07T14:30:45', 'HH:mm:ss');
// '14:30:45'

DateUtils.formatDate(new Date(2026, 0, 1), 'DD/MM/YYYY');
// '01/01/2026'

DateUtils.formatDate('not-a-date');
// throws TypeError: Invalid date input
```

---

### `addDays(date, days)`

Adds (or subtracts) a number of days to a date. The original input is not mutated; a new `Date` object is returned.

**Parameters:**

| Name   | Type                   | Default    | Description                                                              |
| ------ | ---------------------- | ---------- | ------------------------------------------------------------------------ |
| `date` | `string\|number\|Date` | _required_ | The base date. Must be parseable by the `Date` constructor.              |
| `days` | `number`               | _required_ | Number of days to add. Use a negative value to subtract days.            |

**Returns:** `Date` -- a new `Date` object offset by the given number of days.

**Throws:** Nothing. However, passing an invalid date will produce a `Date` whose `getTime()` is `NaN`.

**Example:**

```js
const d = DateUtils.addDays('2026-05-07', 5);
d.toISOString();
// '2026-05-12T00:00:00.000Z'   (may vary by local timezone)

const d2 = DateUtils.addDays('2026-05-07', -3);
d2.toISOString();
// '2026-05-04T00:00:00.000Z'

// Wraps across month/year boundaries correctly
const d3 = DateUtils.addDays('2026-02-28', 1);
d3.toISOString();
// '2026-03-01T00:00:00.000Z'
```

---

### `daysBetween(date1, date2)`

Calculates the number of calendar days between two dates. The result is a **signed** integer: a positive value means `date2` is after `date1`, a negative value means `date2` is before `date1`.

The calculation uses `Math.round` to return a whole number of days, so differences near DST boundaries are handled correctly.

**Parameters:**

| Name    | Type                   | Default    | Description                                                          |
| ------- | ---------------------- | ---------- | -------------------------------------------------------------------- |
| `date1` | `string\|number\|Date` | _required_ | The first date.                                                      |
| `date2` | `string\|number\|Date` | _required_ | The second date.                                                     |

**Returns:** `number` -- the signed number of days between `date1` and `date2` (i.e., `date2 - date1`).

**Throws:** Nothing.

**Example:**

```js
DateUtils.daysBetween('2026-05-01', '2026-05-07');
// 6

DateUtils.daysBetween('2026-05-07', '2026-05-01');
// -6

DateUtils.daysBetween('2026-05-07', '2026-05-07');
// 0
```

---

### `isWeekend(date)`

Checks whether a given date falls on a Saturday or Sunday.

**Parameters:**

| Name   | Type                   | Default    | Description                                                          |
| ------ | ---------------------- | ---------- | -------------------------------------------------------------------- |
| `date` | `string\|number\|Date` | _required_ | The date to check.                                                   |

**Returns:** `boolean` -- `true` if the date is a Saturday (day 6) or Sunday (day 0); `false` otherwise.

**Throws:** Nothing.

**Example:**

```js
// 2026-05-09 is a Saturday
DateUtils.isWeekend('2026-05-09');
// true

// 2026-05-07 is a Thursday
DateUtils.isWeekend('2026-05-07');
// false

// 2026-05-10 is a Sunday
DateUtils.isWeekend('2026-05-10');
// true
```

---

### `startOfWeek(date, options)`

Returns the start of the week for the given date, with the time component reset to `00:00:00.000`. By default, weeks start on Monday. The original date input is not mutated.

**Parameters:**

| Name      | Type                   | Default    | Description                                                          |
| --------- | ---------------------- | ---------- | -------------------------------------------------------------------- |
| `date`    | `string\|number\|Date` | _required_ | The date for which to find the start of the week.                    |
| `options` | `object`               | `{}`       | Configuration object.                                                |

**`options` properties:**

| Property              | Type      | Default | Description                                                                                         |
| --------------------- | --------- | ------- | --------------------------------------------------------------------------------------------------- |
| `weekStartsOnMonday`  | `boolean` | `true`  | If `true` (default), weeks start on Monday. If `false`, weeks start on Sunday.                      |

**Returns:** `Date` -- a new `Date` object set to the start of the containing week at midnight.

**Throws:** Nothing.

**Example:**

```js
// 2026-05-07 is a Thursday
DateUtils.startOfWeek('2026-05-07');
// Returns Monday 2026-05-04 00:00:00.000 (local)

DateUtils.startOfWeek('2026-05-07', { weekStartsOnMonday: false });
// Returns Sunday 2026-05-03 00:00:00.000 (local)

// Sunday handling with weekStartsOnMonday = true (default):
// 2026-05-10 is a Sunday; the previous Monday is 2026-05-04
DateUtils.startOfWeek('2026-05-10');
// Returns Monday 2026-05-04 00:00:00.000 (local)

// Sunday handling with weekStartsOnMonday = false:
DateUtils.startOfWeek('2026-05-10', { weekStartsOnMonday: false });
// Returns Sunday 2026-05-10 00:00:00.000 (local)
```

---

## Usage Scenarios

### Scenario 1: Calculate the number of weekdays until a deadline

Determine how many business days remain between now and a deadline, excluding weekends.

```js
function businessDaysUntil(date, deadline) {
  const days = DateUtils.daysBetween(date, deadline);
  let businessDays = 0;
  for (let i = 1; i <= days; i++) {
    const d = DateUtils.addDays(date, i);
    if (!DateUtils.isWeekend(d)) {
      businessDays++;
    }
  }
  return businessDays;
}

const today = '2026-05-07'; // Thursday
const deadline = '2026-05-15'; // Friday
businessDaysUntil(today, deadline);
// 6  (Mon-Fri of next week only, since 8 total days minus the one weekend)
```

### Scenario 2: Generate a weekly report header

Produce a human-readable label for a weekly report starting on Monday.

```js
function weeklyReportLabel(date) {
  const start = DateUtils.startOfWeek(date);
  const end = DateUtils.addDays(start, 6);
  return `Report for ${DateUtils.formatDate(start, 'MM/DD')} - ${DateUtils.formatDate(end, 'MM/DD/YYYY')}`;
}

weeklyReportLabel('2026-05-07');
// 'Report for 05/04 - 05/10/2026'
```

### Scenario 3: Check if a delivery falls on a weekend and push it forward

If a scheduled delivery date lands on a weekend, bump it to the following Monday.

```js
function ensureWeekdayDelivery(deliveryDate) {
  if (DateUtils.isWeekend(deliveryDate)) {
    // If Saturday (6), add 2 days. If Sunday (0), add 1 day.
    const d = new Date(deliveryDate);
    const day = d.getDay();
    const bump = day === 6 ? 2 : 1;
    return DateUtils.addDays(deliveryDate, bump);
  }
  return new Date(deliveryDate);
}

const saturday = '2026-05-09';
const mondayDelivery = ensureWeekdayDelivery(saturday);
DateUtils.formatDate(mondayDelivery, 'YYYY-MM-DD');
// '2026-05-11'
```

---

## Edge Cases and Notes

- **Invalid date handling**: `formatDate` is the only function that explicitly throws (`TypeError`). The other functions (`addDays`, `daysBetween`, `isWeekend`, `startOfWeek`) silently propagate `NaN` when given invalid input -- the caller is responsible for validation if needed.

- **Mutability**: All functions operate on copies of the input date. The original `Date` object or string passed in is never mutated.

- **`daysBetween` is signed, not absolute**: The return value is `date2.getTime() - date1.getTime()` divided by the number of milliseconds per day. A negative result means `date1` is later than `date2`. Use `Math.abs()` if you need the absolute number of days.

- **DST safety**: `daysBetween` uses `Math.round` on the millisecond difference to avoid fractional-day results caused by Daylight Saving Time transitions.

- **`startOfWeek` with Monday as the first day**: When `weekStartsOnMonday` is `true` (the default), Sunday (day 0) is treated as the last day of the previous week. The function returns the previous Monday. When `weekStartsOnMonday` is `false`, Sunday maps to itself.

- **`startOfWeek` resets time components**: The returned `Date` always has hours, minutes, seconds, and milliseconds set to zero.

- **`formatDate` uses simple string replacement**: Tokens are replaced sequentially using `String.prototype.replace`. The method only replaces the **first** occurrence of each token. Using the same token twice in a format string will not produce the expected result (e.g., `'YYYY-YYYY'` yields the year followed by the literal `YYYY`). Design your format strings to use each token at most once.

- **Time component in `formatDate` input**: The `HH`, `mm`, and `ss` tokens are always available. If the input date has no time component (e.g., an ISO date-only string like `'2026-05-07'`), the time defaults to midnight in the local timezone.

- **No locale / timezone support**: This module operates in the local timezone only. It does not support UTC offsets, timezone names, or locale-specific formatting (e.g., weekday names, month names). For those features, consider using `Intl.DateTimeFormat` or a library such as `date-fns` or `luxon`.
