export const truncate = (value = "", maxLength = 120) => {
  const text = String(value);

  if (text.length <= maxLength) return text;

  return `${text.slice(0, maxLength).trim()}...`;
};
