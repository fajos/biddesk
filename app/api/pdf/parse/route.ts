import { extractText, getDocumentProxy } from "unpdf";
import mammoth from "mammoth";
import { auth } from "@/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return Response.json({ error: "No file provided." }, { status: 400 });
    }

    const fileName = file.name || "document";
    const lower = fileName.toLowerCase();
    const arrayBuffer = await file.arrayBuffer();

    if (lower.endsWith(".docx")) {
      const result = await mammoth.extractRawText({ buffer: Buffer.from(arrayBuffer) });
      const cleanedText = (result.value || "").trim().slice(0, 35000);
      return Response.json({
        fileName,
        pageCount: 1,
        text: cleanedText,
      });
    }

    if (lower.endsWith(".pdf")) {
      const bytes = new Uint8Array(arrayBuffer);
      const pdf = await getDocumentProxy(bytes);
      const { totalPages, text } = await extractText(pdf, { mergePages: true });
      const cleanedText = (typeof text === "string" ? text : "").trim().slice(0, 35000);
      return Response.json({
        fileName,
        pageCount: totalPages || 1,
        text: cleanedText,
      });
    }

    return Response.json(
      { error: "Unsupported file format. Please upload a .pdf or .docx file." },
      { status: 400 }
    );
  } catch (err: any) {
    console.error("[Document Parse Error]:", err);
    return Response.json(
      { error: err?.message || "Failed to extract text from document." },
      { status: 500 }
    );
  }
}
