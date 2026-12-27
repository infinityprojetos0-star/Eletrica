/**
 * Curto-circuito pelo método das impedâncias (IEC 60909 simplificado) e seletividade.
 * Icc máx.: c = 1,05 e ρ a 20 °C. Icc mín.: c = 0,95 e ρ em operação (NBR 5410).
 */

const RHO20 = { cu: 0.0178, al: 0.0287 };
const RHO_OP = { cu: 0.0225, al: 0.036 };
/** Reatância típica de cabo BT (Ω/m) */
const X_CABO = 0.00008;
const ICN_PADRAO = [3, 4.5, 6, 10, 15, 20, 25, 36, 50];

const mag = (r, x) => Math.sqrt(r * r + x * x);

function trecho(L, S, material, rhoTab) {
  const len = Math.max(0, Number(L) || 0);
  const sec = Number(S) || 0;
  if (!len || !sec) return { r: 0, x: 0 };
  const rho = rhoTab[material === "al" ? "al" : "cu"];
  return { r: (rho * len) / sec, x: X_CABO * len };
}

/**
 * input: trafoKva, zPct, tensaoFF, sccMvaRede, ramal{L,S,material}, alimentador{L,S,material},
 * circuito{L,S,material}
 */
export function calcularCurto(input: any = {}) {
  const V = Number(input.tensaoFF) || 220;
  const U0 = V / Math.sqrt(3);
  const S = (Number(input.trafoKva) || 75) * 1000;
  const zPct = Number(input.zPct) > 0 ? Number(input.zPct) : 3.5;
  const scc = (Number(input.sccMvaRede) || 100) * 1e6;

  const zRede = (1.1 * V * V) / scc;
  const zTr = (zPct / 100) * ((V * V) / S);
  // X/R ≈ 2 em transformadores de distribuição
  const rTr = zTr / Math.sqrt(5);
  const xTr = (2 * zTr) / Math.sqrt(5);
  const fonte = { r: rTr + zRede * 0.1, x: xTr + zRede * 0.995 };

  const ramal = input.ramal || {};
  const alim = input.alimentador || {};
  const circ = input.circuito || {};
  const tRamalMax = trecho(ramal.L, ramal.S, ramal.material || "al", RHO20);
  const tAlimMax = trecho(alim.L, alim.S, alim.material || "cu", RHO20);
  const tCircMin = trecho(circ.L, circ.S, circ.material || "cu", RHO_OP);
  const tRamalMin = trecho(ramal.L, ramal.S, ramal.material || "al", RHO_OP);
  const tAlimMin = trecho(alim.L, alim.S, alim.material || "cu", RHO_OP);

  const ponto = (trechos, c, loop) => {
    let r = fonte.r;
    let x = fonte.x;
    trechos.forEach((t) => {
      r += loop ? 2 * t.r : t.r;
      x += loop ? 2 * t.x : t.x;
    });
    const z = mag(r, x);
    return z > 0 ? (c * (loop ? U0 : V / Math.sqrt(3))) / z : 0;
  };

  const icc3Trafo = ponto([], 1.05, false);
  const icc3Padrao = ponto([tRamalMax], 1.05, false);
  const icc3Qdc = ponto([tRamalMax, tAlimMax], 1.05, false);
  const icc1Qdc = ponto([tRamalMax, tAlimMax], 1.05, true);
  const icc2Qdc = (icc3Qdc * Math.sqrt(3)) / 2;
  const iccMinFim = circ.L > 0 && circ.S > 0 ? ponto([tRamalMin, tAlimMin, tCircMin], 0.95, true) : null;

  const iccMaxQdcKA = Math.max(icc3Qdc, icc1Qdc) / 1000;
  const icnSugerido = ICN_PADRAO.find((v) => v + 1e-9 >= iccMaxQdcKA) || ICN_PADRAO[ICN_PADRAO.length - 1];
  const icnInformado = Number(input.icnKA) || null;
  const kA = (a) => Math.round((a / 1000) * 100) / 100;
  const checklist = [
    { status: "ok", label: "Icc trifásico no secundário do trafo", detail: `${kA(icc3Trafo)} kA` },
    { status: "ok", label: "Icc trifásico no padrão", detail: `${kA(icc3Padrao)} kA` },
    { status: "ok", label: "Icc máximo no QDC", detail: `3F ${kA(icc3Qdc)} kA · 2F ${kA(icc2Qdc)} kA · F-N ${kA(icc1Qdc)} kA` }
  ];
  if (icnInformado) {
    checklist.push({
      status: icnInformado + 1e-9 >= iccMaxQdcKA ? "ok" : "fail",
      label: "Capacidade de interrupção dos disjuntores",
      detail: `Icn ${icnInformado} kA ${icnInformado >= iccMaxQdcKA ? "≥" : "<"} Icc ${kA(Math.max(icc3Qdc, icc1Qdc))} kA`
    });
  }
  if (iccMinFim != null) {
    checklist.push({ status: "ok", label: "Icc mínimo no fim do circuito (F-N)", detail: `${Math.round(iccMinFim)} A` });
  }
  return {
    zTrafoOhm: zTr,
    icc3TrafoKA: kA(icc3Trafo),
    icc3PadraoKA: kA(icc3Padrao),
    icc3QdcKA: kA(icc3Qdc),
    icc2QdcKA: kA(icc2Qdc),
    icc1QdcKA: kA(icc1Qdc),
    iccMaxQdcKA: Math.round(iccMaxQdcKA * 100) / 100,
    iccMinFimA: iccMinFim != null ? Math.round(iccMinFim) : null,
    icnSugeridoKA: icnSugerido,
    checklist,
    avisos:
      icnInformado && icnInformado < iccMaxQdcKA
        ? [`Disjuntores com Icn ${icnInformado} kA não interrompem o curto de ${kA(Math.max(icc3Qdc, icc1Qdc))} kA no QDC — use ≥ ${icnSugerido} kA.`]
        : []
  };
}

/** Faixa de disparo magnético (múltiplos de In) — NBR NM 60898 */
const FAIXA_MAG = { B: [3, 5], C: [5, 10], D: [10, 20] };

/**
 * Seletividade entre disjuntor a montante (geral) e a jusante (circuito) e entre DRs.
 */
export function verificarSeletividade(input: any = {}) {
  const inM = Number(input.inMontante) || 0;
  const inJ = Number(input.inJusante) || 0;
  const cM = String(input.curvaMontante || "C").toUpperCase();
  const cJ = String(input.curvaJusante || "C").toUpperCase();
  const iccA = (Number(input.iccKA) || 0) * 1000;
  const checklist = [];
  const avisos = [];

  const razao = inJ > 0 ? inM / inJ : 0;
  const okSobrecarga = razao >= 1.6 - 1e-9;
  checklist.push({
    status: okSobrecarga ? "ok" : "fail",
    label: "Sobrecarga (In montante ≥ 1,6 × In jusante)",
    detail: `${inM} A / ${inJ} A = ${razao.toFixed(2)}`
  });

  const imMontMin = (FAIXA_MAG[cM] || FAIXA_MAG.C)[0] * inM;
  const imJusMax = (FAIXA_MAG[cJ] || FAIXA_MAG.C)[1] * inJ;
  const limite = imMontMin;
  let statusCurto = "ok";
  let detCurto;
  if (imJusMax >= imMontMin) {
    statusCurto = "fail";
    detCurto = `Faixas magnéticas se sobrepõem (jusante até ${imJusMax} A ≥ montante a partir de ${imMontMin} A)`;
  } else if (iccA > limite) {
    statusCurto = "warn";
    detCurto = `Seletividade parcial até ${limite} A — Icc no ponto ${Math.round(iccA)} A (consulte tabela do fabricante)`;
  } else {
    detCurto = `Total: Icc ${Math.round(iccA)} A < disparo do montante ${limite} A`;
  }
  checklist.push({ status: statusCurto, label: "Curto-circuito (amperimétrica)", detail: detCurto });

  if (input.drMontanteMa || input.drJusanteMa) {
    const dM = Number(input.drMontanteMa) || 0;
    const dJ = Number(input.drJusanteMa) || 0;
    const tipoS = !!input.drMontanteS;
    const okDr = dM >= 3 * dJ && tipoS;
    checklist.push({
      status: okDr ? "ok" : "fail",
      label: "DR (montante tipo S e IΔn ≥ 3 × jusante)",
      detail: `${dM} mA${tipoS ? " S" : ""} / ${dJ} mA`
    });
    if (!okDr) {
      avisos.push(
        "Dois DRs em série só são seletivos se o de cima for tipo S (retardado) e IΔn ≥ 3× o de baixo (ex.: 300 mA S + 30 mA)."
      );
    }
  }
  if (!okSobrecarga) avisos.push("Aumente o disjuntor geral ou reduza o do circuito para ter seletividade na sobrecarga.");
  if (statusCurto === "fail") avisos.push("Use curva mais alta no geral (ex.: D) ou disjuntor geral maior para separar as faixas magnéticas.");
  const nivel = checklist.some((i) => i.status === "fail") ? "fail" : checklist.some((i) => i.status === "warn") ? "warn" : "ok";
  return { nivel, limiteSeletividadeA: limite, checklist, avisos };
}
