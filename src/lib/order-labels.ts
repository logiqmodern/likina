/** Short admin labels for order payment and delivery methods. */
export const PAYMENT_SHORT = { mypos: "Карта (myPOS)", cod: "Наложен платеж", on_pickup: "При вземане" } as const;
export const DELIVERY_SHORT = { econt_office: "Еконт офис", econt_address: "Еконт адрес", econt_locker: "Еконтомат", pickup: "От ателието" } as const;
export const sofiaDateTime = new Intl.DateTimeFormat("bg-BG", {
  timeZone: "Europe/Sofia",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
