const SUBJECT_PALETTE = [
  "#0B6CB1",
  "#D8871C",
  "#1A936F",
  "#D1495B",
  "#6750A4",
  "#357266",
  "#E76F51",
  "#577590",
];

export function getSubjectColor(name: string) {
  let hash = 0;

  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) % SUBJECT_PALETTE.length;
  }

  return SUBJECT_PALETTE[Math.abs(hash)];
}

export function getTintedSubjectColor(name: string, alpha = 0.12) {
  const color = getSubjectColor(name).replace("#", "");
  const opacity = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, "0");

  return `#${color}${opacity}`;
}
