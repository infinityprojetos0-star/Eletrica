/**
 * Padrão de entrada — EDP Espírito Santo, PT.DT.PDN.00061 v13 (vigência 14/04/2026),
 * "Fornecimento de Energia Elétrica em Tensão Secundária — Edificações Individuais".
 * Categoria escolhida pela CARGA INSTALADA (kW), não pela demanda.
 */

export const NORMA_EDP = "EDP ES PT.DT.PDN.00061 v13 (14/04/2026)";

export const REDES_EDP = [
  { id: "127/220", label: "Trifásica 127/220 V (padrão ES)" },
  { id: "220/380", label: "Trifásica 220/380 V (Alegre, Rive, Guaçuí, Celina)" },
  { id: "127/254", label: "Monofásica 127/254 V (rural — categoria UR)" }
];

/**
 * Tabela 1 (A–E). maxW = carga instalada máxima; cuMm2 = condutor de entrada após o medidor;
 * terraMm2 = cobre nu; motorCv = maior motor; partida = tipo exigido.
 */
const TABELA_EDP = {
  "127/220": [
    { cat: "U", fases: 1, dj: 63, polos: 1, maxW: 9000, ramalAl: 16, cuMm2: 16, eletroduto: "PVC 32 mm / aço 32 mm", terraMm2: 10, motorCv: 1, partida: "Direta" },
    { cat: "D", fases: 2, dj: 63, polos: 2, maxW: 15000, ramalAl: 16, cuMm2: 16, eletroduto: "PVC 40 mm / aço 32 mm", terraMm2: 10, motorCv: 3, partida: "Direta" },
    { cat: "T1", fases: 3, dj: 63, polos: 3, maxW: 26000, ramalAl: 16, cuMm2: 16, eletroduto: "PVC 50 mm / aço 40 mm", terraMm2: 10, motorCv: 7.5, partida: "Estrela-triângulo" },
    { cat: "T2", fases: 3, dj: 80, polos: 3, maxW: 34000, ramalAl: 25, cuMm2: 25, eletroduto: "PVC 50 mm / aço 40 mm", terraMm2: 10, motorCv: 7.5, partida: "Estrela-triângulo" },
    { cat: "T3", fases: 3, dj: 100, polos: 3, maxW: 41000, ramalAl: 35, cuMm2: 35, eletroduto: "PVC 60 mm / aço 50 mm", terraMm2: 16, motorCv: 15, partida: "Compensadora (≥ 65% Un)", consumidorAteMedidor: true },
    { cat: "T4", fases: 3, dj: 150, polos: 3, maxW: 57000, ramalAl: 70, cuMm2: 70, eletroduto: "PVC 75 mm / aço 65 mm", terraMm2: 25, motorCv: 25, partida: "Compensadora (≥ 65% Un)", consumidorAteMedidor: true },
    { cat: "T5", fases: 3, dj: 200, polos: 3, maxW: 75000, ramalAl: 120, cuMm2: 95, eletroduto: "PVC 85 mm / aço 80 mm", terraMm2: null, motorCv: 30, partida: "Compensadora (≥ 65% Un)", consumidorAteMedidor: true }
  ],
  "220/380": [
    { cat: "U", fases: 1, dj: 50, polos: 1, maxW: 9000, ramalAl: 16, cuMm2: 16, eletroduto: "PVC 32 mm / aço 25 mm", terraMm2: 10, motorCv: 1, partida: "Direta" },
    { cat: "D", fases: 2, dj: 50, polos: 2, maxW: 15000, ramalAl: 16, cuMm2: 16, eletroduto: "PVC 40 mm / aço 32 mm", terraMm2: 10, motorCv: 3, partida: "Direta" },
    { cat: "T1", fases: 3, dj: 50, polos: 3, maxW: 34000, ramalAl: 16, cuMm2: 16, eletroduto: "PVC 50 mm / aço 40 mm", terraMm2: 10, motorCv: 10, partida: "Estrela-triângulo" },
    { cat: "T2", fases: 3, dj: 63, polos: 3, maxW: 41000, ramalAl: 16, cuMm2: 16, eletroduto: "PVC 50 mm / aço 40 mm", terraMm2: 10, motorCv: 15, partida: "Compensadora (≥ 65% Un)" },
    { cat: "T3", fases: 3, dj: 80, polos: 3, maxW: 47000, ramalAl: 25, cuMm2: 25, eletroduto: "PVC 50 mm / aço 40 mm", terraMm2: 16, motorCv: 20, partida: "Compensadora (≥ 65% Un)" },
    { cat: "T4", fases: 3, dj: 100, polos: 3, maxW: 57000, ramalAl: 35, cuMm2: 35, eletroduto: "PVC 60 mm / aço 50 mm", terraMm2: 16, motorCv: 30, partida: "Compensadora (≥ 65% Un)", consumidorAteMedidor: true },
    { cat: "T5", fases: 3, dj: 125, polos: 3, maxW: 75000, ramalAl: 70, cuMm2: 50, eletroduto: "PVC 75 mm / aço 65 mm", terraMm2: 25, motorCv: 40, partida: "Compensadora (≥ 65% Un)", consumidorAteMedidor: true }
  ],
  "127/254": [
    { cat: "U", fases: 1, dj: 63, polos: 1, maxW: 9000, ramalAl: 16, cuMm2: 16, eletroduto: "PVC 32 mm / aço 25 mm", terraMm2: 10, motorCv: 1, partida: "Direta" },
    { cat: "D1", fases: 2, dj: 63, polos: 2, maxW: 15000, ramalAl: 16, cuMm2: 16, eletroduto: "PVC 40 mm / aço 32 mm", terraMm2: 10, motorCv: 3, partida: "Direta" },
    { cat: "D2", fases: 2, dj: 80, polos: 2, maxW: 20000, ramalAl: 25, cuMm2: 25, eletroduto: "PVC 40 mm / aço 32 mm", terraMm2: 16, motorCv: 3, partida: "Direta" },
    { cat: "D3", fases: 2, dj: 125, polos: 2, maxW: 31000, ramalAl: 35, cuMm2: 50, eletroduto: "PVC 60 mm / aço 50 mm", terraMm2: 16, motorCv: 5, partida: "Direta" },
    { cat: "D4", fases: 2, dj: 150, polos: 2, maxW: 37500, ramalAl: 70, cuMm2: 70, eletroduto: "PVC 75 mm / aço 65 mm", terraMm2: 25, motorCv: 5, partida: "Direta" },
    { cat: "D5", fases: 2, dj: 200, polos: 2, maxW: 50000, ramalAl: 70, cuMm2: 95, eletroduto: "PVC 75 mm / aço 65 mm", terraMm2: 25, motorCv: 5, partida: "Direta", consumidorAteMedidor: true }
  ]
};

/** Tabela 2 — número mínimo de tomadas pela área construída (100 W comuns + 600 W cozinha). */
const TOMADAS_AREA = [
  { max: 8, t100: 1, t600: 1 },
  { max: 15, t100: 3, t600: 1 },
  { max: 20, t100: 4, t600: 2 },
  { max: 30, t100: 5, t600: 2 },
  { max: 50, t100: 6, t600: 3 },
  { max: 70, t100: 7, t600: 3 },
  { max: 90, t100: 8, t600: 3 },
  { max: 110, t100: 9, t600: 3 },
  { max: 140, t100: 10, t600: 3 },
  { max: 170, t100: 11, t600: 3 },
  { max: 200, t100: 12, t600: 3 },
  { max: 220, t100: 13, t600: 3 },
  { max: 250, t100: 14, t600: 3 }
];

export function tomadasMinimasEDP(areaM2) {
  const A = Math.max(0, Number(areaM2) || 0);
  const row = TOMADAS_AREA.find((r) => A <= r.max + 1e-9);
  if (!row) return { t100: null, t600: 3, declarar: true, potenciaW: null };
  return { ...row, declarar: false, potenciaW: row.t100 * 100 + row.t600 * 600 };
}

/**
 * Carga instalada (item 5.4): luz 100 W/ponto (≥ 1 por cômodo), tomadas pela Tabela 2
 * (ou declaradas, se maior) + equipamentos.
 */
export function cargaInstaladaEDP(input: any = {}) {
  const area = Math.max(0, Number(input.areaConstruidaM2) || 0);
  const pontosLuz = Math.max(Number(input.pontosLuz) || 0, Number(input.comodos) || 0);
  const tabela = tomadasMinimasEDP(area);
  const declaradas = Math.max(0, Number(input.tomadasDeclaradas) || 0);
  const t100 = tabela.declarar ? declaradas : Math.max(tabela.t100, declaradas);
  const t600 = Math.max(tabela.t600, Math.max(0, Number(input.tomadasCozinha) || 0));
  const luzW = pontosLuz * 100;
  const tomadasW = t100 * 100 + t600 * 600;
  const equipamentosW = Math.max(0, Number(input.equipamentosW) || 0);
  return {
    luzW,
    tomadasW,
    tomadas100: t100,
    tomadas600: t600,
    equipamentosW,
    totalW: luzW + tomadasW + equipamentosW,
    precisaDeclarar: tabela.declarar && !declaradas
  };
}

/** Enquadramento na categoria de atendimento da EDP ES. */
export function padraoEntradaEDP(input: any = {}) {
  const rede = TABELA_EDP[input.rede] ? input.rede : "127/220";
  const tabela = TABELA_EDP[rede];
  const cargaW = Math.max(0, Number(input.cargaInstaladaW) || 0);
  const fasesMin = input.precisaTresFases ? 3 : input.precisaDuasFases ? 2 : 1;
  const avisos = [];
  const checklist = [];

  if (cargaW > 75000 || (rede === "127/254" && cargaW > 50000)) {
    return {
      rede,
      cargaW,
      categoria: null,
      tensaoPrimaria: true,
      avisos: [
        rede === "127/254"
          ? "Rede monofásica (UR) atende até 50 kW — acima disso, consulte a EDP para adequação da rede."
          : "Carga instalada acima de 75 kW: atendimento em tensão primária (subestação — NBR 14039)."
      ],
      checklist: [{ status: "fail", label: "Limite de baixa tensão", detail: `${(cargaW / 1000).toFixed(1)} kW` }],
      norma: NORMA_EDP
    };
  }

  const cat =
    tabela.find((c) => cargaW <= c.maxW + 1e-9 && (c.fases >= fasesMin || rede === "127/254")) ||
    tabela[tabela.length - 1];
  if (fasesMin > 1 && cargaW < (fasesMin === 3 ? 15000 : 9000)) {
    avisos.push(
      `Categoria ${cat.cat} abaixo da faixa de carga só é permitida porque há equipamento que exige ${fasesMin} fases (nota da Tabela 1).`
    );
  }

  const motorCv = Math.max(0, Number(input.maiorMotorCv) || 0);
  const motorTri = !!input.motorTrifasico;
  let motorOk = motorCv <= cat.motorCv + 1e-9;
  let partida = motorCv > 0 ? (motorCv <= 5 && motorTri ? "Direta" : cat.partida) : "—";
  if (motorCv > 0 && !motorTri && rede !== "127/254" && motorCv > 1) {
    motorOk = false;
    avisos.push("Motores monofásicos limitados a 1 cv em 127/220 V (nota 5).");
  }
  if (motorCv > 0 && motorTri && motorCv > 5) {
    avisos.push(`Motor trifásico > 5 cv: partida com ${cat.partida.toLowerCase()} (nota 7).`);
  }
  if (motorCv > 0 && !motorOk && motorCv > cat.motorCv) {
    avisos.push(`Maior motor ${motorCv} cv acima do limite da categoria ${cat.cat} (${cat.motorCv} cv) — consulte a EDP.`);
  }

  const distM = Number(input.distanciaPosteM);
  if (distM > 30) avisos.push("Padrão a mais de 30 m da rede: vão livre máximo é 30 m — consulte a EDP.");
  if (cat.consumidorAteMedidor) {
    avisos.push("Nesta categoria os condutores até o medidor (> 25 mm²) são do consumidor (nota 11).");
  }
  if (input.geracaoKw > 0) {
    const ig = (Number(input.geracaoKw) * 1000) / ((rede === "220/380" ? 220 : 127) * cat.fases);
    if (ig > cat.dj) {
      avisos.push(
        `Geração distribuída ≈ ${ig.toFixed(0)} A por fase acima do DJ ${cat.dj} A — o padrão deve considerar a maior corrente entre carga e geração (nota 14).`
      );
    }
  }

  checklist.push({ status: "ok", label: "Categoria de atendimento", detail: `${cat.cat} · até ${(cat.maxW / 1000).toFixed(1)} kW` });
  checklist.push({ status: "ok", label: "Proteção geral (após o medidor)", detail: `Disjuntor ${cat.polos === 1 ? "unipolar" : cat.polos === 2 ? "bipolar" : "tripolar"} ${cat.dj} A` });
  checklist.push({ status: "ok", label: "Condutor de entrada (Cu classe 2)", detail: `${cat.cuMm2} mm² fase e neutro` });
  checklist.push({
    status: cat.terraMm2 ? "ok" : "warn",
    label: "Aterramento",
    detail: `${cat.terraMm2 ? `Cobre nu ${cat.terraMm2} mm²` : "Seção conforme norma (consultar)"} · haste aço-cobreada ≥ 2,0 m Ø 16 mm (5/8")`
  });
  if (motorCv > 0) {
    checklist.push({
      status: motorOk ? "ok" : "fail",
      label: "Maior motor",
      detail: `${motorCv} cv ${motorTri ? "trifásico" : "monofásico"} · limite ${cat.motorCv} cv · partida ${partida}`
    });
  }

  return {
    rede,
    cargaW,
    categoria: cat.cat,
    fases: cat.fases,
    disjuntorA: cat.dj,
    polos: cat.polos,
    ramalAlMm2: cat.ramalAl,
    condutorCuMm2: cat.cuMm2,
    eletroduto: cat.eletroduto,
    terraMm2: cat.terraMm2,
    maiorMotorCv: cat.motorCv,
    partida,
    tensaoPrimaria: false,
    avisos,
    checklist,
    norma: NORMA_EDP
  };
}
