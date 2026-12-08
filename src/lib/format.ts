export const TIME_ZONE = "America/La_Paz";

const money = new Intl.NumberFormat("es-BO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dateTimeFormat = new Intl.DateTimeFormat("es-BO", { dateStyle: "long", timeZone: TIME_ZONE });
// Las fechas sin hora se guardan como medianoche UTC; otra zona mostraría el día anterior.
const calendarDateFormat = new Intl.DateTimeFormat("es-BO", { dateStyle: "long", timeZone: "UTC" });

export const formatUsd = (amount: string) => `USD ${money.format(Number(amount))}`;
export const formatBob = (amount: string) => `Bs ${money.format(Number(amount))}`;
/** La tasa se guarda con hasta 4 decimales. */
export const formatRate = (rate: string) => `Bs ${Number(rate).toLocaleString("es-BO", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
export const formatDate = (iso: string) => dateTimeFormat.format(new Date(iso));
export const formatCalendarDate = (date: string) => calendarDateFormat.format(new Date(date));
