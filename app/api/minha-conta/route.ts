import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createHash } from "crypto";
import { anonymizeUserData } from "@/lib/store";

const schema = z.object({
  cpf: z.string().regex(/^\d{11}$/, "CPF inválido"),
});

export async function DELETE(req: NextRequest): Promise<NextResponse> {
  let body: unknown;
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: "Requisição inválida" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "CPF inválido" }, { status: 422 });
  }

  const salt = process.env.APP_CPF_SALT ?? "";
  const cpfHash = createHash("sha256")
    .update(salt + parsed.data.cpf)
    .digest("hex");

  try {
    await anonymizeUserData(cpfHash);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[minha-conta/DELETE]", err);
    return NextResponse.json(
      { error: "Erro interno. Tente novamente." },
      { status: 500 }
    );
  }
}
