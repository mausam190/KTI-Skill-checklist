import { jsPDF } from "jspdf";
import { autoTable, type RowInput, type UserOptions } from "jspdf-autotable";
import { DOCUMENT_STYLE as theme, type ChecklistDocument } from "./checklist-document";

/** Vector text and tables keep the PDF readable and preserve rows across page breaks. */
export function buildChecklistPdf(document: ChecklistDocument, logo: Uint8Array) {
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const margin = theme.marginMm;
  const width = pdf.internal.pageSize.getWidth() - margin * 2;
  pdf.setProperties({ title: document.title, author: "KTI Health", subject: "Skills checklist" });
  pdf.addImage(logo, "PNG", margin, margin, theme.logoWidthMm, theme.logoHeightMm);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.setTextColor(theme.primary);
  const titleLines: string[] = pdf.splitTextToSize(document.title, width - theme.logoWidthMm - 6);
  pdf.text(titleLines, margin + theme.logoWidthMm + 6, margin + 6);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(theme.fontSize);
  pdf.text(document.category, margin + theme.logoWidthMm + 6, margin + 6 + titleLines.length * 6);
  let y = margin + Math.max(theme.logoHeightMm, titleLines.length * 6 + 12) + 6;

  function table(head: RowInput[], body: RowInput[], options: Partial<UserOptions> = {}) {
    autoTable(pdf, {
      startY: y, margin, tableWidth: width, theme: "grid",
      showHead: "everyPage", rowPageBreak: "avoid",
      styles: { font: "helvetica", fontSize: theme.fontSize, textColor: theme.primary, lineColor: theme.border, lineWidth: 0.2, cellPadding: 2, minCellHeight: 8, overflow: "linebreak", valign: "middle" },
      headStyles: { fillColor: theme.header, textColor: theme.primary, fontStyle: "bold" },
      head, body, ...options,
      didDrawPage: ({ cursor }) => { if (cursor) y = cursor.y + 6; },
    });
  }

  table([[{ content: "Applicant information", colSpan: 2 }]], document.applicant.map(({ label, value }) => [label, value]), { columnStyles: { 0: { cellWidth: 56, fontStyle: "bold" } } });
  table([["Certification"]], [[document.certification], [{ content: document.certificationStatus, styles: { fontStyle: "bold" } }]], { pageBreak: "avoid" });
  table([[{ content: "Proficiency scale", colSpan: 2 }]], document.scale.map(({ value, label }) => [String(value), label]), { columnStyles: { 0: { cellWidth: theme.ratingWidthMm, halign: "center", fontStyle: "bold" } } });

  for (const section of document.sections) {
    table(
      [[{ content: section.title, colSpan: 5 }], ["Skill", ...document.scale.map(({ value }) => ({ content: String(value), styles: { halign: "center" as const } }))]],
      section.skills.length ? section.skills.map((skill) => [skill.label, ...document.scale.map(({ value }) => ({
        content: skill.rating === value ? String(value) : "",
        styles: skill.rating === value ? { fillColor: theme.selected, fontStyle: "bold" as const, lineColor: theme.primary, lineWidth: 0.5 } : {},
      }))]) : [[{ content: "No skills in this section.", colSpan: 5 }]],
      { pageBreak: "avoid", columnStyles: Object.fromEntries([1, 2, 3, 4].map((column) => [column, { cellWidth: theme.ratingWidthMm, halign: "center" }])) },
    );
  }
  return pdf;
}

export async function downloadChecklistPdf(document: ChecklistDocument) {
  const response = await fetch("/images/kti-health-logo.png");
  if (!response.ok) throw new Error("The KTI Health logo could not be loaded.");
  const logo = new Uint8Array(await response.arrayBuffer());
  const pdf = buildChecklistPdf(document, logo);
  await pdf.save(`${document.slug}-skills-checklist.pdf`, { returnPromise: true });
}
