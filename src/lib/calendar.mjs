const positive = value => Number.isSafeInteger(value) && value > 0;
const mod = (value, divisor) => ((value % divisor) + divisor) % divisor;

export function validateCalendar(config) {
  if (!Array.isArray(config.months) || config.months.length !== 12) {
    throw new Error('The calendar must define exactly twelve month slots.');
  }
  if (!config.configured) return;
  if (!config.months.every(month => month?.name?.trim() && positive(month.days))) {
    throw new Error('Every month needs a name and a positive length.');
  }
  if (!config.weekdays.length || !config.weekdays.every(day => typeof day === 'string' && day.trim())) {
    throw new Error('Supply the ordered weekday names.');
  }
  const { epoch, leapRule, yearZero } = config;
  if (typeof yearZero !== 'boolean' || !epoch || !validYear(config, epoch.year) ||
    !Number.isInteger(epoch.weekday) || epoch.weekday < 0 || epoch.weekday >= config.weekdays.length) {
    throw new Error('Supply a year-zero rule and the weekday index for the first day of the epoch year.');
  }
  if (leapRule && (!positive(leapRule.every) || !Number.isSafeInteger(leapRule.offset) ||
    !positive(leapRule.month) || leapRule.month > 12 || !positive(leapRule.extraDays))) {
    throw new Error('Invalid leap rule.');
  }
}

export function validYear(config, year) {
  return Number.isSafeInteger(year) && (year !== 0 || config.yearZero !== false);
}

function serialYear(config, year) {
  return config.yearZero === false && year > 0 ? year - 1 : year;
}

export function monthLength(config, year, month) {
  if (!config.configured) throw new Error('Canonical calendar rules are pending.');
  if (!validYear(config, year) || !positive(month) || month > 12) throw new RangeError('Invalid calendar year or month.');
  const rule = config.leapRule;
  const leap = rule && month === rule.month &&
    mod(serialYear(config, year), rule.every) === mod(rule.offset, rule.every);
  return config.months[month - 1].days + (leap ? rule.extraDays : 0);
}

function daysBeforeYear(config, year) {
  const serial = serialYear(config, year);
  const length = config.months.reduce((total, month) => total + month.days, 0);
  const rule = config.leapRule;
  // The difference of these values counts leap years over a half-open year interval.
  const cycles = rule ? Math.ceil((serial - mod(rule.offset, rule.every)) / rule.every) : 0;
  return serial * length + cycles * (rule?.extraDays ?? 0);
}

export function weekdayFor(config, year, month, day) {
  const length = monthLength(config, year, month);
  if (!positive(day) || day > length) throw new RangeError('Invalid calendar day.');
  let elapsed = daysBeforeYear(config, year) - daysBeforeYear(config, config.epoch.year) + day - 1;
  for (let index = 1; index < month; index++) elapsed += monthLength(config, year, index);
  if (!Number.isSafeInteger(elapsed)) throw new RangeError('Calendar date is outside the supported range.');
  return config.weekdays[mod(mod(elapsed, config.weekdays.length) + config.epoch.weekday, config.weekdays.length)];
}
