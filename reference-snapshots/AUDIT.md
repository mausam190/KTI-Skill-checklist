# Reference conversion audit

Date: 2026-10-25. The user confirmed permission to reuse this reference collection in the task conversation.

Source index: [RehabilityCare skills checklists](https://www.rehabilitycare.com/skills_checklists.aspx). All 70 links were discovered from the rendered index, opened in Chrome with JavaScript enabled, and scrolled to the bottom. No reference forms were filled or submitted.

## Result

- 70 matched domains updated; 0 unmatched domains; 0 unreadable pages; no new reference domains were missing locally.
- Catalog: 456 -> 766 sections; 2,280 -> 7,821 rated skills. Reference: 772 primary sections and 7,903 rated rows.
- 38 checklists retain every source-rated row. The other 32 omit 82 rows under the explicit prohibited-term rule. Six sections become empty or have prohibited headings and are omitted. Every omitted row is listed below; retained headings, labels and order match the snapshots.
- Categories now follow the source index: 50 Nurse, 6 Therapist, 14 Allied/Other. Source grouping is preserved even where a role could be classified differently clinically.
- OR Surgical was a nursing checklist locally but the reference specifies Operating Room Surgical Technologist. Its file and slug are now operating-room-surgical-technologist; the existing checklist ID is retained. The former or-surgical route is no longer generated. All other IDs and slugs remain unchanged.
- All content remains reviewStatus: draft. Source spelling, punctuation, capitalization and equipment names are preserved; no clinical modernization or approval is implied.

## Representation and documented differences

Source headings marked with the 1-4 rating columns define primary sections. All rated rows remain in their original order under those sections, except the explicit exclusions. The existing flat model has no nested-heading or supplementary-field type. 493 unrated inline headings, instructions, certification/experience fields and supplementary rows are preserved in the full-text snapshots and listed below, but are not invented as rated skills or added applicant fields. This is a documented representation limit, not an exact reproduction of every visual source grouping.

HTML layout whitespace is normalized in JSON and counted snapshot rows. Profession titles use the visible source page title, with its Skills/Skill Checklist(s), Assessment or trailing Skills suffix removed because the application supplies its own suffix. Travel Nursing has no visible title row, so its browser document title is used. The source index title and page title are both retained in the audit files. No spelling corrections are made.

The literal term filter is communication, teamwork, professionalism, adaptability, punctuality, attitude, and time management. Some matches are clinical, including lab-result reporting and speech-language assessment. They were excluded to honor the explicit no-term requirement; they are not being characterized as medically inappropriate. Exact full-source equivalence is therefore not claimed for affected checklists.

## Before and after inventory

| Old title | New title | Slug | Category before -> after | Sections before -> after | Skills before -> after | Reference skills | Excluded |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Administrative Registered Nurse | [ADMINISTRATIVE REGISTERED NURSE](https://www.rehabilitycare.com/checklists/Administrative_Registered_Nurse.html) | administrative-registered-nurse | Nurse -> Nurse | 6 -> 3 | 30 -> 49 | 49 | 0 |
| ADON/DON | [ADON OR DON](https://www.rehabilitycare.com/checklists/DON.html) | adon-don | Nurse -> Nurse | 6 -> 4 | 30 -> 35 | 35 | 0 |
| Ambulatory | [AMBULATORY](https://www.rehabilitycare.com/checklists/Ambulatory.html) | ambulatory | Nurse -> Nurse | 6 -> 23 | 30 -> 137 | 137 | 0 |
| Cardiac Echo | [Cardiac Echo](https://www.rehabilitycare.com/checklists/Cardiac_Echo.html) | cardiac-echo | Nurse -> Nurse | 6 -> 12 | 30 -> 77 | 77 | 0 |
| Cardiac Echocardiography | [Cardiac Echocardiography](https://www.rehabilitycare.com/checklists/Cardiac_Echocardiography.html) | cardiac-echocardiography | Nurse -> Nurse | 6 -> 4 | 30 -> 96 | 96 | 0 |
| Case Management Utilization | [Case Management Utilization Review](https://www.rehabilitycare.com/checklists/Case_Management_Utilization.html) | case-management-utilization | Nurse -> Nurse | 6 -> 7 | 30 -> 56 | 56 | 0 |
| Cath Lab Interventional Radiology | [Cath Lab / Interventional Radiology Nursing](https://www.rehabilitycare.com/checklists/Cath_Lab_Interventional_Radiology.html) | cath-lab-interventional-radiology | Nurse -> Nurse | 6 -> 12 | 30 -> 114 | 114 | 0 |
| Critical Care | [Critical Care](https://www.rehabilitycare.com/checklists/Critical_Care.html) | critical-care | Nurse -> Nurse | 6 -> 12 | 30 -> 204 | 207 | 3 |
| CVOR | [CVOR RN](https://www.rehabilitycare.com/checklists/CVOR.html) | cvor | Nurse -> Nurse | 6 -> 12 | 30 -> 136 | 136 | 0 |
| Dialysis Nursing | [Dialysis Nursing](https://www.rehabilitycare.com/checklists/Dialysis_Nursing.html) | dialysis-nursing | Nurse -> Nurse | 6 -> 7 | 30 -> 71 | 71 | 0 |
| Dialysis Clinical | [Dialysis RN Clinical](https://www.rehabilitycare.com/checklists/Dialysis_Clinical.html) | dialysis-clinical | Nurse -> Nurse | 6 -> 8 | 30 -> 80 | 80 | 0 |
| Emergency Department | [Emergency Department](https://www.rehabilitycare.com/checklists/Emergency_Department.html) | emergency-department | Nurse -> Nurse | 8 -> 21 | 40 -> 151 | 152 | 1 |
| Endoscopy | [Endoscopy](https://www.rehabilitycare.com/checklists/Endoscopy.html) | endoscopy | Nurse -> Nurse | 6 -> 2 | 30 -> 69 | 71 | 2 |
| Healthcare Leadership Competencies | [Healthcare Leadership Competencies](https://www.rehabilitycare.com/checklists/Healthcare_Leadership_Competencies.html) | healthcare-leadership-competencies | Nurse -> Nurse | 6 -> 6 | 30 -> 39 | 44 | 5 |
| Home Health | [Home Health](https://www.rehabilitycare.com/checklists/Home_Health.html) | home-health | Nurse -> Nurse | 8 -> 21 | 40 -> 174 | 174 | 0 |
| Hospice | [Hospice](https://www.rehabilitycare.com/checklists/Hospice.html) | hospice | Nurse -> Nurse | 6 -> 12 | 30 -> 78 | 79 | 1 |
| ICU | [ICU](https://www.rehabilitycare.com/checklists/ICU.html) | icu | Nurse -> Nurse | 8 -> 11 | 40 -> 147 | 147 | 0 |
| Infection Control | [INFECTION CONTROL](https://www.rehabilitycare.com/checklists/Infection_Control.html) | infection-control | Nurse -> Nurse | 6 -> 7 | 30 -> 47 | 47 | 0 |
| Intermediate Care | [Intermediate Care](https://www.rehabilitycare.com/checklists/Intermediate_Care.html) | intermediate-care | Nurse -> Nurse | 6 -> 12 | 30 -> 104 | 105 | 1 |
| Interventional Radiology | [Interventional Radiology RN](https://www.rehabilitycare.com/checklists/Interventional_Radiology.html) | interventional-radiology | Nurse -> Nurse | 6 -> 8 | 30 -> 84 | 84 | 0 |
| Labor and Delivery | [Labor and Delivery](https://www.rehabilitycare.com/checklists/Labor_Delivery.html) | labor-and-delivery | Nurse -> Nurse | 6 -> 16 | 30 -> 132 | 133 | 1 |
| Long Term Care | [Long Term Care](https://www.rehabilitycare.com/checklists/Long_Term_Care.html) | long-term-care | Nurse -> Nurse | 8 -> 10 | 40 -> 68 | 68 | 0 |
| Med-Surg | [Medical Surgical RN](https://www.rehabilitycare.com/checklists/medsurg.html) | med-surg | Nurse -> Nurse | 8 -> 13 | 40 -> 116 | 117 | 1 |
| Neonatal ICU (NICU) | [NICU](https://www.rehabilitycare.com/checklists/NICU.html) | neonatal-icu-nicu | Nurse -> Nurse | 6 -> 14 | 30 -> 93 | 94 | 1 |
| Nurse Practitioner | [Nurse Practitioner](https://www.rehabilitycare.com/checklists/Nurse_Practitioner.html) | nurse-practitioner | Nurse -> Nurse | 6 -> 24 | 30 -> 273 | 273 | 0 |
| OB/Labor and Delivery | [OB/Labor & Delivery](https://www.rehabilitycare.com/checklists/OB_Labor_Delivery.html) | ob-labor-and-delivery | Nurse -> Nurse | 6 -> 5 | 30 -> 84 | 85 | 1 |
| Oncology | [ONCOLOGY NURSING](https://www.rehabilitycare.com/checklists/Oncology.html) | oncology | Nurse -> Nurse | 6 -> 9 | 30 -> 176 | 176 | 0 |
| Operating Room | [Operating Room Nursing](https://www.rehabilitycare.com/checklists/OR.html) | operating-room | Nurse -> Nurse | 8 -> 25 | 40 -> 241 | 241 | 0 |
| OR Surgical | [Operating Room Surgical Technologist](https://www.rehabilitycare.com/checklists/OR_Surg.html) | operating-room-surgical-technologist | Nurse -> Nurse | 6 -> 25 | 30 -> 215 | 215 | 0 |
| PACU | [PACU](https://www.rehabilitycare.com/checklists/PACU.html) | pacu | Nurse -> Nurse | 6 -> 14 | 30 -> 101 | 102 | 1 |
| PCT | [PCT](https://www.rehabilitycare.com/checklists/PCT.html) | pct | Allied/Other -> Nurse | 6 -> 11 | 30 -> 131 | 148 | 17 |
| Patient Care Technician | [PATIENT CARE TECHNICIAN](https://www.rehabilitycare.com/checklists/Patient_Care_Technician.html) | patient-care-technician | Allied/Other -> Nurse | 6 -> 18 | 30 -> 138 | 138 | 0 |
| Pediatric Emergency Department | [Pediatric Emergency Department](https://www.rehabilitycare.com/checklists/Pediatric_ER.html) | pediatric-emergency-department | Nurse -> Nurse | 6 -> 16 | 30 -> 120 | 121 | 1 |
| Pediatrics | [Pediatric](https://www.rehabilitycare.com/checklists/Pediatric.html) | pediatrics | Nurse -> Nurse | 8 -> 15 | 40 -> 125 | 126 | 1 |
| Peri-Operative | [Peri-Operative RN](https://www.rehabilitycare.com/checklists/Perioperative.html) | peri-operative | Nurse -> Nurse | 6 -> 36 | 30 -> 408 | 408 | 0 |
| PICU | [PICU](https://www.rehabilitycare.com/checklists/PICU.html) | picu | Nurse -> Nurse | 6 -> 15 | 30 -> 130 | 131 | 1 |
| Post Partum | [Post Partum Nursery](https://www.rehabilitycare.com/checklists/Post_Partum.html) | post-partum | Nurse -> Nurse | 6 -> 9 | 30 -> 92 | 93 | 1 |
| Psychiatric Tech | [Psychiatric Tech](https://www.rehabilitycare.com/checklists/Psychiatric_Tech.html) | psychiatric-tech | Allied/Other -> Nurse | 6 -> 12 | 30 -> 102 | 103 | 1 |
| Psychiatry | [Psychiatry](https://www.rehabilitycare.com/checklists/Psychiatry.html) | psychiatry | Nurse -> Nurse | 6 -> 14 | 30 -> 126 | 127 | 1 |
| Registered Nurse (general) | [Registered Nurse](https://www.rehabilitycare.com/checklists/RN.html) | registered-nurse-general | Nurse -> Nurse | 6 -> 14 | 30 -> 164 | 164 | 0 |
| RN Appeals Writer | [RN APPEALS WRITER](https://www.rehabilitycare.com/checklists/RN_Appeals_Writer.html) | rn-appeals-writer | Nurse -> Nurse | 6 -> 2 | 30 -> 29 | 29 | 0 |
| RN Endoscopy | [RN Endoscopy](https://www.rehabilitycare.com/checklists/RN_Endoscopy.html) | rn-endoscopy | Nurse -> Nurse | 6 -> 5 | 30 -> 70 | 72 | 2 |
| RN Occupational and Employee Health | [RN Occupational and Employee Health](https://www.rehabilitycare.com/checklists/RN_Occupational.html) | rn-occupational-and-employee-health | Nurse -> Nurse | 6 -> 8 | 30 -> 59 | 59 | 0 |
| RN Supervisor | [RN SUPERVISOR](https://www.rehabilitycare.com/checklists/RN_Supervisor.html) | rn-supervisor | Nurse -> Nurse | 6 -> 4 | 30 -> 54 | 55 | 1 |
| Skilled Nursing | [Skilled Nursing](https://www.rehabilitycare.com/checklists/Skilled_Nursing.html) | skilled-nursing | Nurse -> Nurse | 6 -> 10 | 30 -> 126 | 128 | 2 |
| Telemetry | [Telemetry](https://www.rehabilitycare.com/checklists/Telemetry.html) | telemetry | Nurse -> Nurse | 8 -> 11 | 40 -> 96 | 97 | 1 |
| Telemetry/Stepdown | [Telemetry/Stepdown](https://www.rehabilitycare.com/checklists/Telemetry_Stepdown.html) | telemetry-stepdown | Nurse -> Nurse | 6 -> 10 | 30 -> 112 | 112 | 0 |
| Travel Nursing | [Travel Nursing](https://www.rehabilitycare.com/checklists/Travel_Nursing.html) | travel-nursing | Nurse -> Nurse | 6 -> 12 | 30 -> 106 | 107 | 1 |
| Urgent Care | [Urgent Care & Clinic](https://www.rehabilitycare.com/checklists/Urgent_Care.html) | urgent-care | Nurse -> Nurse | 6 -> 16 | 30 -> 209 | 209 | 0 |
| Wound Care | [Wound Care & Ostomy](https://www.rehabilitycare.com/checklists/Wound_Care.html) | wound-care | Nurse -> Nurse | 6 -> 16 | 30 -> 86 | 87 | 1 |
| Acute Rehab | [Acute Rehab](https://www.rehabilitycare.com/checklists/Acute_Rehab.html) | acute-rehab | Therapist -> Therapist | 6 -> 10 | 30 -> 97 | 97 | 0 |
| Occupational Therapist | [Occupational Therapy](https://www.rehabilitycare.com/checklists/OT.html) | occupational-therapist | Therapist -> Therapist | 8 -> 14 | 40 -> 118 | 119 | 1 |
| PT Self Assessment | [Physical Therapy](https://www.rehabilitycare.com/checklists/PT_Self.html) | pt-self-assessment | Therapist -> Therapist | 6 -> 12 | 30 -> 128 | 129 | 1 |
| Physical Therapist | [PT/PTA](https://www.rehabilitycare.com/checklists/PT_PTA.html) | physical-therapist | Therapist -> Therapist | 8 -> 7 | 40 -> 83 | 83 | 0 |
| Respiratory Therapist | [RESPIRATORY THERAPIST](https://www.rehabilitycare.com/checklists/RRT.html) | respiratory-therapist | Therapist -> Therapist | 8 -> 6 | 40 -> 165 | 165 | 0 |
| Speech-Language Pathologist | [Speech Language Pathologist](https://www.rehabilitycare.com/checklists/SLP.html) | speech-language-pathologist | Therapist -> Therapist | 8 -> 9 | 40 -> 92 | 95 | 3 |
| Medical Assistant | [Medical Assistant](https://www.rehabilitycare.com/checklists/Medical_Assistant.html) | medical-assistant | Allied/Other -> Allied/Other | 8 -> 9 | 40 -> 80 | 80 | 0 |
| Medical Laboratory | [Medical Laboratory](https://www.rehabilitycare.com/checklists/medical_laboratory.html) | medical-laboratory | Allied/Other -> Allied/Other | 6 -> 11 | 30 -> 157 | 158 | 1 |
| CNA | [CNA](https://www.rehabilitycare.com/checklists/CNA.html) | cna | Allied/Other -> Allied/Other | 8 -> 11 | 40 -> 132 | 149 | 17 |
| LPN | [LPN](https://www.rehabilitycare.com/checklists/LPN.html) | lpn | Nurse -> Allied/Other | 8 -> 2 | 40 -> 88 | 88 | 0 |
| Phlebotomy | [Phlebotomy Competency](https://www.rehabilitycare.com/checklists/Phlebotomy%20Competency%20Skills%20Checklist.html) | phlebotomy | Allied/Other -> Allied/Other | 8 -> 5 | 40 -> 35 | 35 | 0 |
| Sterile Processing Technologist | [STERILE PROCESSING TECHNOLOGIST](https://www.rehabilitycare.com/checklists/sterile_processing_tech.html) | sterile-processing-technologist | Allied/Other -> Allied/Other | 6 -> 6 | 30 -> 43 | 43 | 0 |
| Social Worker | [SOCIAL WORKER](https://www.rehabilitycare.com/checklists/social_worker.html) | social-worker | Allied/Other -> Allied/Other | 6 -> 8 | 30 -> 31 | 33 | 2 |
| Surgical Technologist | [Surgical Tech](https://www.rehabilitycare.com/checklists/surgical_tech.html) | surgical-technologist | Allied/Other -> Allied/Other | 6 -> 2 | 30 -> 138 | 138 | 0 |
| Pharmacist | [Pharmacist](https://www.rehabilitycare.com/checklists/Pharmacist.html) | pharmacist | Allied/Other -> Allied/Other | 6 -> 7 | 30 -> 164 | 164 | 0 |
| Pharmacy Technician | [Pharmacy Technician](https://www.rehabilitycare.com/checklists/Pharmacy_Technician.html) | pharmacy-technician | Allied/Other -> Allied/Other | 8 -> 4 | 40 -> 70 | 77 | 7 |
| CT Technologist | [CT Technologist](https://www.rehabilitycare.com/checklists/CT%20Technologist%20Skills%20Checklist.html) | ct-technologist | Allied/Other -> Allied/Other | 6 -> 3 | 30 -> 50 | 50 | 0 |
| Radiology Technologist | [RADIOLOGY TECHNOLOGIST](https://www.rehabilitycare.com/checklists/Radiology%20Technologist%20Annual%20Clinical%20Competency%20and%20Skills.html) | radiology-technologist | Allied/Other -> Allied/Other | 8 -> 17 | 40 -> 65 | 65 | 0 |
| EMT | [Emergency Medical Technician](https://www.rehabilitycare.com/checklists/Emergency%20Medical%20Technician.html) | emt | Allied/Other -> Allied/Other | 6 -> 1 | 30 -> 28 | 28 | 0 |
| Medical Technologist | [Medical Technologist](https://www.rehabilitycare.com/checklists/Medical_Technologist.html) | medical-technologist | Allied/Other -> Allied/Other | 6 -> 9 | 30 -> 127 | 128 | 1 |

## Pre-edit findings

All 70 local files had valid domain identities but their original authored section and skill sets differed from the reference. Their descriptions and titles were not source copies. Some local keyword matches were clinical terminology rather than behavior. The four group mismatches were PCT, Patient Care Technician and Psychiatric Tech (Allied/Other -> Nurse), and LPN (Nurse -> Allied/Other). The loader test still expected only 18 files; several browser tests asserted obsolete section names.

| Checklist | Existing term matches | Category mismatch | Reference primary sections | Local sections before | Local skills before |
| --- | ---: | --- | ---: | ---: | ---: |
| Administrative Registered Nurse | 1 | No | 3 | 6 | 30 |
| ADON/DON | 0 | No | 4 | 6 | 30 |
| Ambulatory | 0 | No | 23 | 6 | 30 |
| Cardiac Echo | 1 | No | 12 | 6 | 30 |
| Cardiac Echocardiography | 1 | No | 4 | 6 | 30 |
| Case Management Utilization | 1 | No | 7 | 6 | 30 |
| Cath Lab Interventional Radiology | 1 | No | 12 | 6 | 30 |
| Critical Care | 2 | No | 12 | 6 | 30 |
| CVOR | 0 | No | 12 | 6 | 30 |
| Dialysis Nursing | 1 | No | 7 | 6 | 30 |
| Dialysis Clinical | 0 | No | 8 | 6 | 30 |
| Emergency Department | 2 | No | 21 | 8 | 40 |
| Endoscopy | 0 | No | 2 | 6 | 30 |
| Healthcare Leadership Competencies | 1 | No | 7 | 6 | 30 |
| Home Health | 0 | No | 21 | 8 | 40 |
| Hospice | 1 | No | 12 | 6 | 30 |
| ICU | 4 | No | 11 | 8 | 40 |
| Infection Control | 1 | No | 7 | 6 | 30 |
| Intermediate Care | 0 | No | 12 | 6 | 30 |
| Interventional Radiology | 0 | No | 8 | 6 | 30 |
| Labor and Delivery | 0 | No | 16 | 6 | 30 |
| Long Term Care | 3 | No | 10 | 8 | 40 |
| Med-Surg | 0 | No | 13 | 8 | 40 |
| Neonatal ICU (NICU) | 0 | No | 14 | 6 | 30 |
| Nurse Practitioner | 2 | No | 24 | 6 | 30 |
| OB/Labor and Delivery | 0 | No | 5 | 6 | 30 |
| Oncology | 0 | No | 9 | 6 | 30 |
| Operating Room | 3 | No | 25 | 8 | 40 |
| OR Surgical | 0 | No | 25 | 6 | 30 |
| PACU | 0 | No | 14 | 6 | 30 |
| PCT | 1 | Allied/Other -> Nurse | 12 | 6 | 30 |
| Patient Care Technician | 1 | Allied/Other -> Nurse | 18 | 6 | 30 |
| Pediatric Emergency Department | 0 | No | 16 | 6 | 30 |
| Pediatrics | 2 | No | 15 | 8 | 40 |
| Peri-Operative | 0 | No | 36 | 6 | 30 |
| PICU | 0 | No | 15 | 6 | 30 |
| Post Partum | 1 | No | 9 | 6 | 30 |
| Psychiatric Tech | 0 | Allied/Other -> Nurse | 12 | 6 | 30 |
| Psychiatry | 1 | No | 14 | 6 | 30 |
| Registered Nurse (general) | 0 | No | 14 | 6 | 30 |
| RN Appeals Writer | 0 | No | 2 | 6 | 30 |
| RN Endoscopy | 0 | No | 5 | 6 | 30 |
| RN Occupational and Employee Health | 1 | No | 8 | 6 | 30 |
| RN Supervisor | 0 | No | 4 | 6 | 30 |
| Skilled Nursing | 0 | No | 10 | 6 | 30 |
| Telemetry | 0 | No | 11 | 8 | 40 |
| Telemetry/Stepdown | 0 | No | 10 | 6 | 30 |
| Travel Nursing | 2 | No | 12 | 6 | 30 |
| Urgent Care | 0 | No | 16 | 6 | 30 |
| Wound Care | 0 | No | 16 | 6 | 30 |
| Acute Rehab | 2 | No | 10 | 6 | 30 |
| Occupational Therapist | 0 | No | 14 | 8 | 40 |
| PT Self Assessment | 1 | No | 12 | 6 | 30 |
| Physical Therapist | 1 | No | 7 | 8 | 40 |
| Respiratory Therapist | 1 | No | 6 | 8 | 40 |
| Speech-Language Pathologist | 15 | No | 9 | 8 | 40 |
| Medical Assistant | 2 | No | 9 | 8 | 40 |
| Medical Laboratory | 0 | No | 11 | 6 | 30 |
| CNA | 1 | No | 12 | 8 | 40 |
| LPN | 1 | Nurse -> Allied/Other | 2 | 8 | 40 |
| Phlebotomy | 2 | No | 5 | 8 | 40 |
| Sterile Processing Technologist | 0 | No | 6 | 6 | 30 |
| Social Worker | 1 | No | 10 | 6 | 30 |
| Surgical Technologist | 0 | No | 2 | 6 | 30 |
| Pharmacist | 0 | No | 7 | 6 | 30 |
| Pharmacy Technician | 1 | No | 5 | 8 | 40 |
| CT Technologist | 2 | No | 3 | 6 | 30 |
| Radiology Technologist | 2 | No | 17 | 8 | 40 |
| EMT | 1 | No | 1 | 6 | 30 |
| Medical Technologist | 0 | No | 9 | 6 | 30 |

## Explicit rated-row exclusions

Source row numbers below are zero-based indices of rendered HTML table rows, for reproducible lookup. Full source text remains in each snapshot.

| Checklist | Source row | Section | Source label | Reason |
| --- | ---: | --- | --- | --- |
| critical-care | 27 | General Skills | Effective communication | Skill label matches the requested prohibited-term filter |
| critical-care | 28 | General Skills | Interpretation & communication of lab values | Skill label matches the requested prohibited-term filter |
| critical-care | 216 | Tele-ICU (ICU-E) | Communication | Skill label matches the requested prohibited-term filter |
| emergency-department | 165 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation and Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| endoscopy | 41 | Procedures | Effective communication | Skill label matches the requested prohibited-term filter |
| endoscopy | 42 | Procedures | Interpretation & communication of lab values | Skill label matches the requested prohibited-term filter |
| healthcare-leadership-competencies | 19 | COMMUNICATION SKILLS | Sensitive to what is correct behavior when communicating with diverse cultures, internal, and external | Section heading matches the requested prohibited-term filter |
| healthcare-leadership-competencies | 20 | COMMUNICATION SKILLS | Communicate organizational mission, vision, objectives, and priorities | Section heading matches the requested prohibited-term filter |
| healthcare-leadership-competencies | 21 | COMMUNICATION SKILLS | Prepare and deliver business communications, including meeting agendas, presentations, business reports, and project communications plans | Section heading matches the requested prohibited-term filter |
| healthcare-leadership-competencies | 22 | COMMUNICATION SKILLS | Present results of data analysis to decision makers | Section heading matches the requested prohibited-term filter |
| healthcare-leadership-competencies | 23 | COMMUNICATION SKILLS | Provide and receive constructive feedback | Section heading matches the requested prohibited-term filter |
| hospice | 92 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation and Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| intermediate-care | 109 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation and Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| labor-and-delivery | 142 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation and Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| med-surg | 130 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation and Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| neonatal-icu-nicu | 110 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation and Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| ob-labor-and-delivery | 16 | PATIENT RIGHTS | Meets patient and families needs regarding communication, including interpreter services | Skill label matches the requested prohibited-term filter |
| pacu | 107 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation and Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| pct | 16 | Patient Rights | Meets patient and families needs regarding communication, including interpreter services | Skill label matches the requested prohibited-term filter |
| pct | 154 | Communication | Using Appropriate Abbreviations | Section heading matches the requested prohibited-term filter |
| pct | 155 | Communication | Identifying UnusuaI Patient Incidents that Require Reporting | Section heading matches the requested prohibited-term filter |
| pct | 156 | Communication | Reinforcing RN Teaching With Patient | Section heading matches the requested prohibited-term filter |
| pct | 157 | Communication | Selecting and Using Forms Appropriately | Section heading matches the requested prohibited-term filter |
| pct | 158 | Communication | Using Alternate Communication Tools /Devices | Section heading matches the requested prohibited-term filter |
| pct | 160 | Communication | Changes in Patient Condition | Section heading matches the requested prohibited-term filter |
| pct | 161 | Communication | Patient Needs, Complaints and Concerns | Section heading matches the requested prohibited-term filter |
| pct | 162 | Communication | Unusual Incidents | Section heading matches the requested prohibited-term filter |
| pct | 164 | Communication | Vital Signs | Section heading matches the requested prohibited-term filter |
| pct | 165 | Communication | Bathing /Hygiene | Section heading matches the requested prohibited-term filter |
| pct | 166 | Communication | Turning and Repositioning | Section heading matches the requested prohibited-term filter |
| pct | 167 | Communication | Ambulation and Activity | Section heading matches the requested prohibited-term filter |
| pct | 168 | Communication | Diet intake, Calorie Count | Section heading matches the requested prohibited-term filter |
| pct | 169 | Communication | Bowel Movements | Section heading matches the requested prohibited-term filter |
| pct | 171 | Communication | Shift Volumes and Totals | Section heading matches the requested prohibited-term filter |
| pct | 172 | Communication | Marking and /or Measuring Amount of Urine, Gastric Fluid, NG Drainage, Emesis, Diarrhea | Section heading matches the requested prohibited-term filter |
| pediatric-emergency-department | 129 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation and Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| pediatrics | 134 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation and Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| picu | 139 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation and Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| post-partum | 95 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation and Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| psychiatric-tech | 78 | Certified "Management of Assultive Behavior" | Therapeutic Communication | Skill label matches the requested prohibited-term filter |
| psychiatry | 81 | INTERVENTIONS / THERAPIES | THERAPEUTIC COMMUNICATION | Skill label matches the requested prohibited-term filter |
| rn-endoscopy | 41 | Procedures | Effective communication | Skill label matches the requested prohibited-term filter |
| rn-endoscopy | 42 | Procedures | Interpretation & communication of lab values | Skill label matches the requested prohibited-term filter |
| rn-supervisor | 41 | Understanding of health care economics and health care policies as it applies to delivery of patient care | Promotion of interdepartmental communication | Skill label matches the requested prohibited-term filter |
| skilled-nursing | 25 | General Skills | Effective communication | Skill label matches the requested prohibited-term filter |
| skilled-nursing | 27 | General Skills | Interpretation & communication of lab values | Skill label matches the requested prohibited-term filter |
| telemetry | 109 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation and Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| travel-nursing | 111 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation and Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| wound-care | 91 | PROFESSIONAL KNOWLEDGE AND SKILLS | Interpretation & Communication of Lab Values | Skill label matches the requested prohibited-term filter |
| occupational-therapist | 129 | General Skills | Effective communication | Skill label matches the requested prohibited-term filter |
| pt-self-assessment | 138 | General Skills | Effective communication | Skill label matches the requested prohibited-term filter |
| speech-language-pathologist | 50 | Assessment Tools | Rehab Institute of Chicago evaluation of communication | Skill label matches the requested prohibited-term filter |
| speech-language-pathologist | 77 | Treatment - cont. | Total communication | Skill label matches the requested prohibited-term filter |
| speech-language-pathologist | 101 | General Skills | Effective communication | Skill label matches the requested prohibited-term filter |
| medical-laboratory | 170 | National Patient Safety Goals | Effective communication | Skill label matches the requested prohibited-term filter |
| cna | 16 | Patient Rights | "Meets patient and families needs regarding communication, including interpreter services" | Skill label matches the requested prohibited-term filter |
| cna | 154 | Communication | Using Appropriate Abbreviations | Section heading matches the requested prohibited-term filter |
| cna | 155 | Communication | Identifying UnusuaI Patient Incidents that Require Reporting | Section heading matches the requested prohibited-term filter |
| cna | 156 | Communication | Reinforcing RN Teaching With Patient | Section heading matches the requested prohibited-term filter |
| cna | 157 | Communication | Selecting and Using Forms Appropriately | Section heading matches the requested prohibited-term filter |
| cna | 158 | Communication | Using Alternate Communication Tools /Devices | Section heading matches the requested prohibited-term filter |
| cna | 160 | Communication | Changes in Patient Condition | Section heading matches the requested prohibited-term filter |
| cna | 161 | Communication | Patient Needs, Complaints and Concerns | Section heading matches the requested prohibited-term filter |
| cna | 162 | Communication | Unusual Incidents | Section heading matches the requested prohibited-term filter |
| cna | 164 | Communication | Vital Signs | Section heading matches the requested prohibited-term filter |
| cna | 165 | Communication | Bathing /Hygiene | Section heading matches the requested prohibited-term filter |
| cna | 166 | Communication | Turning and Repositioning | Section heading matches the requested prohibited-term filter |
| cna | 167 | Communication | Ambulation and Activity | Section heading matches the requested prohibited-term filter |
| cna | 168 | Communication | Diet intake, Calorie Count | Section heading matches the requested prohibited-term filter |
| cna | 169 | Communication | Bowel Movements | Section heading matches the requested prohibited-term filter |
| cna | 171 | Communication | Shift Volumes and Totals | Section heading matches the requested prohibited-term filter |
| cna | 172 | Communication | Marking and /or Measuring Amount of Urine, Gastric Fluid, NG Drainage, Emesis, Diarrhea | Section heading matches the requested prohibited-term filter |
| social-worker | 13 | Knowledge of Assessment Process | Psychosocial assessment (social history, living situation, career, hobbies, support systems, decision making, communication difficulties, flexibility, prolonged mental illness / emotional Problems, lack of community / caregiver support, family discord, ability to deal with loss) | Skill label matches the requested prohibited-term filter |
| social-worker | 15 | Communication Abilities | Develop and maintain communication with people on complex matters, issues and ideas, and/or in complex situations | Section heading matches the requested prohibited-term filter |
| pharmacy-technician | 13 | SKILL: Communication | Organize written and oral communication in a logical manner | Section heading matches the requested prohibited-term filter |
| pharmacy-technician | 14 | SKILL: Communication | Question other health care professionals to collect pertinent patient information | Section heading matches the requested prohibited-term filter |
| pharmacy-technician | 15 | SKILL: Communication | Communicate appropriately with the level of understanding of one's audience | Section heading matches the requested prohibited-term filter |
| pharmacy-technician | 16 | SKILL: Communication | Use good listening skills in all aspects of job | Section heading matches the requested prohibited-term filter |
| pharmacy-technician | 17 | SKILL: Communication | Interested in improving self and asks questions | Section heading matches the requested prohibited-term filter |
| pharmacy-technician | 18 | SKILL: Communication | Other by site: | Section heading matches the requested prohibited-term filter |
| pharmacy-technician | 19 | SKILL: Communication | Other by site: | Section heading matches the requested prohibited-term filter |
| medical-technologist | 87 | Phlebotomy | Communication Skills | Skill label matches the requested prohibited-term filter |

## Unrated content retained only in snapshots

| Checklist | Source row | Text | Reason |
| --- | ---: | --- | --- |
| cardiac-echo | 92 | CERTIFICATIONS | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cardiac-echo | 93 | Registered Diagnostic Cardiac Sonograp YES NO | Unrated source field or supplementary content; not a proficiency skill |
| cardiac-echo | 94 | Registered Cardiac Sonographer (RCS) YES NO | Unrated source field or supplementary content; not a proficiency skill |
| cardiac-echo | 95 | BLS YES NO | Unrated source field or supplementary content; not a proficiency skill |
| case-management-utilization | 75 | EMR Conversion YES NO | Supplementary source field after the final rated skill; no rating widget |
| case-management-utilization | 76 | YES NO | Supplementary source field after the final rated skill; no rating widget |
| case-management-utilization | 77 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| case-management-utilization | 78 | BLS | Supplementary source field after the final rated skill; no rating widget |
| case-management-utilization | 79 | Certified Case Manager (CCM) | Supplementary source field after the final rated skill; no rating widget |
| case-management-utilization | 80 | Accredited Case Manager (ACM) | Supplementary source field after the final rated skill; no rating widget |
| case-management-utilization | 81 | Certified Disability Management Specialist (CDMS) | Supplementary source field after the final rated skill; no rating widget |
| case-management-utilization | 82 | Certified Clinical Documentation Specialist (CDMS) | Supplementary source field after the final rated skill; no rating widget |
| case-management-utilization | 83 | ACLS | Supplementary source field after the final rated skill; no rating widget |
| case-management-utilization | 84 | Other: Please note any ICD 10 training | Supplementary source field after the final rated skill; no rating widget |
| case-management-utilization | 85 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| cath-lab-interventional-radiology | 129 | EMR Conversion YES NO | Unrated source field or supplementary content; not a proficiency skill |
| cath-lab-interventional-radiology | 130 | CERTIFICATIONS Expiry Date : | Unrated source field or supplementary content; not a proficiency skill |
| cath-lab-interventional-radiology | 131 | BLS | Unrated source field or supplementary content; not a proficiency skill |
| cath-lab-interventional-radiology | 132 | ACLS | Unrated source field or supplementary content; not a proficiency skill |
| cath-lab-interventional-radiology | 133 | PALS | Unrated source field or supplementary content; not a proficiency skill |
| cath-lab-interventional-radiology | 134 | CCRN | Unrated source field or supplementary content; not a proficiency skill |
| cath-lab-interventional-radiology | 135 | Telemetry Certificate | Unrated source field or supplementary content; not a proficiency skill |
| cath-lab-interventional-radiology | 136 | Arrhythmia Course | Unrated source field or supplementary content; not a proficiency skill |
| cath-lab-interventional-radiology | 137 | Other: Specify | Unrated source field or supplementary content; not a proficiency skill |
| critical-care | 48 | Assist with Insertion & Management of: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 55 | Maintenance & Management of: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 62 | Care of Patients with: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 79 | Medication Administration: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 90 | Airway Management, Care & Maintenance of: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 96 | Ventilator Management: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 102 | Care of Patient with: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 116 | Medication Administration: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 130 | Intracranial/Cerebral Perfusion Pressure Monitoring (ICP/CPP) via: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 133 | Care of Patients with: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 146 | Medication Administration: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 159 | Burns: Calculation of Total Body Surface Area (BSA): | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 174 | Care of Patients with: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 183 | Medication Administration: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 193 | Care of Patient with: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| critical-care | 246 | Please list any Additional Skills: | Supplementary source field after the final rated skill; no rating widget |
| critical-care | 251 | Additional training: | Supplementary source field after the final rated skill; no rating widget |
| critical-care | 256 | Additional equipment: | Supplementary source field after the final rated skill; no rating widget |
| dialysis-nursing | 90 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| dialysis-nursing | 91 | BLS | Supplementary source field after the final rated skill; no rating widget |
| dialysis-nursing | 92 | CNRN | Supplementary source field after the final rated skill; no rating widget |
| dialysis-nursing | 93 | ACLS | Supplementary source field after the final rated skill; no rating widget |
| dialysis-nursing | 94 | CCRN | Supplementary source field after the final rated skill; no rating widget |
| dialysis-nursing | 95 | Other: | Supplementary source field after the final rated skill; no rating widget |
| dialysis-clinical | 15 | Care of Patient with: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| emergency-department | 185 | EMR Conversion YES NO | Supplementary source field after the final rated skill; no rating widget |
| emergency-department | 186 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| emergency-department | 187 | BLS | Supplementary source field after the final rated skill; no rating widget |
| emergency-department | 188 | ACLS | Supplementary source field after the final rated skill; no rating widget |
| emergency-department | 189 | PALS | Supplementary source field after the final rated skill; no rating widget |
| emergency-department | 190 | PEARS | Supplementary source field after the final rated skill; no rating widget |
| emergency-department | 191 | TNCC | Supplementary source field after the final rated skill; no rating widget |
| emergency-department | 192 | ENPC | Supplementary source field after the final rated skill; no rating widget |
| emergency-department | 193 | CEN | Supplementary source field after the final rated skill; no rating widget |
| emergency-department | 194 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| emergency-department | 195 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| endoscopy | 53 | Administer Conscious Sedation | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| endoscopy | 60 | Pre Procedure | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| endoscopy | 67 | Post Procedure | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| healthcare-leadership-competencies | 63 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| healthcare-leadership-competencies | 64 | ACHE Fellow Status | Supplementary source field after the final rated skill; no rating widget |
| healthcare-leadership-competencies | 65 | Nurse Executive | Supplementary source field after the final rated skill; no rating widget |
| healthcare-leadership-competencies | 66 | Nurse Executive, Advanced | Supplementary source field after the final rated skill; no rating widget |
| healthcare-leadership-competencies | 67 | Other (type): | Supplementary source field after the final rated skill; no rating widget |
| healthcare-leadership-competencies | 68 | Other (type): | Supplementary source field after the final rated skill; no rating widget |
| home-health | 198 | EMR Conversion YES NO | Unrated source field or supplementary content; not a proficiency skill |
| home-health | 208 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| home-health | 209 | BLS | Supplementary source field after the final rated skill; no rating widget |
| home-health | 210 | ACLS | Supplementary source field after the final rated skill; no rating widget |
| home-health | 211 | PALS | Supplementary source field after the final rated skill; no rating widget |
| home-health | 214 | IV Certification | Supplementary source field after the final rated skill; no rating widget |
| hospice | 103 | EMR Conversion YES NO | Supplementary source field after the final rated skill; no rating widget |
| hospice | 104 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| hospice | 105 | BLS | Supplementary source field after the final rated skill; no rating widget |
| hospice | 106 | CHPN | Supplementary source field after the final rated skill; no rating widget |
| hospice | 107 | ACHPN | Supplementary source field after the final rated skill; no rating widget |
| hospice | 108 | CHPPN | Supplementary source field after the final rated skill; no rating widget |
| hospice | 109 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| hospice | 110 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| interventional-radiology | 104 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| interventional-radiology | 105 | ACLS | Supplementary source field after the final rated skill; no rating widget |
| interventional-radiology | 106 | BCLS | Supplementary source field after the final rated skill; no rating widget |
| interventional-radiology | 107 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| labor-and-delivery | 152 | EMR Conversion YES NO | Unrated source field or supplementary content; not a proficiency skill |
| labor-and-delivery | 162 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| labor-and-delivery | 163 | BLS | Supplementary source field after the final rated skill; no rating widget |
| labor-and-delivery | 164 | NRP | Supplementary source field after the final rated skill; no rating widget |
| labor-and-delivery | 165 | S.T.A.B.L.E. | Supplementary source field after the final rated skill; no rating widget |
| labor-and-delivery | 166 | ACLS | Supplementary source field after the final rated skill; no rating widget |
| labor-and-delivery | 167 | AWHONN FHM Intermediate | Supplementary source field after the final rated skill; no rating widget |
| labor-and-delivery | 168 | AWHONN FHM Advanced | Supplementary source field after the final rated skill; no rating widget |
| labor-and-delivery | 169 | NCC - EFM | Supplementary source field after the final rated skill; no rating widget |
| labor-and-delivery | 170 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| med-surg | 142 | EMR Conversion YES NO | Supplementary source field after the final rated skill; no rating widget |
| med-surg | 143 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| med-surg | 144 | BLS | Supplementary source field after the final rated skill; no rating widget |
| med-surg | 145 | ACLS | Supplementary source field after the final rated skill; no rating widget |
| med-surg | 146 | Telemetry Certificate | Supplementary source field after the final rated skill; no rating widget |
| med-surg | 147 | ONS Chemo/Biotherapy Certification | Supplementary source field after the final rated skill; no rating widget |
| med-surg | 148 | Other Chemo Certification | Supplementary source field after the final rated skill; no rating widget |
| med-surg | 149 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| med-surg | 150 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| neonatal-icu-nicu | 120 | EMR Conversion YES NO | Supplementary source field after the final rated skill; no rating widget |
| neonatal-icu-nicu | 121 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| neonatal-icu-nicu | 122 | BLS | Supplementary source field after the final rated skill; no rating widget |
| neonatal-icu-nicu | 123 | NRP | Supplementary source field after the final rated skill; no rating widget |
| neonatal-icu-nicu | 124 | PALS | Supplementary source field after the final rated skill; no rating widget |
| neonatal-icu-nicu | 125 | S.T.A.B.L.E | Supplementary source field after the final rated skill; no rating widget |
| neonatal-icu-nicu | 126 | NCC Certification - RNC-NIC | Supplementary source field after the final rated skill; no rating widget |
| neonatal-icu-nicu | 127 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| neonatal-icu-nicu | 128 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 72 | Pneumonia: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| nurse-practitioner | 75 | Sinusitis: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| nurse-practitioner | 253 | Knowledge of potential adverse reactions: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| nurse-practitioner | 312 | Please list any Additional Skills: | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 313 | 1 | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 314 | 2 | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 315 | 3 | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 316 | 4 | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 317 | Additional training: | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 318 | 1 | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 319 | 2 | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 320 | 3 | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 321 | 4 | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 322 | Additional equipment: | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 323 | 1 | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 324 | 2 | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 325 | 3 | Supplementary source field after the final rated skill; no rating widget |
| nurse-practitioner | 326 | 4 | Supplementary source field after the final rated skill; no rating widget |
| ob-labor-and-delivery | 44 | Procedures for the following: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| operating-room | 148 | PEDIATRICS | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| operating-room | 279 | EMR Conversion YES NO | Supplementary source field after the final rated skill; no rating widget |
| operating-room | 280 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| operating-room | 281 | BLS | Supplementary source field after the final rated skill; no rating widget |
| operating-room | 282 | NRP | Supplementary source field after the final rated skill; no rating widget |
| operating-room | 283 | PALS | Supplementary source field after the final rated skill; no rating widget |
| operating-room | 284 | Certified Nurse Operating Room | Supplementary source field after the final rated skill; no rating widget |
| operating-room | 285 | Registered Nurse First Assist | Supplementary source field after the final rated skill; no rating widget |
| operating-room | 286 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| operating-room-surgical-technologist | 126 | If no PEDIATRICS Experience, skip to EQUIPMENT section | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| operating-room-surgical-technologist | 225 | List Types | Unrated source field or supplementary content; not a proficiency skill |
| operating-room-surgical-technologist | 229 | List Types | Unrated source field or supplementary content; not a proficiency skill |
| operating-room-surgical-technologist | 246 | EMR Conversion YES NO | Unrated source field or supplementary content; not a proficiency skill |
| operating-room-surgical-technologist | 247 | CERTIFICATIONS Expiry Date : | Unrated source field or supplementary content; not a proficiency skill |
| operating-room-surgical-technologist | 248 | BLS | Unrated source field or supplementary content; not a proficiency skill |
| operating-room-surgical-technologist | 249 | Certified Surgical Technologist (CST) | Unrated source field or supplementary content; not a proficiency skill |
| operating-room-surgical-technologist | 250 | Certified Sterile Processing Technologist (CSPT) | Unrated source field or supplementary content; not a proficiency skill |
| operating-room-surgical-technologist | 251 | Other: Specify | Unrated source field or supplementary content; not a proficiency skill |
| pacu | 119 | EMR Conversion YES NO | Unrated source field or supplementary content; not a proficiency skill |
| pacu | 120 | CERTIFICATIONS Expiry Date : | Unrated source field or supplementary content; not a proficiency skill |
| pacu | 121 | BLS | Unrated source field or supplementary content; not a proficiency skill |
| pacu | 122 | ACLS | Unrated source field or supplementary content; not a proficiency skill |
| pacu | 123 | PALS | Unrated source field or supplementary content; not a proficiency skill |
| pacu | 124 | Certification: CAPA or CPAN | Unrated source field or supplementary content; not a proficiency skill |
| pacu | 125 | Other: Specify | Unrated source field or supplementary content; not a proficiency skill |
| pacu | 126 | Other: Specify | Unrated source field or supplementary content; not a proficiency skill |
| pct | 19 | Obtaining and Recording | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 32 | Use of Electronic VS equipment: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 36 | Scale Use: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 40 | GI /GU | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 44 | Administering Enemas: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 67 | Collecting Urine: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 73 | Bathing /Daisy Hygiene: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 81 | Use of Pressure and Friction Reduction Devices: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 97 | Proper use of Specific Barrier, Methods: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 127 | Applicationof Restraints: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 132 | New Admissions and Transfers: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 135 | Post-op Patients: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 140 | Maintaining 02 Therapy: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 144 | Preparation For and Transfer to SNF: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 150 | Removing /Replacing: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 159 | Communicating to RN: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 163 | Recording and Reporting: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pct | 170 | 1 & 0: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pediatric-emergency-department | 149 | Certificate Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| pediatric-emergency-department | 150 | BLS | Supplementary source field after the final rated skill; no rating widget |
| pediatric-emergency-department | 151 | PALS | Supplementary source field after the final rated skill; no rating widget |
| pediatric-emergency-department | 152 | PEARS | Supplementary source field after the final rated skill; no rating widget |
| pediatric-emergency-department | 153 | ACLS | Supplementary source field after the final rated skill; no rating widget |
| pediatric-emergency-department | 154 | TNCC | Supplementary source field after the final rated skill; no rating widget |
| pediatric-emergency-department | 155 | ENPC | Supplementary source field after the final rated skill; no rating widget |
| pediatric-emergency-department | 156 | CEN | Supplementary source field after the final rated skill; no rating widget |
| pediatric-emergency-department | 157 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| pediatric-emergency-department | 158 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| pediatrics | 153 | Certifications PROFESSIONAL KNOWLEDGE AND SKILLS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| pediatrics | 154 | BLS | Supplementary source field after the final rated skill; no rating widget |
| pediatrics | 155 | PALS | Supplementary source field after the final rated skill; no rating widget |
| pediatrics | 156 | CPHON | Supplementary source field after the final rated skill; no rating widget |
| pediatrics | 157 | Chemo Certification: Specify | Supplementary source field after the final rated skill; no rating widget |
| pediatrics | 158 | PICC Certification: Specify | Supplementary source field after the final rated skill; no rating widget |
| pediatrics | 159 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| pediatrics | 160 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| picu | 158 | EMR Conversion YES NO | Supplementary source field after the final rated skill; no rating widget |
| picu | 159 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| picu | 160 | BLS | Supplementary source field after the final rated skill; no rating widget |
| picu | 161 | PALS | Supplementary source field after the final rated skill; no rating widget |
| picu | 162 | ACLS | Supplementary source field after the final rated skill; no rating widget |
| picu | 163 | PEARS | Supplementary source field after the final rated skill; no rating widget |
| picu | 164 | ENPC | Supplementary source field after the final rated skill; no rating widget |
| picu | 165 | CEN | Supplementary source field after the final rated skill; no rating widget |
| picu | 166 | TNCC | Supplementary source field after the final rated skill; no rating widget |
| picu | 167 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| picu | 168 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| post-partum | 114 | EMR Conversion YES NO | Supplementary source field after the final rated skill; no rating widget |
| post-partum | 115 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| post-partum | 116 | BLS | Supplementary source field after the final rated skill; no rating widget |
| post-partum | 117 | NRP | Supplementary source field after the final rated skill; no rating widget |
| post-partum | 118 | AWHONN FHM - Intermediate | Supplementary source field after the final rated skill; no rating widget |
| post-partum | 119 | AWHONN FHM - Advanced | Supplementary source field after the final rated skill; no rating widget |
| post-partum | 120 | Lactation Consultant - IBCLC | Supplementary source field after the final rated skill; no rating widget |
| post-partum | 121 | S.T.A.B.L.E | Supplementary source field after the final rated skill; no rating widget |
| post-partum | 122 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| post-partum | 123 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| post-partum | 124 | FHM - Other Specify | Supplementary source field after the final rated skill; no rating widget |
| psychiatric-tech | 117 | Years of Experience Continuum of Care Settings Hospital Settings Years | Unrated source field or supplementary content; not a proficiency skill |
| psychiatric-tech | 118 | Med-Psych Unit | Unrated source field or supplementary content; not a proficiency skill |
| psychiatric-tech | 119 | Transitional Care Hospital | Unrated source field or supplementary content; not a proficiency skill |
| psychiatric-tech | 120 | Freestanding Psych Hospital | Unrated source field or supplementary content; not a proficiency skill |
| psychiatric-tech | 121 | Community-Based Hospital | Unrated source field or supplementary content; not a proficiency skill |
| psychiatric-tech | 122 | Subacute Care Units | Unrated source field or supplementary content; not a proficiency skill |
| psychiatric-tech | 123 | Long-Term Care Facilities | Unrated source field or supplementary content; not a proficiency skill |
| psychiatric-tech | 124 | Community Mental Health Services Years | Unrated source field or supplementary content; not a proficiency skill |
| psychiatric-tech | 125 | Emergency Clinic | Unrated source field or supplementary content; not a proficiency skill |
| psychiatric-tech | 126 | Day Treatment Programs | Unrated source field or supplementary content; not a proficiency skill |
| psychiatric-tech | 127 | Residential Programs | Unrated source field or supplementary content; not a proficiency skill |
| psychiatric-tech | 128 | Home Care | Unrated source field or supplementary content; not a proficiency skill |
| psychiatric-tech | 129 | Aftercare/Rehab Clinic | Unrated source field or supplementary content; not a proficiency skill |
| psychiatric-tech | 130 | Corrections/ Prison | Unrated source field or supplementary content; not a proficiency skill |
| skilled-nursing | 48 | Medication Administration | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| skilled-nursing | 63 | Care of Patient with: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| skilled-nursing | 68 | Use & Administration of: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| skilled-nursing | 75 | Care of Patient with: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| skilled-nursing | 84 | Use & Administration of: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| skilled-nursing | 96 | Care of Patient with: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| skilled-nursing | 102 | Use & Administration of: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| skilled-nursing | 114 | Care of Patient with: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| skilled-nursing | 128 | Care of Patient with: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| skilled-nursing | 159 | Please list any Additional Skills: | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 160 | 1 | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 161 | 2 | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 162 | 3 | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 163 | 4 | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 164 | Additional training: | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 165 | 1 | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 166 | 2 | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 167 | 3 | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 168 | 4 | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 169 | Additional equipment: | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 170 | 1 | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 171 | 2 | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 172 | 3 | Supplementary source field after the final rated skill; no rating widget |
| skilled-nursing | 173 | 4 | Supplementary source field after the final rated skill; no rating widget |
| telemetry | 120 | EMR Conversion YES NO | Supplementary source field after the final rated skill; no rating widget |
| telemetry | 121 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| telemetry | 122 | BLS | Supplementary source field after the final rated skill; no rating widget |
| telemetry | 123 | ACLS | Supplementary source field after the final rated skill; no rating widget |
| telemetry | 124 | PALS | Supplementary source field after the final rated skill; no rating widget |
| telemetry | 125 | PCCN | Supplementary source field after the final rated skill; no rating widget |
| telemetry | 126 | CCRN | Supplementary source field after the final rated skill; no rating widget |
| telemetry | 127 | Critical Care Course | Supplementary source field after the final rated skill; no rating widget |
| telemetry | 128 | Telemetry Certificate/Course | Supplementary source field after the final rated skill; no rating widget |
| telemetry | 129 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| telemetry | 130 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| telemetry-stepdown | 84 | Administration of : | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| travel-nursing | 131 | EMR Conversion YES NO | Supplementary source field after the final rated skill; no rating widget |
| travel-nursing | 132 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| travel-nursing | 133 | BLS | Supplementary source field after the final rated skill; no rating widget |
| travel-nursing | 134 | ACLS | Supplementary source field after the final rated skill; no rating widget |
| travel-nursing | 135 | PALS | Supplementary source field after the final rated skill; no rating widget |
| travel-nursing | 136 | PCCN | Supplementary source field after the final rated skill; no rating widget |
| travel-nursing | 137 | CCRN | Supplementary source field after the final rated skill; no rating widget |
| travel-nursing | 138 | Critical Care Course | Supplementary source field after the final rated skill; no rating widget |
| travel-nursing | 139 | Telemetry Certificate/Course | Supplementary source field after the final rated skill; no rating widget |
| travel-nursing | 140 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| travel-nursing | 141 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 17 | Interpretation of Labs/Tests | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 20 | Equipment & Procedures | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 26 | Care of the Patient with | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 32 | Medications | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 38 | Assessment | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 41 | Interpretation of Lab/Tests | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 44 | Equipment & Procedures | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 49 | Care of the Patient with | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 56 | Medications | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 61 | Assessment | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 64 | Equipment & Procedures | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 68 | Care of the Patient with | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 74 | Medications | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 81 | Assessment | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 85 | Equipment & Procedures | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 91 | Care of the Patient with | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 96 | Medications | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 99 | Assessment | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 104 | Equipment & Procedures | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 109 | Care of the Patient with | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 115 | Medications | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 121 | Assessment | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 124 | Interpretation of Labs | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 126 | Equipment & Procedures | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 129 | Care of the Patient with | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 136 | Medications | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 139 | Assessment | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 141 | Interpretation of Labs | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 144 | Equipment & Procedures | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 146 | Care of the Patient with | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 149 | Medications | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 154 | Assessment | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 158 | Equipment & Procedures | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 165 | Medications | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 170 | Assessment | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 173 | Equipment & Procedures | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 179 | Care of the Patient with | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 183 | Medications | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 198 | Assessment | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 202 | Equipment & Procedures | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 205 | Care of the Patient with | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 211 | Medications | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 215 | Assessment | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 219 | Equipment & Procedures | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 222 | Care of the Patient with | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 234 | Assessment | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 238 | Equipment & Procedures | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 249 | Care of the Pediatric Patient with | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 265 | Medications (Others in System Specific Areas) | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 284 | Care of the Patient with | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| urgent-care | 288 | My experience is primarily in the following settings | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 289 | Adults Year/No of Days | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 290 | Physician's Office | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 291 | Clinic | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 292 | Urgent Care | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 293 | Emergency Dept - Yrs: | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 294 | Pediatrics Year/No of Days | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 295 | Physician's Office | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 296 | Clinic | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 297 | Urgent Care | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 298 | Emergency Dept - Yrs: | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 299 | CERTIFICATIONS Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 300 | BLS | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 301 | ACLS | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 302 | PALS | Supplementary source field after the final rated skill; no rating widget |
| urgent-care | 303 | Other: Specify | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 122 | Computerized Charting: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| occupational-therapist | 127 | National Patient Safety Goals: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| occupational-therapist | 147 | Please list any Additional Skills: | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 148 | 1 | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 149 | 2 | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 150 | 3 | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 151 | 4 | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 152 | Additional training: | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 153 | 1 | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 154 | 2 | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 155 | 3 | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 156 | 4 | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 157 | Additional equipment: | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 158 | 1 | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 159 | 2 | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 160 | 3 | Supplementary source field after the final rated skill; no rating widget |
| occupational-therapist | 161 | 4 | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 119 | Knowledge of payment sources: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pt-self-assessment | 131 | Computerized Charting: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pt-self-assessment | 136 | National Patient Safety Goals: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| pt-self-assessment | 156 | Rating Stars (Click) Please list any Additional Skills: 1 2 3 4 | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 157 | 1 | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 158 | 2 | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 159 | 3 | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 160 | 4 | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 161 | Additional training: | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 162 | 1 | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 163 | 2 | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 164 | 3 | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 165 | 4 | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 166 | Additional equipment: | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 167 | 1 | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 168 | 2 | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 169 | 3 | Supplementary source field after the final rated skill; no rating widget |
| pt-self-assessment | 170 | 4 | Supplementary source field after the final rated skill; no rating widget |
| physical-therapist | 27 | Neurologic | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| physical-therapist | 37 | Prosthetics / Orthotics | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| physical-therapist | 45 | Prosthetics / Orthotics | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| physical-therapist | 59 | Procedures / Treatments | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| respiratory-therapist | 72 | Oxygen Administration: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| respiratory-therapist | 103 | Obtaining Arterial Blood Gases: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| respiratory-therapist | 138 | Ventilator Management: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| respiratory-therapist | 186 | Please list any Additional Skills: | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 187 | 1 | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 188 | 2 | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 189 | 3 | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 190 | 4 | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 191 | Additional training: | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 192 | 1 | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 193 | 2 | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 194 | 3 | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 195 | 4 | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 196 | Additional tools and equipment: | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 197 | 1 | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 198 | 2 | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 199 | 3 | Supplementary source field after the final rated skill; no rating widget |
| respiratory-therapist | 200 | 4 | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 94 | Computerized Charting: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| speech-language-pathologist | 99 | National Patient Safety Goals: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| speech-language-pathologist | 118 | Please list any Additional Skills: | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 119 | 1 | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 120 | 2 | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 121 | 3 | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 122 | 4 | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 123 | Additional training: | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 124 | 1 | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 125 | 2 | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 126 | 3 | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 127 | 4 | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 128 | Additional equipment: | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 129 | 1 | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 130 | 2 | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 131 | 3 | Supplementary source field after the final rated skill; no rating widget |
| speech-language-pathologist | 132 | 4 | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 36 | Assist with: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| medical-assistant | 87 | Immunizations | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| medical-assistant | 103 | Please list any Additional Skills: | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 104 | 1 | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 105 | 2 | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 106 | 3 | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 107 | 4 | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 108 | Additional training: | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 109 | 1 | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 110 | 2 | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 111 | 3 | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 112 | 4 | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 113 | Additional training: | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 114 | 1 | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 115 | 2 | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 116 | 3 | Supplementary source field after the final rated skill; no rating widget |
| medical-assistant | 117 | 4 | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 19 | Procedure | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| medical-laboratory | 29 | Equipment | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| medical-laboratory | 76 | Coombs test: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| medical-laboratory | 115 | Sensitives: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| medical-laboratory | 185 | Please list any Additional Skills: | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 186 | 1 | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 187 | 2 | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 188 | 3 | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 189 | 4 | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 190 | Additional training: | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 191 | 1 | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 192 | 2 | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 193 | 3 | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 194 | 4 | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 195 | Additional training: | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 196 | 1 | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 197 | 2 | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 198 | 3 | Supplementary source field after the final rated skill; no rating widget |
| medical-laboratory | 199 | 4 | Supplementary source field after the final rated skill; no rating widget |
| cna | 32 | Use of Electronic VS equipment: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 36 | Scale Use: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 40 | GI /GU | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 44 | Administering Enemas: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 67 | Collecting Urine: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 73 | Bathing /Daisy Hygiene: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 81 | Use of Pressure and Friction Reduction Devices: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 97 | Proper use of Specific Barrier, Methods: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 127 | Application of Restraints: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 132 | New Admissions and Transfers: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 135 | Post-op Patients: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 140 | Maintaining 02 Therapy: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 144 | Preparation For and Transfer to SNF: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 150 | Removing /Replacing: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 159 | Communicating to RN: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 163 | Recording and Reporting: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| cna | 170 | 1 & 0: | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| phlebotomy | 52 | CERTIFICATIONS Other Expiry Date : | Supplementary source field after the final rated skill; no rating widget |
| phlebotomy | 53 | Resource location – Lab Test information Guide. | Supplementary source field after the final rated skill; no rating widget |
| phlebotomy | 54 | Blood Ethanol Collection – cleanse site with soap and water. | Supplementary source field after the final rated skill; no rating widget |
| phlebotomy | 55 | Blood Culture Collection Review. | Supplementary source field after the final rated skill; no rating widget |
| surgical-technologist | 19 | Laparoscopic Procedure | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| surgical-technologist | 32 | Pediatric Case | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| surgical-technologist | 37 | E.N.T | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| surgical-technologist | 45 | Cardiac / Thoracic / Vascular | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| surgical-technologist | 78 | Vascular Surgery | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| surgical-technologist | 81 | Femoral | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| surgical-technologist | 91 | Orthopedics | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| surgical-technologist | 102 | Mini, Standard, Large Fragment | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| surgical-technologist | 111 | Urology | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| surgical-technologist | 120 | Gynecology | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| surgical-technologist | 132 | Neurology | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| surgical-technologist | 144 | Trauma Surgery | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| surgical-technologist | 147 | Plastics | Inline subheading or instruction retained in snapshot; existing flat schema uses the primary section heading |
| medical-technologist | 149 | HomeCare Home Base | Supplementary source field after the final rated skill; no rating widget |
| medical-technologist | 150 | McKesson | Supplementary source field after the final rated skill; no rating widget |
| medical-technologist | 151 | Mediatech | Supplementary source field after the final rated skill; no rating widget |
| medical-technologist | 152 | Other Computerized Documentation System | Supplementary source field after the final rated skill; no rating widget |

## Data and behavior verification

Every source page had matching counts for rendered rating widgets, containing table rows, parsed skill labels, and SKILL-prefixed lines in its text snapshot. source-data.json contains the ordered primary sections and rated labels before exclusions; conversion.json records all transformations and exclusions. The snapshot comparison test verifies every current title, category, heading and retained skill label in order, with every excluded row accounted for.

The loader discovers every JSON file without registration and rejects invalid identifiers. Draft restoration already maps only current skill IDs: removed IDs cannot inflate progress, new skills are blank, and applicant fields survive for unchanged slugs. New unit and browser regression tests cover this behavior; no draft guard was needed. Stored submission snapshots, applicant validation, proficiency scale, scoring, autosave, print/PDF logic, navigation and layout were not modified.

Validation status is recorded in [verification.md](verification.md). The complete source file change list is in [FILES.md](FILES.md).

## Remaining application compatibility issues

- Exact source headings overflow at 320px in Emergency Department (323px document width), Operating Room (327px), Operating Room Surgical Technologist (327px), and Pediatric Emergency Department (330px). The overflowing text and measurements are recorded in [mobile-overflow.json](mobile-overflow.json).
- The existing jsPDF Helvetica path does not preserve U+2010 hyphens in 11 ICU labels. A generated-PDF text comparison across all 22 domains containing characters outside Latin-1 found this issue in ICU; the other sampled domain labels passed. See [pdf-unicode-review.json](pdf-unicode-review.json).
- These are unresolved runtime presentation defects. Fixing them requires a heading-wrapping style change and Unicode-capable PDF font support, respectively. The task explicitly prohibits styling/PDF-logic changes and files outside content, tests, snapshots and a necessary draft guard, so those application changes were not applied. The failing assertions remain enabled.
