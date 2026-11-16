"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FixedQuantityTable } from "@/features/abates/components/fixed-quantity-table";
import { PhotoPicker } from "@/features/abates/components/photo-picker";
import {
  aggregateAcabamentoCarcaca,
  aggregateDistribuicaoPeso,
  aggregateQuantidadeAnimal,
} from "@/features/abates/schemas/abate-stage-normalizers";
import { etapaFrigorificoSchema, type EtapaFrigorificoFormData } from "@/features/abates/schemas/abate-stage-schema";
import { abateService } from "@/features/abates/services/abate-service";
import type { AbateEtapaFrigorifico } from "@/features/abates/types/abate";
import {
  ACABAMENTO_CARCACA_VALUES,
  DENTICAO_VALUES,
  DISTRIBUICAO_PESO_VALUES,
} from "@/features/abates/types/abate-options";
import { getErrorMessage } from "@/lib/api-client";

type EtapaFrigorificoDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  abateId: number;
  etapa?: AbateEtapaFrigorifico | null;
  onSuccess: (message: string) => void;
};

export function EtapaFrigorificoDialog({ open, onOpenChange, abateId, etapa, onSuccess }: EtapaFrigorificoDialogProps) {
  const [locked, setLocked] = useState(false);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && locked) return;
    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="grid max-h-[calc(100dvh-1rem)] max-w-[calc(100%-1rem)] grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden p-0 sm:max-w-4xl" showCloseButton={!locked}>
        <DialogHeader className="border-b px-4 py-4 pr-12 sm:px-6">
          <DialogTitle>Configurar etapa no frigorífico</DialogTitle>
          <DialogDescription>Informe as quantidades de cada categoria e, se desejar, envie novas fotos.</DialogDescription>
        </DialogHeader>
        <EtapaFrigorificoForm
          key={`${abateId}-${etapa ? "edit" : "new"}`}
          abateId={abateId}
          etapa={etapa}
          onCancel={() => onOpenChange(false)}
          onSuccess={onSuccess}
          onLockChange={setLocked}
        />
      </DialogContent>
    </Dialog>
  );
}

type EtapaFrigorificoFormProps = Omit<EtapaFrigorificoDialogProps, "open" | "onOpenChange"> & {
  onCancel: () => void;
  onLockChange: (locked: boolean) => void;
};

function EtapaFrigorificoForm({ abateId, etapa, onCancel, onSuccess, onLockChange }: EtapaFrigorificoFormProps) {
  const [serverError, setServerError] = useState("");
  const [stageSaved, setStageSaved] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EtapaFrigorificoFormData>({
    resolver: zodResolver(etapaFrigorificoSchema),
    defaultValues: createDefaultValues(etapa),
  });
  const photos = useWatch({ control, name: "fotos" });
  const locked = isSubmitting || (stageSaved && photos.length > 0);

  useEffect(() => {
    onLockChange(locked);
  }, [locked, onLockChange]);

  async function submit(data: EtapaFrigorificoFormData) {
    setServerError("");
    try {
      let message = savedMessage;
      if (!stageSaved) {
        const response = await abateService.updatePlantStage(abateId, data);
        message = response.message || "Etapa no frigorífico salva com sucesso.";
        setSavedMessage(message);
        setStageSaved(true);
      }

      const failed: File[] = [];
      for (const photo of data.fotos) {
        try {
          await abateService.uploadPhoto(abateId, "FRIGORIFICO", photo);
        } catch {
          failed.push(photo);
        }
      }
      setValue("fotos", failed, { shouldValidate: true });

      if (failed.length) {
        setServerError(`A etapa foi salva, mas ${failed.length} foto(s) não foram enviadas. Tente novamente.`);
        return;
      }

      onSuccess(message);
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  function cancel() {
    if (stageSaved) {
      onSuccess("Etapa no frigorífico salva. As fotos pendentes não foram enviadas.");
      return;
    }
    onCancel();
  }

  return (
    <form className="flex min-h-0 flex-col" onSubmit={handleSubmit(submit)} noValidate>
      <div className="min-h-0 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
        <fieldset disabled={isSubmitting || stageSaved} className="space-y-5 disabled:opacity-70">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Peso total" id="edit-plant-weight" error={errors.peso_total?.message}>
              <Input id="edit-plant-weight" inputMode="decimal" className="h-10" aria-invalid={Boolean(errors.peso_total)} aria-describedby={errors.peso_total ? "edit-plant-weight-error" : undefined} {...register("peso_total")} />
            </Field>
            <Field label="Balanção" id="edit-scale-weight" error={errors.balancao?.message}>
              <Input id="edit-scale-weight" inputMode="decimal" className="h-10" aria-invalid={Boolean(errors.balancao)} aria-describedby={errors.balancao ? "edit-scale-weight-error" : undefined} {...register("balancao")} />
            </Field>
          </div>

          <FixedQuantityTable
            id="edit-weight-distribution"
            title="Distribuição de Peso"
            rows={DISTRIBUICAO_PESO_VALUES.map((classificacao, index) => ({
              key: classificacao,
              category: classificacao,
              inputId: `edit-weight-quantity-${index}`,
              error: errors.distribuicao_peso?.[index]?.qtd_animais?.message,
              children: <>
                <input type="hidden" {...register(`distribuicao_peso.${index}.classificacao`)} />
                <input type="hidden" {...register(`distribuicao_peso.${index}.peso_total`)} />
                <Input id={`edit-weight-quantity-${index}`} inputMode="numeric" className="h-10 bg-white" aria-invalid={Boolean(errors.distribuicao_peso?.[index]?.qtd_animais)} aria-describedby={errors.distribuicao_peso?.[index]?.qtd_animais ? `edit-weight-quantity-${index}-error` : undefined} {...register(`distribuicao_peso.${index}.qtd_animais`)} />
              </>,
            }))}
          />

          <FixedQuantityTable
            id="edit-carcass-finish"
            title="Acabamento de Carcaça"
            rows={ACABAMENTO_CARCACA_VALUES.map((acabamento, index) => ({
              key: acabamento,
              category: acabamento,
              inputId: `edit-finish-quantity-${index}`,
              error: errors.acabamento_carcaca?.[index]?.qtd_animais?.message,
              children: <>
                <input type="hidden" {...register(`acabamento_carcaca.${index}.acabamento`)} />
                <Input id={`edit-finish-quantity-${index}`} inputMode="numeric" className="h-10 bg-white" aria-invalid={Boolean(errors.acabamento_carcaca?.[index]?.qtd_animais)} aria-describedby={errors.acabamento_carcaca?.[index]?.qtd_animais ? `edit-finish-quantity-${index}-error` : undefined} {...register(`acabamento_carcaca.${index}.qtd_animais`)} />
              </>,
            }))}
          />

          <FixedQuantityTable
            id="edit-dentition-distribution"
            title="Distribuição por Dentição"
            rows={DENTICAO_VALUES.map((denticao, index) => ({
              key: denticao,
              category: `${denticao} dentes`,
              inputId: `edit-dentition-quantity-${index}`,
              error: errors.quantidade_animal?.[index]?.qtd_animais?.message,
              children: <>
                <input type="hidden" {...register(`quantidade_animal.${index}.denticao`)} />
                <Input id={`edit-dentition-quantity-${index}`} inputMode="numeric" className="h-10 bg-white" aria-invalid={Boolean(errors.quantidade_animal?.[index]?.qtd_animais)} aria-describedby={errors.quantidade_animal?.[index]?.qtd_animais ? `edit-dentition-quantity-${index}-error` : undefined} {...register(`quantidade_animal.${index}.qtd_animais`)} />
              </>,
            }))}
          />

          <PhotoPicker label="Novas fotos do frigorífico" files={photos} error={errors.fotos?.message} onChange={(files) => setValue("fotos", files, { shouldValidate: true })} />
        </fieldset>

        {serverError ? <Alert variant="destructive"><AlertTitle>Não foi possível concluir</AlertTitle><AlertDescription>{serverError}</AlertDescription></Alert> : null}
      </div>
      <div className="flex flex-col-reverse gap-2 border-t bg-zinc-50 px-4 py-4 sm:flex-row sm:justify-end sm:px-6">
        <Button type="button" variant="outline" className="h-10" disabled={isSubmitting} onClick={cancel}>{stageSaved ? "Fechar sem enviar fotos" : "Cancelar"}</Button>
        <Button type="submit" className="h-10" disabled={isSubmitting}>
          {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : stageSaved ? <Upload className="size-4" /> : null}
          {isSubmitting ? "Salvando..." : stageSaved ? "Tentar enviar fotos novamente" : "Salvar etapa"}
        </Button>
      </div>
    </form>
  );
}

function createDefaultValues(etapa?: AbateEtapaFrigorifico | null): EtapaFrigorificoFormData {
  const weightTotals = aggregateDistribuicaoPeso(etapa?.distribuicao_peso ?? []);
  const finishTotals = aggregateAcabamentoCarcaca(etapa?.acabamento_carcaca ?? []);
  const dentitionTotals = aggregateQuantidadeAnimal(etapa?.quantidade_animal ?? []);

  return {
    peso_total: etapa ? String(etapa.peso_total) : "",
    balancao: etapa ? String(etapa.balancao) : "",
    distribuicao_peso: DISTRIBUICAO_PESO_VALUES.map((classificacao) => {
      const current = weightTotals.get(classificacao);
      return { classificacao, qtd_animais: String(current?.qtd_animais ?? 0), peso_total: String(current?.peso_total ?? 0) };
    }),
    acabamento_carcaca: ACABAMENTO_CARCACA_VALUES.map((acabamento) => ({
      acabamento,
      qtd_animais: String(finishTotals.get(acabamento) ?? 0),
    })),
    quantidade_animal: DENTICAO_VALUES.map((denticao) => ({
      denticao: String(denticao),
      qtd_animais: String(dentitionTotals.get(denticao) ?? 0),
    })),
    fotos: [],
  };
}

function Field({ label, id, error, children }: { label: string; id: string; error?: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}{error ? <p id={`${id}-error`} className="text-sm text-red-600">{error}</p> : null}</div>;
}
