import Image from "next/image";
import type { CSSProperties } from "react";
import { DOCUMENT_STYLE, type ChecklistDocument } from "@/lib/checklist-document";

export function ChecklistDocumentView({ document, visible = false }: { document: ChecklistDocument; visible?: boolean }) {
  return (
    <article className={`checklist-print-document${visible ? " admin-document" : ""}`} aria-label="Printable checklist" style={{
      "--document-primary": DOCUMENT_STYLE.primary, "--document-header": DOCUMENT_STYLE.header,
      "--document-selected": DOCUMENT_STYLE.selected, "--document-border": DOCUMENT_STYLE.border,
      "--document-font-size": `${DOCUMENT_STYLE.fontSize}pt`, "--document-rating-width": `${DOCUMENT_STYLE.ratingWidthMm}mm`,
    } as CSSProperties}>
      <header className="document-heading">
        <Image src="/images/kti-health-logo.png" alt="KTI Health" width={165} height={104} unoptimized loading="eager" style={{ width: `${DOCUMENT_STYLE.logoWidthMm}mm`, height: `${DOCUMENT_STYLE.logoHeightMm}mm` }} />
        <div><h1>{document.title}</h1><p>{document.category}</p></div>
      </header>
      <table className="document-table document-applicant" aria-label="Applicant information">
        <colgroup><col style={{ width: "56mm" }} /><col /></colgroup>
        <thead><tr><th colSpan={2}><h2>Applicant information</h2></th></tr></thead>
        <tbody>{document.applicant.map((field) => <tr key={field.label}><th scope="row">{field.label}</th><td>{field.value}</td></tr>)}</tbody>
      </table>
      <section className="document-certification">
        <h2>Certification</h2><p>{document.certification}</p><p><strong>{document.certificationStatus}</strong></p>
      </section>
      <table className="document-table document-scale" aria-label="Proficiency scale">
        <colgroup><col style={{ width: `${DOCUMENT_STYLE.ratingWidthMm}mm` }} /><col /></colgroup>
        <thead><tr><th colSpan={2}><h2>Proficiency scale</h2></th></tr></thead>
        <tbody>{document.scale.map(({ value, label }) => <tr key={value}><th scope="row">{value}</th><td>{label}</td></tr>)}</tbody>
      </table>
      {document.sections.map((section, index) => (
        <table key={index} className="document-table document-skills" aria-label={section.title}>
          <colgroup><col />{document.scale.map(({ value }) => <col key={value} style={{ width: `${DOCUMENT_STYLE.ratingWidthMm}mm` }} />)}</colgroup>
          <thead>
            <tr><th colSpan={5}><h2>{section.title}</h2></th></tr>
            <tr><th scope="col">Skill</th>{document.scale.map(({ value }) => <th key={value} scope="col" className="document-rating">{value}</th>)}</tr>
          </thead>
          <tbody>
            {section.skills.map((skill) => <tr key={skill.id}>
              <th scope="row">{skill.label}</th>
              {document.scale.map(({ value }) => <td key={value} className={`document-rating ${skill.rating === value ? "document-selected" : ""}`} aria-label={skill.rating === value ? `Rating ${value} selected` : undefined}>{skill.rating === value ? value : ""}</td>)}
            </tr>)}
            {section.skills.length === 0 && <tr><td colSpan={5}>No skills in this section.</td></tr>}
          </tbody>
        </table>
      ))}
    </article>
  );
}
