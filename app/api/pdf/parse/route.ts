import { extractText, getDocumentProxy } from "unpdf";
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
      return Response.json({ error: "No PDF file provided." }, { status: 400 });
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const pdf = await getDocumentProxy(bytes);
    const { totalPages, text } = await extractText(pdf, { mergePages: true });

    const cleanedText = (typeof text === "string" ? text : "").trim().slice(0, 35000);
    return Response.json({
      fileName: file.name,
      pageCount: totalPages || 1,
      text: cleanedText,
    });
  } catch (err: any) {
    console.error("[PDF Parse Error]:", err);
    return Response.json(
      { error: err?.message || "Failed to extract text from PDF." },
      { status: 500 }
    );
  }
}
