function titleWord(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function lastInitial(value: string) {
  return `${value.charAt(0).toUpperCase()}.`;
}

/**
 * Nama ayah: nama depan + inisial belakang.
 * Bila nama depannya hanya inisial (mis. "M"), satu kata berikutnya dibuka
 * agar tetap bisa dikenali, mis. "M Dana A."
 */
export function displayFatherName(value: string): string {
  const words = value.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "-";
  const first = titleWord(words[0]);
  if (words.length === 1) return first;

  const isInitial = /^[A-Za-z]\.?$/.test(words[0]);
  if (isInitial && words.length > 2) {
    return `${first} ${titleWord(words[1])} ${lastInitial(words[words.length - 1])}`;
  }
  return `${first} ${lastInitial(words[words.length - 1])}`;
}

/** Nama anak ditampilkan lengkap apa adanya. */
export function displayChildName(value: string): string {
  return value.trim() || "-";
}
