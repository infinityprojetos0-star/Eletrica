/** Aterramento, equipotencialização, banheiro (NBR 5410 9.1) e motores (NBR 5410 6.5.1). */
import { tabelaIz, fatorK, DISJUNTORES, secaoComercialAcima } from "../nbr5410";

const st = (ok, warn = false) => (ok ? "ok" : warn ? "warn" : "fail");
const nivelDe = (checklist) =>
  checklist.some((i) => i.status === "fail") ? "fail" : checklist.some((i) => i.status === "warn") ? "warn" : "ok";

/** BS 7430 / IEEE 142 — fator λ para hastes alinhadas */
const LAMBDA_LINHA = { 1: 0, 2: 1, 3: 1.66, 4: 2.15, 5: 2.54, 6: 2.87, 7: 3.15, 8: 3.39, 9: 3.61, 10: 3.81 };

export function resistenciaHaste({ rho, comprimentoM = 2.4, diametroMm = 15.9 }: any = {}) {
  const r = Number(rho) || 0;
  const L = Number(comprimentoM) || 2.4;
  const d = (Number(diametroMm) || 15.9) / 1000;
  if (!(r > 0) || !(L > 0) || !(d > 0)) return 0;
  return (r / (2 * Math.PI * L)) * Math.log((4 * L) / d);
}

/**
 * input: rho (Ω·m), nHastes, comprimentoM, diametroMm, espacamentoM, esquema, idnMa, maiorPeMm2, secaoFaseMm2
 */
export function calcularAterramento(input: any = {}) {
  const n = Math.max(1, Math.min(10, Math.round(Number(input.nHastes) || 1)));
  const L = Number(input.comprimentoM) || 2.4;
  const s = Number(input.espacamentoM) || L;
  const rho = Number(input.rho) || 100;
  const r1 = resistenciaHaste({ rho, comprimentoM: L, diametroMm: input.diametroMm });
  const alpha = rho / (2 * Math.PI * r1 * s);
  const rN = n === 1 ? r1 : (r1 / n) * (1 + LAMBDA_LINHA[n] * alpha);
  const esquema = String(input.esquema || "TN").toUpperCase();
  const idn = (Number(input.idnMa) || 30) / 1000;
  const raMaxTT = 50 / idn;
  const checklist = [];
  const avisos = [];

  checklist.push({ status: "ok", label: "Resistência de 1 haste", detail: `${r1.toFixed(1)} Ω (ρ ${rho} Ω·m, ${L} m)` });
  if (n > 1) checklist.push({ status: "ok", label: `${n} hastes alinhadas a ${s} m`, detail: `${rN.toFixed(1)} Ω` });
  if (s < L) {
    checklist.push({ status: "warn", label: "Espaçamento entre hastes", detail: `${s} m < comprimento ${L} m — hastes se sobrepõem` });
  }
  if (esquema === "TT") {
    checklist.push({
      status: st(rN * idn <= 50),
      label: "TT: RA · IΔn ≤ 50 V",
      detail: `${rN.toFixed(1)} Ω × ${idn * 1000} mA = ${(rN * idn).toFixed(2)} V (RA máx ${Math.round(raMaxTT)} Ω)`
    });
  }
  checklist.push({
    status: st(rN <= 10, true),
    label: "Recomendação prática (≤ 10 Ω, NBR 5419 / concessionária)",
    detail: `${rN.toFixed(1)} Ω`
  });
  if (rN > 10) {
    let nNec = n;
    for (let k = n + 1; k <= 10; k++) {
      const rk = (r1 / k) * (1 + LAMBDA_LINHA[k] * alpha);
      if (rk <= 10) {
        nNec = k;
        break;
      }
    }
    avisos.push(
      nNec > n
        ? `Para chegar a 10 Ω use ${nNec} hastes alinhadas (ou trate o solo).`
        : "Mesmo com 10 hastes não chega a 10 Ω — trate o solo, use malha ou hastes mais longas."
    );
  }

  const maiorPe = Number(input.maiorPeMm2) || Number(input.secaoFaseMm2) || 10;
  const eqp = Math.min(25, Math.max(6, secaoComercialAcima(maiorPe / 2)));
  checklist.push({
    status: "ok",
    label: "Equipotencialização principal (6.4.2.1)",
    detail: `${eqp} mm² Cu (≥ metade do maior PE ${maiorPe} mm², mín. 6, máx. 25)`
  });
  const condAterr = Math.max(maiorPe, 16);
  checklist.push({
    status: "ok",
    label: "Condutor de aterramento enterrado",
    detail: `${condAterr} mm² Cu protegido contra corrosão (nu sem proteção: ≥ 25 mm² Cu)`
  });
  checklist.push({
    status: "ok",
    label: "Equipotencialização suplementar",
    detail: "Massa–massa ≥ menor PE · massa–elemento ≥ metade do PE · mín. 2,5 mm² protegido / 4 mm² sem proteção"
  });
  return {
    r1Ohm: Math.round(r1 * 10) / 10,
    rTotalOhm: Math.round(rN * 10) / 10,
    raMaxTTOhm: Math.round(raMaxTT),
    equipotencialMm2: eqp,
    condutorAterramentoMm2: condAterr,
    nivel: nivelDe(checklist),
    checklist,
    avisos
  };
}

/**
 * NBR 5410 9.1 — volumes do banheiro.
 * Volume 0: interior do box/banheira. Volume 1: acima do 0 até 2,25 m.
 * Volume 2: 0,60 m além do volume 1 até 2,25 m.
 */
export function volumeBanheiro(distanciaBoxM, alturaM = 1) {
  const d = Number(distanciaBoxM);
  const h = Number(alturaM);
  if (Number.isFinite(h) && h > 2.25) return "fora";
  if (!Number.isFinite(d)) return "fora";
  if (d <= 0) return h <= 0.05 ? "0" : "1";
  if (d <= 0.6 + 1e-9) return "2";
  return "fora";
}

export function verificarBanheiro(input: any = {}) {
  const checklist = [];
  const avisos = [];
  const vTom = volumeBanheiro(input.distTomadaBoxM, input.alturaTomadaM ?? 1.1);
  checklist.push({
    status: st(vTom === "fora"),
    label: "Tomada fora dos volumes 0, 1 e 2",
    detail: vTom === "fora" ? `${input.distTomadaBoxM} m do box` : `Está no volume ${vTom} — afaste a mais de 0,60 m do box`
  });
  const vInt = volumeBanheiro(input.distInterruptorBoxM, input.alturaInterruptorM ?? 1.3);
  checklist.push({
    status: st(vInt === "fora"),
    label: "Interruptor fora dos volumes 0, 1 e 2",
    detail: vInt === "fora" ? `${input.distInterruptorBoxM} m do box` : `Está no volume ${vInt} (só SELV ≤ 12 V é permitido)`
  });
  const vLum = volumeBanheiro(input.distLuminariaBoxM ?? 1, input.alturaLuminariaM ?? 2.5);
  const ip = Number(String(input.ipLuminaria || "IPX0").replace(/\D/g, "").slice(-1)) || 0;
  if (vLum === "0") {
    checklist.push({ status: "fail", label: "Luminária no volume 0", detail: "Só SELV ≤ 12 V com IPX7" });
  } else if (vLum === "1" || vLum === "2") {
    checklist.push({
      status: st(ip >= 4),
      label: `Luminária no volume ${vLum} (IPX4 mínimo)`,
      detail: `Grau informado IPX${ip}${vLum === "1" ? " · volume 1: SELV ou classe II recomendada" : ""}`
    });
  } else {
    checklist.push({ status: "ok", label: "Luminária fora dos volumes", detail: `Altura ${input.alturaLuminariaM ?? 2.5} m` });
  }
  const lumAlta = (Number(input.alturaLuminariaM) || 0) >= 2.5;
  checklist.push({
    status: st(!!input.drTodos),
    label: "DR ≤ 30 mA nos circuitos do banheiro (5.1.3.2.2)",
    detail: input.drTodos ? "Previsto" : lumAlta ? "Falta DR (iluminação ≥ 2,50 m pode ficar sem)" : "Falta DR"
  });
  checklist.push({
    status: st(!!input.chuveiroComPE),
    label: "Chuveiro/aquecedor com condutor de proteção",
    detail: input.chuveiroComPE ? "PE ligado" : "Ligue o fio terra do chuveiro"
  });
  checklist.push({
    status: st(!!input.equipotencialLocal, true),
    label: "Equipotencialização local (9.1.3)",
    detail: input.equipotencialLocal
      ? "Tubulações metálicas e massas ligadas"
      : "Ligue tubulações metálicas e massas acessíveis ao PE (dispensável se todo o banheiro tiver DR 30 mA)"
  });
  if (vTom !== "fora") avisos.push("Tomadas a menos de 0,60 m do box só com transformador separador (barbeador) ou SELV.");
  return { volumes: { tomada: vTom, interruptor: vInt, luminaria: vLum }, nivel: nivelDe(checklist), checklist, avisos };
}

const PARTIDAS = [
  { id: "direta", label: "Direta", fatorIp: 1 },
  { id: "estrela-triangulo", label: "Estrela-triângulo", fatorIp: 1 / 3 },
  { id: "compensadora", label: "Chave compensadora (65%)", fatorIp: 0.42 },
  { id: "soft", label: "Soft-starter", fatorIp: 0.5 },
  { id: "inversor", label: "Inversor de frequência", fatorIp: 0.2 }
];

/**
 * input: potencia, unidade ("cv"|"kw"), tensaoV, fases, rendimento, fp, ipIn, partida, comprimentoM,
 * metodoId, material, isolacao
 */
export function dimensionarMotor(input: any = {}) {
  const pot = Number(input.potencia) || 0;
  const pW = String(input.unidade || "cv") === "kw" ? pot * 1000 : pot * 735.5;
  const V = Number(input.tensaoV) || 220;
  const fases = Number(input.fases) === 3 ? 3 : 1;
  const eta = Math.min(1, Math.max(0.5, Number(input.rendimento) || 0.85));
  const fp = Math.min(1, Math.max(0.5, Number(input.fp) || 0.85));
  const ipIn = Number(input.ipIn) || 7;
  const partida = PARTIDAS.find((p) => p.id === input.partida) || PARTIDAS[0];
  const In = pW / ((fases === 3 ? Math.sqrt(3) : 1) * V * eta * fp);
  const Ip = In * ipIn * partida.fatorIp;
  const material = input.material || "cu";
  const isolacao = input.isolacao || "pvc";
  const metodoId = input.metodoId || "B1";
  const { k } = fatorK(input.agrupamentoId || "1", input.tempId || "30", { isolacao, metodoId });
  const { tabela } = tabelaIz({ metodoId, material, isolacao, nCarregados: fases === 3 ? 3 : 2 });
  const L = Number(input.comprimentoM) || 0;
  const rho = material === "al" ? 0.036 : 0.0225;
  const fq = fases === 3 ? Math.sqrt(3) : 2;
  const quedaPct = (S, I, cos) => {
    const sin = Math.sqrt(1 - cos * cos);
    return (100 * fq * L * I * ((rho / S) * cos + 0.00008 * sin)) / V;
  };
  let cabo = tabela.find((c) => c.iz * k + 1e-9 >= 1.25 * In) || tabela[tabela.length - 1];
  for (const c of tabela) {
    if (c.secao < cabo.secao) continue;
    if (quedaPct(c.secao, In, fp) <= 4 && quedaPct(c.secao, Ip, 0.3) <= 10) {
      cabo = c;
      break;
    }
    cabo = c;
  }
  const dvRegime = quedaPct(cabo.secao, In, fp);
  const dvPartida = quedaPct(cabo.secao, Ip, 0.3);
  // Curva D: disparo magnético a partir de 10 × In do disjuntor
  const disjuntor =
    DISJUNTORES.find((d) => d + 1e-9 >= In && d * 10 > Ip && d <= cabo.iz * k + 1e-9) ||
    DISJUNTORES.find((d) => d + 1e-9 >= In && d * 10 > Ip) ||
    DISJUNTORES[DISJUNTORES.length - 1];
  const checklist = [
    { status: "ok", label: "Corrente nominal", detail: `In ≈ ${In.toFixed(1)} A (η ${eta}, cos φ ${fp})` },
    { status: "ok", label: `Corrente de partida (${partida.label})`, detail: `≈ ${Ip.toFixed(0)} A` },
    {
      status: st(cabo.iz * k + 1e-9 >= 1.25 * In),
      label: "Cabo ≥ 1,25 × In (6.5.1.3)",
      detail: `${cabo.secao} mm² · Iz·k ${(cabo.iz * k).toFixed(1)} A ≥ ${(1.25 * In).toFixed(1)} A`
    },
    { status: st(dvRegime <= 4, dvRegime <= 7), label: "Queda em regime", detail: `${dvRegime.toFixed(2)}%` },
    { status: st(dvPartida <= 10), label: "Queda na partida ≤ 10% (6.5.1.3.3)", detail: `${dvPartida.toFixed(2)}% (cos φ partida 0,3)` },
    {
      status: st(disjuntor * 10 > Ip && disjuntor <= cabo.iz * k + 1e-9, true),
      label: "Disjuntor curva D (ou disjuntor-motor)",
      detail: `${disjuntor} A — não dispara na partida (10×In ${disjuntor * 10} A > ${Ip.toFixed(0)} A)`
    }
  ];
  const avisos = [];
  if (fases === 1 && pot > (String(input.unidade || "cv") === "kw" ? 0.75 : 1)) {
    avisos.push("EDP ES: motor monofásico acima de 1 cv em rede monofásica exige consulta à concessionária.");
  }
  if (fases === 3 && partida.id === "direta" && pW > 5 * 735.5) {
    avisos.push("Acima de 5 cv a EDP exige partida indireta (estrela-triângulo, compensadora ou soft-starter).");
  }
  if (disjuntor > cabo.iz * k) {
    avisos.push("Use disjuntor-motor (ajuste térmico ≈ In) ou relé térmico — o disjuntor que suporta a partida não protege o cabo contra sobrecarga.");
  }
  return {
    inA: Math.round(In * 100) / 100,
    ipA: Math.round(Ip),
    secao: cabo.secao,
    disjuntor,
    quedaRegimePct: Math.round(dvRegime * 100) / 100,
    quedaPartidaPct: Math.round(dvPartida * 100) / 100,
    nivel: nivelDe(checklist),
    checklist,
    avisos
  };
}

export { PARTIDAS };
