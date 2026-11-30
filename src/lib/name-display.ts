/** Nama depan diikuti inisial belakang, mis. "Eko K." */
export function displayName(value: string): string {
  const words = value.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "-";
  const first = words[0];
  const firstFormatted = first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
  if (words.length === 1) return firstFormatted;
  return `${firstFormatted} ${words[words.length - 1].charAt(0).toUpperCase()}.`;
}
