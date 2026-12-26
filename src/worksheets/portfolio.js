import fieldLabels from "../../shared/worksheet-labels.js";
import { request, worksheets } from "./api";
export const writeProfile = (data, method = "PUT") =>
  request("/api/profile", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
export function entries(doc, { answers }) {
  return worksheets[doc.id].pages.flatMap((page, i) =>
    page.fields.flatMap((field, j) => {
      const answer = answers[field.id];
      if (answer !== true && !(typeof answer === "string" && answer.trim()))
        return [];
      return [
        {
          page: i + 1,
          label:
            field.label ||
            fieldLabels[doc.id]?.[field.id] ||
            "Response " + (j + 1),
          value: answer === true ? "Yes" : answer,
        },
      ];
    }),
  );
}
export async function exportWork(title, name, rows, print) {
  const [{ default: pdfMake }, { default: fonts }] = await Promise.all([
    import("pdfmake/build/pdfmake.js"),
    import("pdfmake/build/vfs_fonts.js"),
  ]);
  const pdf = pdfMake.createPdf(
    {
      info: { title },
      pageMargins: [42, 50, 42, 50],
      defaultStyle: { fontSize: 11, color: "#082339", lineHeight: 1.3 },
      footer: (i, n) => ({
        text:
          "Space Academy     /     Career Guidance                                     " +
          i +
          " of " +
          n,
        margin: [42, 12],
        fontSize: 9,
        color: "#476688",
      }),
      content: [
        {
          text: "MY PORTFOLIO",
          color: "#295aa8",
          bold: true,
          characterSpacing: 2,
        },
        { text: title, fontSize: 22, bold: true, margin: [0, 8, 0, 4] },
        { text: name, margin: [0, 0, 0, 12] },
        ...rows.flatMap(({ page, label, value, section }, i) => [
          ...(section
            ? [
                {
                  text: section,
                  bold: true,
                  fontSize: 15,
                  margin: [0, 18, 0, 4],
                },
              ]
            : []),
          ...(page && (section || page !== rows[i - 1]?.page)
            ? [
                {
                  text: "Page " + page,
                  color: "#295aa8",
                  bold: true,
                  margin: [0, 14, 0, 0],
                },
              ]
            : []),
          { text: label, bold: true, margin: [0, 10, 0, 3] },
          { text: value },
        ]),
      ],
    },
    undefined,
    undefined,
    fonts,
  );
  if (print) pdf.print();
  else pdf.download(title.replace(/[^a-zA-Z0-9]+/g, "-") + ".pdf");
}

export async function preparePhoto(file) {
  if (
    file.size > 8 * 1024 * 1024 ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  )
    throw Error("Choose a JPEG, PNG or WebP image up to 8 MB.");
  const img = await createImageBitmap(file);
  const size = Math.min(img.width, img.height),
    canvas = document.createElement("canvas");
  canvas.width = canvas.height = 384;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, 384, 384);
  ctx.drawImage(
    img,
    (img.width - size) / 2,
    (img.height - size) / 2,
    size,
    size,
    0,
    0,
    384,
    384,
  );
  img.close();
  return canvas.toDataURL("image/jpeg", 0.8);
}
