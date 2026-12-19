import { z } from "zod";

export function normalizeDocument(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export const proprietarioSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome completo."),
  cpf: z
    .string()
    .min(1, "Informe o CPF ou CNPJ.")
    .refine((value) => {
      const document = normalizeDocument(value);
      return /^\d{11}$/.test(document) || /^[A-Z0-9]{12}\d{2}$/.test(document);
    }, "Informe um CPF com 11 dígitos ou um CNPJ com 12 caracteres alfanuméricos e 2 dígitos finais."),
  observacao: z.string().trim().max(500, "Use no máximo 500 caracteres."),
});

export type ProprietarioFormData = z.infer<typeof proprietarioSchema>;

export function formatCpfCnpj(value: string) {
  const document = normalizeDocument(value).slice(0, 14);

  if (document.length > 11 || /[A-Z]/.test(document)) {
    return formatCnpj(document);
  }

  return formatCpf(document);
}

export function getDocumentLabel(value: string) {
  const document = normalizeDocument(value);
  return document.length === 14 || /[A-Z]/.test(document) ? "CNPJ" : "CPF";
}

function formatCpf(document: string) {
  if (document.length <= 3) return document;
  if (document.length <= 6) return `${document.slice(0, 3)}.${document.slice(3)}`;
  if (document.length <= 9) return `${document.slice(0, 3)}.${document.slice(3, 6)}.${document.slice(6)}`;
  return `${document.slice(0, 3)}.${document.slice(3, 6)}.${document.slice(6, 9)}-${document.slice(9)}`;
}

function formatCnpj(document: string) {
  if (document.length <= 2) return document;
  if (document.length <= 5) return `${document.slice(0, 2)}.${document.slice(2)}`;
  if (document.length <= 8) return `${document.slice(0, 2)}.${document.slice(2, 5)}.${document.slice(5)}`;
  if (document.length <= 12) return `${document.slice(0, 2)}.${document.slice(2, 5)}.${document.slice(5, 8)}/${document.slice(8)}`;
  return `${document.slice(0, 2)}.${document.slice(2, 5)}.${document.slice(5, 8)}/${document.slice(8, 12)}-${document.slice(12)}`;
}
