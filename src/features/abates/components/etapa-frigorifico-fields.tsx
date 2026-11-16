"use client";

import type { Control, FieldErrors, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { useWatch } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FixedQuantityTable } from "@/features/abates/components/fixed-quantity-table";
import { PhotoPicker } from "@/features/abates/components/photo-picker";
import type { AbateFormData } from "@/features/abates/schemas/abate-schema";
import {
  ACABAMENTO_CARCACA_VALUES,
  DENTICAO_VALUES,
  DISTRIBUICAO_PESO_VALUES,
} from "@/features/abates/types/abate-options";

type EtapaFrigorificoFieldsProps = {
  control: Control<AbateFormData>;
  register: UseFormRegister<AbateFormData>;
  setValue: UseFormSetValue<AbateFormData>;
  errors: FieldErrors<AbateFormData>;
  disabled: boolean;
};

export function EtapaFrigorificoFields({ control, register, setValue, errors, disabled }: EtapaFrigorificoFieldsProps) {
  const photos = useWatch({ control, name: "fotos_frigorifico" });

  return (
    <section className="space-y-5 rounded-2xl border border-zinc-200 p-4 sm:p-5">
      <div>
        <h3 className="font-semibold text-zinc-950">Etapa no frigorífico</h3>
        <p className="mt-1 text-sm text-zinc-500">Registre pesagens, distribuições e fotos desta etapa.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Peso total" id="plant-total-weight" error={errors.peso_total_frigorifico?.message}>
          <Input id="plant-total-weight" inputMode="decimal" placeholder="0,00" className="h-10" aria-invalid={Boolean(errors.peso_total_frigorifico)} aria-describedby={errors.peso_total_frigorifico ? "plant-total-weight-error" : undefined} {...register("peso_total_frigorifico")} />
        </Field>
        <Field label="Balanção" id="scale-weight" error={errors.balancao?.message}>
          <Input id="scale-weight" inputMode="decimal" placeholder="0,00" className="h-10" aria-invalid={Boolean(errors.balancao)} aria-describedby={errors.balancao ? "scale-weight-error" : undefined} {...register("balancao")} />
        </Field>
      </div>

      <FixedQuantityTable
        id="weight-distribution"
        title="Distribuição de Peso"
        rows={DISTRIBUICAO_PESO_VALUES.map((classificacao, index) => ({
          key: classificacao,
          category: classificacao,
          inputId: `weight-quantity-${index}`,
          error: errors.distribuicao_peso?.[index]?.qtd_animais?.message,
          children: <>
            <input type="hidden" {...register(`distribuicao_peso.${index}.classificacao`)} />
            <input type="hidden" {...register(`distribuicao_peso.${index}.peso_total`)} />
            <Input id={`weight-quantity-${index}`} inputMode="numeric" className="h-10 bg-white" aria-invalid={Boolean(errors.distribuicao_peso?.[index]?.qtd_animais)} aria-describedby={errors.distribuicao_peso?.[index]?.qtd_animais ? `weight-quantity-${index}-error` : undefined} {...register(`distribuicao_peso.${index}.qtd_animais`)} />
          </>,
        }))}
      />

      <FixedQuantityTable
        id="carcass-finish"
        title="Acabamento de Carcaça"
        rows={ACABAMENTO_CARCACA_VALUES.map((acabamento, index) => ({
          key: acabamento,
          category: acabamento,
          inputId: `finish-quantity-${index}`,
          error: errors.acabamento_carcaca?.[index]?.qtd_animais?.message,
          children: <>
            <input type="hidden" {...register(`acabamento_carcaca.${index}.acabamento`)} />
            <Input id={`finish-quantity-${index}`} inputMode="numeric" className="h-10 bg-white" aria-invalid={Boolean(errors.acabamento_carcaca?.[index]?.qtd_animais)} aria-describedby={errors.acabamento_carcaca?.[index]?.qtd_animais ? `finish-quantity-${index}-error` : undefined} {...register(`acabamento_carcaca.${index}.qtd_animais`)} />
          </>,
        }))}
      />

      <FixedQuantityTable
        id="dentition-distribution"
        title="Distribuição por Dentição"
        rows={DENTICAO_VALUES.map((denticao, index) => ({
          key: denticao,
          category: `${denticao} dentes`,
          inputId: `dentition-quantity-${index}`,
          error: errors.quantidade_animal?.[index]?.qtd_animais?.message,
          children: <>
            <input type="hidden" {...register(`quantidade_animal.${index}.denticao`)} />
            <Input id={`dentition-quantity-${index}`} inputMode="numeric" className="h-10 bg-white" aria-invalid={Boolean(errors.quantidade_animal?.[index]?.qtd_animais)} aria-describedby={errors.quantidade_animal?.[index]?.qtd_animais ? `dentition-quantity-${index}-error` : undefined} {...register(`quantidade_animal.${index}.qtd_animais`)} />
          </>,
        }))}
      />

      <PhotoPicker label="Fotos do frigorífico" files={photos} disabled={disabled} error={errors.fotos_frigorifico?.message} onChange={(files) => setValue("fotos_frigorifico", files, { shouldValidate: true })} />
    </section>
  );
}

function Field({ label, id, error, children }: { label: string; id: string; error?: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}{error ? <p id={`${id}-error`} className="text-sm text-red-600">{error}</p> : null}</div>;
}
