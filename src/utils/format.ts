const currencyFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export const formatCurrency = (value: number) =>
  currencyFormatter.format(value);

export const formatDate = (isoDate: string) =>
  dateFormatter.format(new Date(isoDate));

export const formatDateTime = (isoDate: string) =>
  dateTimeFormatter.format(new Date(isoDate));
