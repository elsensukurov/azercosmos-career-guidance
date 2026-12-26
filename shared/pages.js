// Keep the original source pages and field IDs for validation and exports.
export function activityPages(sheet) {
  if (sheet.id !== "pass-roadmap") return sheet.pages;
  return sheet.pages.flatMap((page) => {
    const count = Math.ceil(page.fields.length / 6);
    return Array.from({ length: count }, (_, i) => ({
      ...page,
      title: page.title + " · Part " + (i + 1) + " of " + count,
      fields: page.fields.slice(i * 6, (i + 1) * 6),
    }));
  });
}
