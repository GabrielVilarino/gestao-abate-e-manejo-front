import type {
  AcabamentoCarcaca,
  DistribuicaoPeso,
  QuantidadeAnimal,
} from "@/features/abates/types/abate";
import type {
  AcabamentoCarcacaValue,
  DistribuicaoPesoValue,
} from "@/features/abates/types/abate-options";

export function aggregateDistribuicaoPeso(items: DistribuicaoPeso[]) {
  const totals = new Map<DistribuicaoPesoValue, { qtd_animais: number; peso_total: number }>();

  items.forEach((item) => {
    const current = totals.get(item.classificacao);
    totals.set(item.classificacao, {
      qtd_animais: (current?.qtd_animais ?? 0) + item.qtd_animais,
      peso_total: (current?.peso_total ?? 0) + item.peso_total,
    });
  });

  return totals;
}

export function aggregateAcabamentoCarcaca(items: AcabamentoCarcaca[]) {
  const totals = new Map<AcabamentoCarcacaValue, number>();

  items.forEach((item) => {
    totals.set(item.acabamento, (totals.get(item.acabamento) ?? 0) + item.qtd_animais);
  });

  return totals;
}

export function aggregateQuantidadeAnimal(items: QuantidadeAnimal[]) {
  const totals = new Map<number, number>();

  items.forEach((item) => {
    totals.set(item.denticao, (totals.get(item.denticao) ?? 0) + item.qtd_animais);
  });

  return totals;
}
