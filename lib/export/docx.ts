import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { formatCurrency } from "@/lib/utils";
import {
  PROPOSAL_TYPE_LABELS,
  type CompanyProfileData,
  type ProposalData,
} from "@/lib/types";

function dataUrlToUint8Array(dataUrl: string): Uint8Array | null {
  try {
    const base64 = dataUrl.split(",")[1];
    if (!base64) return null;
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function normalizeHex(hex: string): string {
  const clean = (hex || "0f766e").replace("#", "").trim();
  return /^[0-9a-fA-F]{6}$/.test(clean) ? clean.toUpperCase() : "0F766E";
}

export async function exportProposalToDocx(
  proposal: ProposalData,
  profile: CompanyProfileData | null,
  watermarked: boolean
) {
  const brandHex = normalizeHex(profile?.brandColor || "#0f766e");
  const companyName = profile?.name || "BidDesk Workspace";
  const typeMeta = PROPOSAL_TYPE_LABELS[proposal.type] || PROPOSAL_TYPE_LABELS.agency_proposal;
  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const coverChildren: Paragraph[] = [];

  if (watermarked) {
    coverChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 300 },
        children: [
          new TextRun({
            text: "PREVIEW DRAFT — UNLOCK IN BIDDESK TO REMOVE WATERMARK",
            bold: true,
            color: "DC2626",
            size: 20,
          }),
        ],
      })
    );
  }

  // Optional Logo on Cover Page
  if (profile?.logoDataUrl) {
    const imgBytes = dataUrlToUint8Array(profile.logoDataUrl);
    if (imgBytes) {
      const isPng = profile.logoDataUrl.includes("image/png");
      coverChildren.push(
        new Paragraph({
          spacing: { before: 400, after: 400 },
          children: [
            new ImageRun({
              type: isPng ? "png" : "jpg",
              data: imgBytes,
              transformation: { width: 110, height: 110 },
            }),
          ],
        })
      );
    }
  }

  coverChildren.push(
    new Paragraph({
      spacing: { before: 600, after: 160 },
      children: [
        new TextRun({
          text: typeMeta.label.toUpperCase(),
          bold: true,
          color: brandHex,
          size: 22,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 280 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 18, color: brandHex },
      },
      children: [
        new TextRun({
          text: proposal.title,
          bold: true,
          size: 56,
          color: "0F172A",
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 400, after: 120 },
      children: [
        new TextRun({ text: "PREPARED FOR:  ", bold: true, color: "64748B", size: 20 }),
        new TextRun({
          text: proposal.clientName || "Prospective Client",
          bold: true,
          color: "0F172A",
          size: 24,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 120 },
      children: [
        new TextRun({ text: "PREPARED BY:  ", bold: true, color: "64748B", size: 20 }),
        new TextRun({ text: companyName, bold: true, color: "0F172A", size: 24 }),
      ],
    }),
    new Paragraph({
      spacing: { after: 120 },
      children: [
        new TextRun({ text: "SUBMISSION DATE:  ", bold: true, color: "64748B", size: 20 }),
        new TextRun({ text: today, color: "334155", size: 22 }),
      ],
    })
  );

  if (profile?.registrationNumber || profile?.taxId) {
    coverChildren.push(
      new Paragraph({
        spacing: { before: 240, after: 120 },
        children: [
          new TextRun({
            text: [
              profile.registrationNumber ? `CAC: ${profile.registrationNumber}` : "",
              profile.taxId ? `TIN: ${profile.taxId}` : "",
            ]
              .filter(Boolean)
              .join("   |   "),
            color: "475569",
            size: 20,
          }),
        ],
      })
    );
  }

  if (profile?.email || profile?.phone || profile?.address) {
    coverChildren.push(
      new Paragraph({
        spacing: { before: 1200 },
        children: [
          new TextRun({
            text: [profile.address, profile.email, profile.phone, profile.website]
              .filter(Boolean)
              .join("  •  "),
            color: "64748B",
            size: 18,
          }),
        ],
      })
    );
  }

  coverChildren.push(new Paragraph({ children: [new PageBreak()] }));

  // Body Sections
  const bodyElements: (Paragraph | Table)[] = [...coverChildren];

  proposal.sections
    .slice()
    .sort((a, b) => a.order - b.order)
    .forEach((sec, idx) => {
      bodyElements.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 320, after: 160 },
          border: {
            bottom: { style: BorderStyle.SINGLE, size: 6, color: "E2E8F0" },
          },
          children: [
            new TextRun({
              text: `${idx + 1}. ${sec.title}`,
              bold: true,
              size: 30,
              color: brandHex,
            }),
          ],
        })
      );

      const lines = sec.content.split("\n");
      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;

        if (/^[-•*]\s+/.test(line)) {
          bodyElements.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 120, line: 320 },
              children: [
                new TextRun({
                  text: line.replace(/^[-•*]\s+/, ""),
                  font: "Calibri",
                  size: 21,
                  color: "1E293B",
                }),
              ],
            })
          );
        } else {
          bodyElements.push(
            new Paragraph({
              spacing: { after: 180, line: 340 },
              children: [
                new TextRun({
                  text: line,
                  font: "Calibri",
                  size: 21,
                  color: "1E293B",
                }),
              ],
            })
          );
        }
      }
    });

  // Commercial / Pricing Table
  const subtotal = proposal.pricingItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );
  const vatAmount = proposal.vatEnabled ? (subtotal * (proposal.vatRate || 7.5)) / 100 : 0;
  const grandTotal = subtotal + vatAmount;

  if (proposal.pricingItems.length > 0) {
    bodyElements.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 180 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 6, color: "E2E8F0" },
        },
        children: [
          new TextRun({
            text: `Commercial Schedule (${proposal.currency})`,
            bold: true,
            size: 30,
            color: brandHex,
          }),
        ],
      })
    );

    const colWidths = [20, 34, 8, 19, 19];

    const headerRow = new TableRow({
      tableHeader: true,
      children: ["Deliverable / Item", "Description", "Qty", "Unit Price", "Total"].map(
        (label, colIdx) =>
          new TableCell({
            width: { size: colWidths[colIdx], type: WidthType.PERCENTAGE },
            shading: { type: ShadingType.SOLID, color: brandHex, fill: brandHex },
            margins: { top: 120, bottom: 120, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: colIdx >= 2 ? AlignmentType.RIGHT : AlignmentType.LEFT,
                children: [
                  new TextRun({ text: label, font: "Calibri", bold: true, color: "FFFFFF", size: 19 }),
                ],
              }),
            ],
          })
      ),
    });

    const dataRows = proposal.pricingItems.map((item, idx) => {
      const lineTotal = item.quantity * item.unitPrice;
      const fill = idx % 2 === 1 ? "F8FAFC" : "FFFFFF";
      return new TableRow({
        children: [
          item.item,
          item.description,
          String(item.quantity),
          formatCurrency(item.unitPrice, proposal.currency),
          formatCurrency(lineTotal, proposal.currency),
        ].map(
          (val, colIdx) =>
            new TableCell({
              width: { size: colWidths[colIdx], type: WidthType.PERCENTAGE },
              shading: { type: ShadingType.SOLID, color: fill, fill },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [
                new Paragraph({
                  alignment: colIdx >= 2 ? AlignmentType.RIGHT : AlignmentType.LEFT,
                  children: [
                    new TextRun({
                      text: val,
                      font: "Calibri",
                      bold: colIdx === 0 || colIdx === 4,
                      size: 18,
                      color: "1E293B",
                    }),
                  ],
                }),
              ],
            })
        ),
      });
    });

    const summaryRows: TableRow[] = [];
    if (proposal.vatEnabled) {
      summaryRows.push(
        new TableRow({
          children: [
            new TableCell({
              columnSpan: 4,
              shading: { type: ShadingType.SOLID, color: "F8FAFC", fill: "F8FAFC" },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [
                    new TextRun({ text: `Subtotal (${proposal.currency})`, font: "Calibri", bold: true, size: 19 }),
                  ],
                }),
              ],
            }),
            new TableCell({
              shading: { type: ShadingType.SOLID, color: "F8FAFC", fill: "F8FAFC" },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [
                    new TextRun({ text: formatCurrency(subtotal, proposal.currency), font: "Calibri", bold: true, size: 19 }),
                  ],
                }),
              ],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              columnSpan: 4,
              shading: { type: ShadingType.SOLID, color: "F8FAFC", fill: "F8FAFC" },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [
                    new TextRun({ text: `VAT (${proposal.vatRate || 7.5}%)`, font: "Calibri", size: 19 }),
                  ],
                }),
              ],
            }),
            new TableCell({
              shading: { type: ShadingType.SOLID, color: "F8FAFC", fill: "F8FAFC" },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [
                    new TextRun({ text: formatCurrency(vatAmount, proposal.currency), font: "Calibri", size: 19 }),
                  ],
                }),
              ],
            }),
          ],
        })
      );
    }

    const totalRow = new TableRow({
      children: [
        new TableCell({
          columnSpan: 4,
          shading: { type: ShadingType.SOLID, color: "F1F5F9", fill: "F1F5F9" },
          margins: { top: 120, bottom: 120, left: 120, right: 120 },
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: `TOTAL INVESTMENT (${proposal.currency})${proposal.vatEnabled ? " (INCL. VAT)" : ""}`,
                  font: "Calibri",
                  bold: true,
                  size: 20,
                  color: "0F172A",
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          shading: { type: ShadingType.SOLID, color: "F1F5F9", fill: "F1F5F9" },
          margins: { top: 120, bottom: 120, left: 120, right: 120 },
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: formatCurrency(grandTotal, proposal.currency),
                  font: "Calibri",
                  bold: true,
                  size: 21,
                  color: brandHex,
                }),
              ],
            }),
          ],
        }),
      ],
    });

    bodyElements.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [headerRow, ...dataRows, ...summaryRows, totalRow],
      })
    );
  }

  // Payment Milestones Table
  if (proposal.paymentMilestones && proposal.paymentMilestones.length > 0 && grandTotal > 0) {
    bodyElements.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 340, after: 140 },
        children: [
          new TextRun({
            text: "Proposed Payment Schedule",
            font: "Calibri",
            bold: true,
            size: 26,
            color: brandHex,
          }),
        ],
      })
    );

    const msHeader = new TableRow({
      tableHeader: true,
      children: ["Milestone Stage", "Billing Trigger", "Share", `Amount (${proposal.currency})`].map(
        (label, idx) =>
          new TableCell({
            shading: { type: ShadingType.SOLID, color: "1E293B", fill: "1E293B" },
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: idx >= 2 ? AlignmentType.RIGHT : AlignmentType.LEFT,
                children: [new TextRun({ text: label, font: "Calibri", bold: true, color: "FFFFFF", size: 19 })],
              }),
            ],
          })
      ),
    });

    const msRows = proposal.paymentMilestones.map(
      (m) =>
        new TableRow({
          children: [
            m.stage,
            m.trigger,
            `${m.percentage}%`,
            formatCurrency((grandTotal * m.percentage) / 100, proposal.currency),
          ].map(
            (val, idx) =>
              new TableCell({
                margins: { top: 90, bottom: 90, left: 120, right: 120 },
                children: [
                  new Paragraph({
                    alignment: idx >= 2 ? AlignmentType.RIGHT : AlignmentType.LEFT,
                    children: [
                      new TextRun({
                        text: val,
                        font: "Calibri",
                        bold: idx === 0 || idx === 3,
                        size: 19,
                        color: "1E293B",
                      }),
                    ],
                  }),
                ],
              })
          ),
        })
    );

    bodyElements.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [msHeader, ...msRows],
      })
    );
  }

  // Compliance Matrix Table
  if (proposal.requirements.length > 0) {
    bodyElements.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 420, after: 180 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 6, color: "E2E8F0" },
        },
        children: [
          new TextRun({
            text: "RFP / Brief Compliance Matrix",
            bold: true,
            size: 30,
            color: brandHex,
          }),
        ],
      })
    );

    const reqHeader = new TableRow({
      tableHeader: true,
      children: ["Requirement", "Category", "Priority", "Status"].map(
        (label) =>
          new TableCell({
            shading: { type: ShadingType.SOLID, color: "0F172A", fill: "0F172A" },
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [
              new Paragraph({
                children: [new TextRun({ text: label, bold: true, color: "FFFFFF", size: 19 })],
              }),
            ],
          })
      ),
    });

    const reqRows = proposal.requirements.map(
      (req) =>
        new TableRow({
          children: [
            req.text,
            req.category,
            req.mandatory ? "Mandatory" : "Optional",
            req.addressed ? "Compliant" : "Pending",
          ].map(
            (val, idx) =>
              new TableCell({
                margins: { top: 90, bottom: 90, left: 120, right: 120 },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: val,
                        size: 19,
                        bold: idx === 3,
                        color: idx === 3 && req.addressed ? "047857" : "334155",
                      }),
                    ],
                  }),
                ],
              })
          ),
        })
    );

    bodyElements.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [reqHeader, ...reqRows],
      })
    );
  }

  // Authorized Signatory & Acceptance Block
  bodyElements.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 460, after: 140 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 6, color: "E2E8F0" },
      },
      children: [
        new TextRun({
          text: "Authorized Signatory & Acceptance",
          font: "Calibri",
          bold: true,
          size: 28,
          color: brandHex,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 320 },
      children: [
        new TextRun({
          text: "By signing below, both parties acknowledge the scope, deliverables, and commercial terms outlined in this proposal.",
          font: "Calibri",
          size: 20,
          color: "475569",
        }),
      ],
    }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              margins: { top: 200, bottom: 160, left: 120, right: 200 },
              children: [
                new Paragraph({
                  spacing: { before: 280, after: 80 },
                  border: { top: { style: BorderStyle.SINGLE, size: 6, color: "94A3B8" } },
                  children: [
                    new TextRun({
                      text: proposal.signatory?.providerName || companyName,
                      font: "Calibri",
                      bold: true,
                      size: 21,
                    }),
                  ],
                }),
                new Paragraph({
                  spacing: { after: 160 },
                  children: [
                    new TextRun({
                      text: proposal.signatory?.providerTitle || "Authorized Signatory",
                      font: "Calibri",
                      color: "64748B",
                      size: 18,
                    }),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "Date: __________________________",
                      font: "Calibri",
                      color: "64748B",
                      size: 18,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              margins: { top: 200, bottom: 160, left: 200, right: 120 },
              children: [
                new Paragraph({
                  spacing: { before: 280, after: 80 },
                  border: { top: { style: BorderStyle.SINGLE, size: 6, color: "94A3B8" } },
                  children: [
                    new TextRun({
                      text:
                        proposal.signatory?.clientName ||
                        proposal.clientName ||
                        "Client Representative",
                      font: "Calibri",
                      bold: true,
                      size: 21,
                    }),
                  ],
                }),
                new Paragraph({
                  spacing: { after: 160 },
                  children: [
                    new TextRun({
                      text: proposal.signatory?.clientTitle || "Authorized Representative",
                      font: "Calibri",
                      color: "64748B",
                      size: 18,
                    }),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "Date: __________________________",
                      font: "Calibri",
                      color: "64748B",
                      size: 18,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  const doc = new Document({
    sections: [
      {
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `${companyName}  |  ${proposal.title}`,
                    color: "94A3B8",
                    size: 16,
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: watermarked ? "PREVIEW DRAFT  •  Page " : "CONFIDENTIAL  •  Page ",
                    color: "94A3B8",
                    size: 16,
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    color: "64748B",
                    size: 16,
                  }),
                ],
              }),
            ],
          }),
        },
        children: bodyElements,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${proposal.title.replace(/[^a-z0-9]+/gi, "_")}${watermarked ? "_PREVIEW" : ""}.docx`;
  a.click();
  URL.revokeObjectURL(url);
}
