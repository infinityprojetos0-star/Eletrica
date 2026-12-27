/** Seção do neutro e harmônicas — NBR 5410 6.2.6 / Tabela 48 e IEC 60364-5-52 Anexo E. */
import { tabelaIz, fatorK } from "../nbr5410";

/** Tabela 48 — seção reduzida do neutro (circuito trifásico equilibrado, h3 ≤ 15%) */
const NEUTRO_REDUZIDO = {
  35: 25, 50: 25, 70: 35, 95: 50, 120: 70, 150: 70, 185: 95, 240: 120, 300: 150
};

/**
 * Dimensiona fase e neutro em circuito 3F+N com 3ª harmônica.
 * h3 ≤ 15%: pela fase (neutro pode reduzir pela Tabela 48 se S > 25 mm²);
 * 15–33%: pela fase com fator 0,86; 33–45%: pelo neutro (IN = 3·h3·Ib) com 0,86; > 45%: pelo neutro.
 */
export function dimensionarNeutro(input: any = {}) {
  const ib = Math.max(0, Number(input.ib) || 0);
  const h3 = Math.max(0, Number(input.h3Pct) || 0) / 100;
  const metodoId = input.metodoId || "B1";
  const material = input.material || "cu";
  const isolacao = input.isolacao || "pvc";
  const { k } = fatorK(input.agrupamentoId || "1", input.tempId || "30", { isolacao, metodoId });
  const { tabela } = tabelaIz({ metodoId, material, isolacao, nCarregados: 3 });
  const iN = 3 * h3 * ib;

  let fh;
  let base;
  let criterio;
  if (h3 <= 0.15) {
    fh = 1;
    base = ib;
    criterio = "h3 ≤ 15%: seção pela corrente de fase";
  } else if (h3 <= 0.33) {
    fh = 0.86;
    base = ib;
    criterio = "15% < h3 ≤ 33%: pela fase com fator 0,86 · neutro = fase";
  } else if (h3 <= 0.45) {
    fh = 0.86;
    base = iN;
    criterio = "33% < h3 ≤ 45%: pela corrente de neutro (3·h3·Ib) com fator 0,86";
  } else {
    fh = 1;
    base = iN;
    criterio = "h3 > 45%: pela corrente de neutro (3·h3·Ib)";
  }
  const need = base / (fh * k);
  const cabo = tabela.find((c) => c.iz + 1e-9 >= need) || tabela[tabela.length - 1];
  const secaoFase = cabo.secao;
  let secaoNeutro = secaoFase;
  let reduzido = false;
  if (h3 <= 0.15 && input.equilibrado !== false && secaoFase > 25 && NEUTRO_REDUZIDO[secaoFase]) {
    secaoNeutro = NEUTRO_REDUZIDO[secaoFase];
    reduzido = true;
  }
  const avisos = [];
  if (cabo.iz + 1e-9 < need) avisos.push("Corrente acima da tabela embutida — consulte projeto.");
  if (reduzido) avisos.push("Neutro reduzido só vale com carga equilibrada e h3 ≤ 15%, e o neutro protegido contra sobrecorrente.");
  if (h3 > 0.33) avisos.push(`Neutro conduz mais que a fase: IN ≈ ${iN.toFixed(1)} A > Ib ${ib.toFixed(1)} A.`);
  return {
    ib,
    h3Pct: h3 * 100,
    iNeutroA: Math.round(iN * 100) / 100,
    fatorHarmonica: fh,
    k,
    correnteDimensionamentoA: Math.round(need * 100) / 100,
    secaoFase,
    secaoNeutro,
    reduzido,
    criterio,
    checklist: [
      { status: "ok", label: "Critério", detail: criterio },
      { status: "ok", label: "Seção das fases", detail: `${secaoFase} mm² (Iz ${cabo.iz} A · 3 carregados)` },
      { status: h3 > 0.33 ? "warn" : "ok", label: "Seção do neutro", detail: `${secaoNeutro} mm²${reduzido ? " (Tabela 48)" : ""} · IN ≈ ${iN.toFixed(1)} A` }
    ],
    avisos
  };
}
