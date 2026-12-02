export const planPdfName = "my-one-page-plan.pdf";

export async function downloadPlanPdf(studentName, prompts, plan) {
  const [{ default: pdfMake }, { default: fonts }] = await Promise.all([
    import("pdfmake/build/pdfmake.js"),
    import("pdfmake/build/vfs_fonts.js"),
  ]);

  const cells = prompts.map(({ key, label }) => ({
    stack: [
      { text: label, bold: true, fontSize: 12, color: "#06213a" },
      {
        text: plan[key]?.trim() || "Write a few sentences…",
        margin: [0, 10, 0, 0],
        color: plan[key]?.trim() ? "#005f92" : "#52677b",
      },
    ],
  }));

  const pdf = pdfMake.createPdf({
    info: { title: "My one-page plan" },
    pageSize: "A4",
    pageOrientation: "landscape",
    pageMargins: [30, 30, 30, 30],
    defaultStyle: { fontSize: 10, lineHeight: 1.3 },
    content: [{
      table: {
        widths: ["*", "*"],
        heights: [76, 165, 165],
        body: [
          [
            {
              colSpan: 2,
              fillColor: "#bd2d32",
              color: "#ffffff",
              stack: [
                { text: "My one-page plan", bold: true, fontSize: 26 },
                { text: studentName, margin: [0, 4, 0, 0], fontSize: 11 },
              ],
            },
            {},
          ],
          cells.slice(0, 2),
          cells.slice(2),
        ],
      },
      layout: {
        hLineColor: () => "#dce5ee",
        vLineColor: () => "#dce5ee",
        paddingLeft: () => 22,
        paddingRight: () => 22,
        paddingTop: () => 18,
        paddingBottom: () => 18,
      },
    }],
  }, undefined, undefined, fonts);

  await new Promise((resolve) => pdf.download(planPdfName, resolve));
}
