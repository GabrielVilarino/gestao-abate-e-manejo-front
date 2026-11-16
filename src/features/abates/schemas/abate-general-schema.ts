import { z } from "zod";

const requiredText = (message: string) => z.string().trim().min(1, message);

const positiveId = (message: string) => z.number().int(message).positive(message);

const dateText = requiredText("Informe a data do abate.").refine(isValidDate, "Informe uma data válida.");

export const abateGeneralSchema = z.object({
  proprietario_id: positiveId("Selecione o proprietário."),
  fazenda_id: positiveId("Selecione a fazenda."),
  data_abate: dateText,
  numero_lote: requiredText("Informe um lote inteiro e positivo.").refine(
    (value) => Number.isInteger(Number(value)) && Number(value) > 0,
    "Informe um lote inteiro e positivo.",
  ),
  nome_frigorifico: requiredText("Informe o nome do frigorífico."),
  distancia_frigorifico: z.string().trim().refine((value) => {
    if (!value) return true;
    const number = Number(value.replace(",", "."));
    return Number.isFinite(number) && number >= 0;
  }, "Informe uma distância válida."),
  categoria_animal: requiredText("Informe a categoria animal."),
  preco_funrural: requiredText("Informe o preço com Funrural."),
  preco_sem_funrural: requiredText("Informe o preço sem Funrural."),
  tecnologia: z.string().trim(),
});

export type AbateGeneralFormData = z.infer<typeof abateGeneralSchema>;

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
