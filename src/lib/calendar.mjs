const positive = value => Number.isSafeInteger(value) && value > 0;
const mod = (value, divisor) => ((value % divisor) + divisor) % divisor;

export function validateCalendar(config) {
  if (!Array.isArray(config.months) || config.months.length !== 12) throw new Error('The calendar must define exactly twelve month slots.');
  if (!config.configured) return;
  if (!config.months.every(month => month?.name?.trim() && positive(month.days))) throw new Error('Every month needs a name and a positive length.');
  if (!config.weekdays.length || !config.weekdays.every(day => typeof day === 'string' && day.trim())) throw new Error('Supply the ordered weekday names.');
  const { epoch, leapRule, yearZero } = config;
  if (typeof yearZero !== 'boolean' || !epoch || !validYear(config, epoch.year) ||
    (epoch.weekday !== null && (!Number.isInteger(epoch.weekday) || epoch.weekday < 0 || epoch.weekday >= config.weekdays.length))) {
    throw new Error('Supply a valid epoch year and a weekday index or an explicitly unknown weekday.');
  }
  if (leapRule && (!positive(leapRule.every) || !Number.isSafeInteger(leapRule.offset) ||
    !positive(leapRule.month) || leapRule.month > 12 || !positive(leapRule.extraDays))) throw new Error('Invalid leap rule.');
  if (leapRule?.basis === 'adi' && (!positive(leapRule.exceptEvery) || !positive(leapRule.includeEvery) ||
    leapRule.exceptEvery % leapRule.every !== 0 || leapRule.includeEvery % leapRule.exceptEvery !== 0 ||
    leapRule.offset !== 0 || epoch.year !== 1 || epoch.month !== 1 || epoch.day !== 1 || yearZero !== false)) {
    throw new Error('Invalid A.Di. calendar rule or epoch.');
  }
}

export function validYear(config, year) {
  return Number.isSafeInteger(year) && (year !== 0 || config.yearZero !== false);
}

function serialYear(config, year) {
  return config.yearZero === false && year > 0 ? year - 1 : year;
}

export function isLeapYear(config, year) {
  if (!config.configured) throw new Error('Canonical calendar rules are pending.');
  if (!validYear(config, year)) throw new RangeError('Invalid calendar year.');
  const rule = config.leapRule;
  if (!rule) return false;
  if (rule.basis === 'adi') {
    if (year < 1) throw new RangeError('The leap-year rule for B.A. dates is unknown.');
    return year % rule.every === 0 && (year % rule.exceptEvery !== 0 || year % rule.includeEvery === 0);
  }
  return mod(serialYear(config, year), rule.every) === mod(rule.offset, rule.every);
}

export function monthLength(config, year, month) {
  if (!config.configured) throw new Error('Canonical calendar rules are pending.');
  if (!validYear(config, year) || !positive(month) || month > 12) throw new RangeError('Invalid calendar year or month.');
  const rule = config.leapRule;
  const leap = isLeapYear(config, year);
  return config.months[month - 1].days + (leap && month === rule?.month ? rule.extraDays : 0);
}

function daysBeforeYear(config, year) {
  const serial = serialYear(config, year);
  const length = config.months.reduce((total, month) => total + month.days, 0);
  const rule = config.leapRule;
  if (rule?.basis === 'adi') {
    if (year < 1) throw new RangeError('The leap-year rule for B.A. dates is unknown.');
    const cycles = Math.floor(serial / rule.every) - Math.floor(serial / rule.exceptEvery) + Math.floor(serial / rule.includeEvery);
    return serial * length + cycles * rule.extraDays;
  }
  const cycles = rule ? Math.ceil((serial - mod(rule.offset, rule.every)) / rule.every) : 0;
  return serial * length + cycles * (rule?.extraDays ?? 0);
}

export function weekdayFor(config, year, month, day) {
  const length = monthLength(config, year, month);
  if (!positive(day) || day > length) throw new RangeError('Invalid calendar day.');
  if (config.epoch?.weekday == null) throw new RangeError('The weekday of the calendar epoch is unknown.');
  let elapsed = daysBeforeYear(config, year) - daysBeforeYear(config, config.epoch.year) + day - 1;
  for (let index = 1; index < month; index++) elapsed += monthLength(config, year, index);
  if (!Number.isSafeInteger(elapsed)) throw new RangeError('Calendar date is outside the supported range.');
  return config.weekdays[mod(mod(elapsed, config.weekdays.length) + config.epoch.weekday, config.weekdays.length)];
}
