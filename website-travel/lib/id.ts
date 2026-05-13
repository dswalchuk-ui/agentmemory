export function shortId(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}

export function confirmationNumber(): string {
  const hex = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  return `TRV-${hex}`;
}
