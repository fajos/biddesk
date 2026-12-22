import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { hexToRgb } from "@/lib/utils";
import {
  PROPOSAL_TYPE_LABELS,
  type CompanyProfileData,
  type CurrencyCode,
  type ProposalData,
} from "@/lib/types";

/**
 * jsPDF's built-in Helvetica font uses WinAnsi encoding and cannot render the
 * Unicode Naira sign (₦). Using formal ISO codes (NGN, USD, GBP) prevents
 * character garbling and column overflow while matching formal tender standards.
 */
function formatPdfCurrency(amount: number, currency: CurrencyCode = "NGN"): string {
  const num = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);

  if (currency === "NGN") return `NGN ${num}`;
  if (currency === "USD") return `$${num}`;
  if (currency === "GBP") return `GBP ${num}`;
  return `${currency} ${num}`;
}

export function exportProposalToPdf(
  proposal: ProposalData,
  profile: CompanyProfileData | null,
  watermarked: boolean
) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 54;
  const contentWidth = pageWidth - margin * 2;
  const brand = hexToRgb(profile?.brandColor || "#0f766e");
  const companyName = profile?.name || "BidDesk Workspace";
  const typeMeta = PROPOSAL_TYPE_LABELS[proposal.type] || PROPOSAL_TYPE_LABELS.agency_proposal;
  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // --- COVER PAGE ---
  doc.setFillColor(brand.r, brand.g, brand.b);
  doc.rect(0, 0, 18, pageHeight, "F");

  if (watermarked) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(220, 38, 38);
    doc.text("PREVIEW DRAFT — UNLOCK IN BIDDESK TO REMOVE WATERMARK", margin, 44);
  }

  let coverY = 104;

  if (profile?.logoDataUrl) {
    try {
      const imgType = profile.logoDataUrl.includes("image/png") ? "PNG" : "JPEG";
      doc.addImage(profile.logoDataUrl, imgType, margin, coverY, 72, 72);
      coverY += 108;
    } catch {
      // Ignore invalid logo format
    }
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(brand.r, brand.g, brand.b);
  doc.text(typeMeta.label.toUpperCase(), margin, coverY);
  coverY += 28;

  doc.setFontSize(26);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(proposal.title, contentWidth);
  doc.text(titleLines, margin, coverY, { lineHeightFactor: 1.25 });
  coverY += titleLines.length * 32 + 16;

  doc.setDrawColor(brand.r, brand.g, brand.b);
  doc.setLineWidth(3);
  doc.line(margin, coverY, margin + 110, coverY);
  coverY += 46;

  const metaRows: [string, string][] = [
    ["PREPARED FOR", proposal.clientName || "Prospective Client"],
    ["PREPARED BY", companyName],
    ["SUBMISSION DATE", today],
  ];
  if (profile?.registrationNumber) metaRows.push(["CAC NUMBER", profile.registrationNumber]);
  if (profile?.taxId) metaRows.push(["TAX ID (TIN)", profile.taxId]);

  for (const [label, value] of metaRows) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(label, margin, coverY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(value, margin, coverY + 15);
    coverY += 42;
  }

  const footerContact = [profile?.address, profile?.email, profile?.phone, profile?.website]
    .filter(Boolean)
    .join("  •  ");
  if (footerContact) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(footerContact, margin, pageHeight - 44);
  }

  // --- BODY PAGES ---
  doc.addPage();
  let y = margin + 16;
  const bodyFontSize = 10;
  const lineHeightFactor = 1.5;
  const lineStep = bodyFontSize * lineHeightFactor;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin - 24) {
      doc.addPage();
      y = margin + 16;
    }
  };

  proposal.sections
    .slice()
    .sort((a, b) => a.order - b.order)
    .forEach((sec, idx) => {
      ensureSpace(72);

      // Section Heading
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13.5);
      doc.setTextColor(brand.r, brand.g, brand.b);
      doc.text(`${idx + 1}. ${sec.title}`, margin, y);
      y += 9;

      // Subtle divider line
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.8);
      doc.line(margin, y, pageWidth - margin, y);
      y += 20;

      // Body paragraphs with comfortable line spacing
      doc.setFont("helvetica", "normal");
      doc.setFontSize(bodyFontSize);
      doc.setTextColor(30, 41, 59);

      const paragraphs = sec.content.split("\n").filter((l) => l.trim().length > 0);
      for (const para of paragraphs) {
        const isBullet = /^[-•*]\s+/.test(para.trim());
        const clean = isBullet ? `•   ${para.trim().replace(/^[-•*]\s+/, "")}` : para.trim();
        const indent = isBullet ? 14 : 0;
        const wrapped = doc.splitTextToSize(clean, contentWidth - indent);

        for (let i = 0; i < wrapped.length; i++) {
          ensureSpace(lineStep + 6);
          doc.text(wrapped[i], margin + indent, y);
          y += lineStep;
        }
        y += isBullet ? 4 : 10;
      }

      y += 14;
    });

  // Commercial Schedule Table
  const subtotal = proposal.pricingItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );
  const vatAmount = proposal.vatEnabled ? (subtotal * (proposal.vatRate || 7.5)) / 100 : 0;
  const grandTotal = subtotal + vatAmount;

  if (proposal.pricingItems.length > 0) {
    ensureSpace(160);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13.5);
    doc.setTextColor(brand.r, brand.g, brand.b);
    doc.text(`Commercial Schedule (${proposal.currency})`, margin, y);
    y += 14;

    const summaryRows: any[] = [];
    if (proposal.vatEnabled) {
      summaryRows.push(
        [
          {
            content: `Subtotal (${proposal.currency})`,
            colSpan: 4,
            styles: { halign: "right", fontStyle: "bold", fillColor: [248, 250, 252] },
          },
          {
            content: formatPdfCurrency(subtotal, proposal.currency),
            styles: { halign: "right", fontStyle: "bold", fillColor: [248, 250, 252] },
          },
        ],
        [
          {
            content: `VAT (${proposal.vatRate || 7.5}%)`,
            colSpan: 4,
            styles: { halign: "right", fillColor: [248, 250, 252] },
          },
          {
            content: formatPdfCurrency(vatAmount, proposal.currency),
            styles: { halign: "right", fillColor: [248, 250, 252] },
          },
        ]
      );
    }

    summaryRows.push([
      {
        content: `TOTAL INVESTMENT (${proposal.currency})${proposal.vatEnabled ? " (INCL. VAT)" : ""}`,
        colSpan: 4,
        styles: {
          halign: "right",
          fontStyle: "bold",
          fillColor: [241, 245, 249],
          textColor: [15, 23, 42],
        },
      },
      {
        content: formatPdfCurrency(grandTotal, proposal.currency),
        styles: {
          halign: "right",
          fontStyle: "bold",
          textColor: [brand.r, brand.g, brand.b],
          fillColor: [241, 245, 249],
        },
      },
    ]);

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      tableWidth: contentWidth,
      head: [
        [
          { content: "Deliverable", styles: { halign: "left" } },
          { content: "Description", styles: { halign: "left" } },
          { content: "Qty", styles: { halign: "right" } },
          { content: "Unit Price", styles: { halign: "right" } },
          { content: "Total", styles: { halign: "right" } },
        ],
      ],
      body: [
        ...proposal.pricingItems.map((i) => [
          i.item,
          i.description,
          String(i.quantity),
          formatPdfCurrency(i.unitPrice, proposal.currency),
          formatPdfCurrency(i.quantity * i.unitPrice, proposal.currency),
        ]),
        ...summaryRows,
      ],
      headStyles: {
        fillColor: [brand.r, brand.g, brand.b],
        textColor: 255,
        fontSize: 8.5,
        cellPadding: 7,
      },
      bodyStyles: {
        fontSize: 8.5,
        textColor: [30, 41, 59],
        cellPadding: 7,
        valign: "top",
        overflow: "linebreak",
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { cellWidth: 105, fontStyle: "bold" },
        1: { cellWidth: "auto" },
        2: { cellWidth: 32, halign: "right" },
        3: { cellWidth: 88, halign: "right" },
        4: { cellWidth: 92, halign: "right", fontStyle: "bold" },
      },
    });

    y = (doc as any).lastAutoTable?.finalY + 28 || y + 140;
  }

  // Payment Milestones Table
  if (proposal.paymentMilestones && proposal.paymentMilestones.length > 0 && grandTotal > 0) {
    ensureSpace(120);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12.5);
    doc.setTextColor(brand.r, brand.g, brand.b);
    doc.text("Proposed Payment Schedule", margin, y);
    y += 12;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      tableWidth: contentWidth,
      head: [
        [
          { content: "Milestone Stage", styles: { halign: "left" } },
          { content: "Billing Trigger", styles: { halign: "left" } },
          { content: "Share", styles: { halign: "right" } },
          { content: `Amount (${proposal.currency})`, styles: { halign: "right" } },
        ],
      ],
      body: proposal.paymentMilestones.map((m) => [
        m.stage,
        m.trigger,
        `${m.percentage}%`,
        formatPdfCurrency((grandTotal * m.percentage) / 100, proposal.currency),
      ]),
      headStyles: { fillColor: [30, 41, 59], textColor: 255, fontSize: 8.5, cellPadding: 6 },
      bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59], cellPadding: 6 },
      columnStyles: {
        0: { cellWidth: 130, fontStyle: "bold" },
        1: { cellWidth: "auto" },
        2: { cellWidth: 46, halign: "right" },
        3: { cellWidth: 95, halign: "right", fontStyle: "bold" },
      },
    });

    y = (doc as any).lastAutoTable?.finalY + 30 || y + 120;
  }

  // Compliance Matrix Table
  if (proposal.requirements.length > 0) {
    ensureSpace(140);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13.5);
    doc.setTextColor(brand.r, brand.g, brand.b);
    doc.text("RFP / Brief Compliance Matrix", margin, y);
    y += 14;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      tableWidth: contentWidth,
      head: [["Requirement", "Category", "Priority", "Status"]],
      body: proposal.requirements.map((r) => [
        r.text,
        r.category,
        r.mandatory ? "Mandatory" : "Optional",
        r.addressed ? "Compliant" : "Pending",
      ]),
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: 255,
        fontSize: 8.5,
        cellPadding: 7,
      },
      bodyStyles: {
        fontSize: 8.5,
        textColor: [30, 41, 59],
        cellPadding: 7,
        overflow: "linebreak",
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { cellWidth: "auto" },
        1: { cellWidth: 78 },
        2: { cellWidth: 66 },
        3: { cellWidth: 68, fontStyle: "bold" },
      },
    });
    y = (doc as any).lastAutoTable?.finalY + 34 || y + 120;
  }

  // Authorized Signatory & Acceptance Block
  ensureSpace(140);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12.5);
  doc.setTextColor(brand.r, brand.g, brand.b);
  doc.text("Authorized Signatory & Acceptance", margin, y);
  y += 12;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(
    "By signing below, both parties acknowledge the scope, deliverables, and commercial terms outlined in this proposal.",
    margin,
    y + 4
  );
  y += 42;

  const colW = (contentWidth - 32) / 2;
  const rightX = margin + colW + 32;

  // Signature lines
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.8);
  doc.line(margin, y, margin + colW, y);
  doc.line(rightX, y, rightX + colW, y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(proposal.signatory?.providerName || companyName, margin, y + 15);
  doc.text(
    proposal.signatory?.clientName || proposal.clientName || "Client Representative",
    rightX,
    y + 15
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    proposal.signatory?.providerTitle || "Authorized Signatory",
    margin,
    y + 28
  );
  doc.text(
    proposal.signatory?.clientTitle || "Authorized Representative",
    rightX,
    y + 28
  );
  doc.text("Date: _______________________", margin, y + 46);
  doc.text("Date: _______________________", rightX, y + 46);

  // Subtle headers & footers on non-cover pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 2; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`${companyName}  |  ${proposal.title}`, margin, 30);
    doc.text(
      `${watermarked ? "PREVIEW DRAFT" : "CONFIDENTIAL"}  •  Page ${p} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 24,
      { align: "right" }
    );
  }

  doc.save(`${proposal.title.replace(/[^a-z0-9]+/gi, "_")}${watermarked ? "_PREVIEW" : ""}.pdf`);
}
