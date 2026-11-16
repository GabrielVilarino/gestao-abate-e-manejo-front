"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { abateGeneralSchema, type AbateGeneralFormData } from "@/features/abates/schemas/abate-general-schema";
import { abateService } from "@/features/abates/services/abate-service";
import type { AbateDadosGerais } from "@/features/abates/types/abate";
import { useFazendas } from "@/features/fazendas/hooks/use-fazendas";
import { useProprietarios } from "@/features/proprietarios/hooks/use-proprietarios";
import { getErrorMessage } from "@/lib/api-client";

type AbateGeneralDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  abateId: number;
  proprietarioId: number;
  dadosGerais: AbateDadosGerais;
  onSuccess: (message: string) => void;
};

export function AbateGeneralDialog({ open, onOpenChange, abateId, proprietarioId, dadosGerais, onSuccess }: AbateGeneralDialogProps) {
  const [isSaving, setIsSaving] = useState(false);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && isSaving) return;
    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="grid max-h-[calc(100dvh-1rem)] max-w-[calc(100%-1rem)] grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden p-0 sm:max-w-3xl" showCloseButton={!isSaving}>
        <DialogHeader className="border-b px-4 py-4 pr-12 sm:px-6">
          <DialogTitle>Editar dados gerais</DialogTitle>
          <DialogDescription>Atualize as informações principais do abate.</DialogDescription>
        </DialogHeader>
        <AbateGeneralForm
          key={`${abateId}-${dadosGerais.fazenda_id}-${dadosGerais.data_abate}`}
          abateId={abateId}
          proprietarioId={proprietarioId}
          dadosGerais={dadosGerais}
          onCancel={() => onOpenChange(false)}
          onPendingChange={setIsSaving}
          onSuccess={onSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}

type AbateGeneralFormProps = Omit<AbateGeneralDialogProps, "open" | "onOpenChange"> & {
  onCancel: () => void;
  onPendingChange: (pending: boolean) => void;
};

function AbateGeneralForm({ abateId, proprietarioId, dadosGerais, onCancel, onPendingChange, onSuccess }: AbateGeneralFormProps) {
  const [serverError, setServerError] = useState("");
  const { proprietarios, isLoading: isLoadingOwners, error: ownersError } = useProprietarios();
  const {
    control,
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<AbateGeneralFormData>({
    resolver: zodResolver(abateGeneralSchema),
    defaultValues: {
      proprietario_id: proprietarioId,
      fazenda_id: dadosGerais.fazenda_id,
      data_abate: dadosGerais.data_abate.slice(0, 10),
      numero_lote: String(dadosGerais.numero_lote),
      nome_frigorifico: dadosGerais.nome_frigorifico,
      distancia_frigorifico: dadosGerais.distancia_frigorifico == null ? "" : String(dadosGerais.distancia_frigorifico),
      categoria_animal: dadosGerais.categoria_animal,
      preco_funrural: dadosGerais.preco_funrural,
      preco_sem_funrural: dadosGerais.preco_sem_funrural,
      tecnologia: dadosGerais.tecnologia ?? "",
    },
  });
  const ownerId = useWatch({ control, name: "proprietario_id" });
  const { fazendas, isLoading: isLoadingFarms, error: farmsError } = useFazendas(ownerId || undefined);

  async function submit(data: AbateGeneralFormData) {
    setServerError("");
    onPendingChange(true);
    try {
      const response = await abateService.updateGeneralData(abateId, dadosGerais, data);
      onSuccess(response.message || "Dados gerais salvos com sucesso.");
    } catch (error) {
      setServerError(getErrorMessage(error));
    } finally {
      onPendingChange(false);
    }
  }

  return (
    <form className="flex min-h-0 flex-col" onSubmit={handleSubmit(submit)} noValidate>
      <div className="min-h-0 overflow-y-auto px-4 py-5 sm:px-6">
        <fieldset disabled={isSubmitting} className="grid gap-4 sm:grid-cols-2 disabled:opacity-70">
          <Field label="Proprietário" id="edit-slaughter-owner" error={errors.proprietario_id?.message}>
            <Controller
              name="proprietario_id"
              control={control}
              render={({ field }) => (
                <Combobox
                  id="edit-slaughter-owner"
                  options={proprietarios.map((owner) => ({ value: String(owner.id), label: owner.ativo ? owner.nome : `${owner.nome} (inativo)`, disabled: !owner.ativo && owner.id !== field.value }))}
                  value={field.value > 0 ? String(field.value) : ""}
                  onValueChange={(value) => {
                    const selectedOwnerId = Number(value);
                    setValue("proprietario_id", Number.isInteger(selectedOwnerId) && selectedOwnerId > 0 ? selectedOwnerId : 0, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
                    setValue("fazenda_id", 0, { shouldDirty: true, shouldTouch: false, shouldValidate: false });
                    clearErrors("fazenda_id");
                  }}
                  placeholder={isLoadingOwners ? "Carregando..." : "Digite para buscar"}
                  emptyMessage="Nenhum proprietário encontrado."
                  disabled={isLoadingOwners}
                  invalid={Boolean(errors.proprietario_id)}
                  describedBy={errors.proprietario_id ? "edit-slaughter-owner-error" : undefined}
                />
              )}
            />
            {ownersError ? <p role="alert" className="text-sm text-red-600">{ownersError}</p> : null}
          </Field>

          <Field label="Fazenda" id="edit-slaughter-farm" error={errors.fazenda_id?.message}>
            <Controller
              name="fazenda_id"
              control={control}
              render={({ field }) => (
                <Combobox
                  id="edit-slaughter-farm"
                  options={fazendas.map((farm) => ({ value: String(farm.id), label: farm.ativo ? farm.nome : `${farm.nome} (inativa)`, disabled: !farm.ativo && farm.id !== field.value }))}
                  value={field.value > 0 ? String(field.value) : ""}
                  onValueChange={(value) => {
                    const selectedFarmId = Number(value);
                    setValue("fazenda_id", Number.isInteger(selectedFarmId) && selectedFarmId > 0 ? selectedFarmId : 0, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
                  }}
                  placeholder={isLoadingFarms ? "Carregando..." : "Digite para buscar"}
                  emptyMessage="Nenhuma fazenda encontrada."
                  disabled={!ownerId || isLoadingFarms}
                  invalid={Boolean(errors.fazenda_id)}
                  describedBy={errors.fazenda_id ? "edit-slaughter-farm-error" : undefined}
                />
              )}
            />
            {farmsError ? <p role="alert" className="text-sm text-red-600">{farmsError}</p> : null}
          </Field>

          <Field label="Data do abate" id="edit-slaughter-date" error={errors.data_abate?.message}><Input id="edit-slaughter-date" type="date" className="h-10" aria-invalid={Boolean(errors.data_abate)} aria-describedby={errors.data_abate ? "edit-slaughter-date-error" : undefined} {...register("data_abate")} /></Field>
          <Field label="Número do lote" id="edit-slaughter-lot" error={errors.numero_lote?.message}><Input id="edit-slaughter-lot" inputMode="numeric" className="h-10" aria-invalid={Boolean(errors.numero_lote)} aria-describedby={errors.numero_lote ? "edit-slaughter-lot-error" : undefined} {...register("numero_lote")} /></Field>
          <Field label="Frigorífico" id="edit-slaughter-plant" error={errors.nome_frigorifico?.message}><Input id="edit-slaughter-plant" className="h-10" aria-invalid={Boolean(errors.nome_frigorifico)} aria-describedby={errors.nome_frigorifico ? "edit-slaughter-plant-error" : undefined} {...register("nome_frigorifico")} /></Field>
          <Field label="Distância até o frigorífico (km)" id="edit-slaughter-distance" error={errors.distancia_frigorifico?.message}><Input id="edit-slaughter-distance" inputMode="decimal" placeholder="0,00" className="h-10" aria-invalid={Boolean(errors.distancia_frigorifico)} aria-describedby={errors.distancia_frigorifico ? "edit-slaughter-distance-error" : undefined} {...register("distancia_frigorifico")} /></Field>
          <Field label="Categoria animal" id="edit-slaughter-category" error={errors.categoria_animal?.message}><Input id="edit-slaughter-category" className="h-10" aria-invalid={Boolean(errors.categoria_animal)} aria-describedby={errors.categoria_animal ? "edit-slaughter-category-error" : undefined} {...register("categoria_animal")} /></Field>
          <Field label="Tecnologia" id="edit-slaughter-technology" error={errors.tecnologia?.message}><Input id="edit-slaughter-technology" className="h-10" aria-invalid={Boolean(errors.tecnologia)} aria-describedby={errors.tecnologia ? "edit-slaughter-technology-error" : undefined} {...register("tecnologia")} /></Field>
          <Field label="Preço com Funrural" id="edit-slaughter-funrural-price" error={errors.preco_funrural?.message}><Input id="edit-slaughter-funrural-price" className="h-10" aria-invalid={Boolean(errors.preco_funrural)} aria-describedby={errors.preco_funrural ? "edit-slaughter-funrural-price-error" : undefined} {...register("preco_funrural")} /></Field>
          <Field label="Preço sem Funrural" id="edit-slaughter-no-funrural-price" error={errors.preco_sem_funrural?.message}><Input id="edit-slaughter-no-funrural-price" className="h-10" aria-invalid={Boolean(errors.preco_sem_funrural)} aria-describedby={errors.preco_sem_funrural ? "edit-slaughter-no-funrural-price-error" : undefined} {...register("preco_sem_funrural")} /></Field>
        </fieldset>

        {serverError ? <Alert variant="destructive" className="mt-4"><AlertTitle>Não foi possível salvar os dados gerais</AlertTitle><AlertDescription>{serverError}</AlertDescription></Alert> : null}
      </div>
      <div className="flex flex-col-reverse gap-2 border-t bg-zinc-50 px-4 py-4 sm:flex-row sm:justify-end sm:px-6">
        <Button type="button" variant="outline" className="h-10" disabled={isSubmitting} onClick={onCancel}>Cancelar</Button>
        <Button type="submit" className="h-10" disabled={isSubmitting}>{isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : null}{isSubmitting ? "Salvando..." : "Salvar dados gerais"}</Button>
      </div>
    </form>
  );
}

function Field({ label, id, error, children }: { label: string; id: string; error?: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}{error ? <p id={`${id}-error`} className="text-sm text-red-600">{error}</p> : null}</div>;
}
