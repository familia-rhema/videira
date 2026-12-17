export function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

export function formatIsoDateBr(date: string) {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}
