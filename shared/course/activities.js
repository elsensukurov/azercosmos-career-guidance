// The short keys below are persisted with student responses. Keep them stable.
export const text = (id, label) => ({ id, label, type: "text" });
export const select = (id, label, options) => ({ id, label, type: "select", options });
export const review = (id, label) => select(id, label, ["Yes", "Partly", "No", "Not applicable"]);
export const date = (id, label) => ({ id, label, type: "date" });

export function page(number, title, paragraphs, fields = []) {
  return {
    number, title, paragraphs,
    fields: fields.map(field => ({ ...field, id: "p" + number + "-" + field.id })),
  };
}

export function unit(id, title, description, ...pages) {
  const fieldCount = pages.reduce((n, p) => n + p.fields.length, 0);
  return { id: "pass-" + id, title, description, pages, fieldCount, course: true };
}

export const sectors = [
  "Construction and architecture", "Humanities", "Services", "Electrical engineering",
  "Agriculture and environment", "Health", "Computing", "Art and design",
  "Mechanical engineering", "Production", "Media", "Natural sciences",
  "Social work and education", "Technology", "Business and administration", "Transport and logistics", "Other",
];

export function meeting(topic) {
  return [
    text("questions", "Three questions to discuss with your adviser"),
    ...["My profile", topic].flatMap((area, i) => [
      text("goal" + i, area + " • What will I achieve?"),
      text("steps" + i, area + " • Which actions will I take?"),
      text("help" + i, area + " • Who can help?"),
      date("review" + i, area + " • Review date"),
    ]),
  ];
}
