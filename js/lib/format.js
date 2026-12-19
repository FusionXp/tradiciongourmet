// "$5" for whole prices, "$5.50" otherwise.
export function formatMoney(amount) {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

// "593987558870" -> "+593 98 755 8870"
export function formatEcuadorPhone(digits) {
  const match = /^593(\d{2})(\d{3})(\d{4})$/.exec(digits);
  return match ? `+593 ${match[1]} ${match[2]} ${match[3]}` : `+${digits}`;
}

export function pluralizeProducts(count) {
  return count === 1 ? "1 producto" : `${count} productos`;
}
