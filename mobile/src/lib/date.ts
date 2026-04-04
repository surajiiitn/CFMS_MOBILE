const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export const parseDateValue = (value?: string | null) => {
  const raw = String(value || "").trim();
  if (!raw) return null;

  const dateOnlyMatch = raw.match(DATE_ONLY_PATTERN);
  if (dateOnlyMatch) {
    const [, yearValue, monthValue, dayValue] = dateOnlyMatch;
    const year = Number(yearValue);
    const month = Number(monthValue);
    const day = Number(dayValue);
    const parsed = new Date(year, month - 1, day);

    if (
      Number.isNaN(parsed.getTime()) ||
      parsed.getFullYear() !== year ||
      parsed.getMonth() !== month - 1 ||
      parsed.getDate() !== day
    ) {
      return null;
    }

    parsed.setHours(0, 0, 0, 0);
    return parsed;
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
};

export const formatDateInput = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const getDatePickerValue = (value?: string | null) => parseDateValue(value) || new Date();

export const getTimestamp = (value?: string | null) => {
  const parsed = parseDateValue(value);
  return parsed ? parsed.getTime() : null;
};

export const getEndOfDayTimestamp = (value?: string | null) => {
  const parsed = parseDateValue(value);
  if (!parsed) return null;

  parsed.setHours(23, 59, 59, 999);
  return parsed.getTime();
};

export const formatDateTime = (value?: string | null, fallback = "Unavailable") => {
  const parsed = parseDateValue(value);
  return parsed ? parsed.toLocaleString() : fallback;
};
