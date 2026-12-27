/**
 * Módulos complementares (estimativas de pré-projeto — não substituem o projeto com ART):
 * SPDA NBR 5419, FV NBR 16690, recarga VE NBR 17019, iluminação NBR ISO/CIE 8995-1, MT NBR 14039.
 */
import { tabelaIz, fatorK, DISJUNTORES, secaoPE } from "../nbr5410";

const st = (ok, warn = false) => (ok ? "ok" : warn ? "warn" : "fail");
const nivelDe = (checklist) =>
  checklist.some((i) => i.status === "fail") ? "fail" : checklist.some((i) => i.status === "warn") ? "warn" : "ok";
const r2 = (x) => Math.round(x * 100) / 100;

/* ---------------------------------- SPDA ---------------------------------- */

/** NBR 5419-3 Tabelas 2 e 4 */
const CLASSES_SPDA = {
  I: { esfera: 20, malha: "5 × 5", descida: 10 },
  II: { esfera: 30, malha: "10 × 10", descida: 10 },
  III: { esfera: 45, malha: "15 × 15", descida: 15 },
  IV: { esfera: 60, malha: "20 × 20", descida: 20 }
};

/** NBR 5419-2 Tabela A.1 — fator de localização Cd */
const CD_LOCALIZACAO = [
  { id: "0.25", label: "Cercada por objetos mais altos", cd: 0.25 },
  { id: "0.5", label: "Cercada por objetos da mesma altura ou menores", cd: 0.5 },
  { id: "1", label: "Isolada, sem objetos próximos", cd: 1 },
  { id: "2", label: "Isolada no topo de colina/morro", cd: 2 }
];

const USOS_SPDA = [
  { id: "residencia", label: "Residência", classe: "III" },
  { id: "comercio", label: "Comércio / escritório", classe: "III" },
  { id: "publico", label: "Escola, hospital, igreja, local de reunião", classe: "II" },
  { id: "industria", label: "Indústria", classe: "III" },
  { id: "explosivo", label: "Inflamáveis / explosivos", classe: "I" }
];

export function calcularSPDA(input: any = {}) {
  const L = Number(input.comprimentoM) || 0;
  const W = Number(input.larguraM) || 0;
  const H = Number(input.alturaM) || 0;
  const ng = Number(input.ng) || 5;
  const cd = Number(input.cd) || 0.5;
  const ad = L * W + 2 * 3 * H * (L + W) + Math.PI * (3 * H) ** 2;
  const nd = ng * ad * cd * 1e-6;
  const uso = USOS_SPDA.find((u) => u.id === input.uso) || USOS_SPDA[0];
  const classe = CLASSES_SPDA[input.classe] ? input.classe : uso.classe;
  const p = CLASSES_SPDA[classe];
  const perimetro = 2 * (L + W);
  const descidas = Math.max(2, Math.ceil(perimetro / p.descida));
  let decisao;
  let status;
  if (nd >= 1e-3) {
    decisao = "SPDA necessário (Nd ≥ 10⁻³/ano)";
    status = "fail";
  } else if (nd > 1e-5) {
    decisao = "Faixa intermediária — fazer a análise de risco completa (NBR 5419-2)";
    status = "warn";
  } else {
    decisao = "Frequência baixa — SPDA provavelmente dispensável (confirmar análise de risco)";
    status = "ok";
  }
  if (uso.id === "publico" || uso.id === "explosivo") {
    status = "fail";
    decisao = "Uso exige SPDA independente da frequência (risco de vida/serviço público)";
  }
  const checklist = [
    { status: "ok", label: "Área de exposição equivalente Ad", detail: `${Math.round(ad)} m²` },
    { status, label: "Frequência de descargas Nd = Ng·Ad·Cd·10⁻⁶", detail: `${nd.toExponential(2)} /ano — ${decisao}` },
    { status: "ok", label: `Classe ${classe} — esfera rolante`, detail: `Raio ${p.esfera} m` },
    { status: "ok", label: "Malha de captação", detail: `${p.malha} m` },
    { status: "ok", label: "Descidas", detail: `${descidas} descidas (espaçamento ${p.descida} m, perímetro ${r2(perimetro)} m)` },
    { status: "ok", label: "Materiais mínimos (5419-3 Tab. 6/7)", detail: "Captação e descida Cu 35 mm² · aterramento Cu 50 mm² · anel enterrado a 0,5 m" },
    { status: "ok", label: "DPS (5419-4)", detail: "DPS classe I no QDC/entrada quando houver SPDA; classe II nos quadros" }
  ];
  return {
    adM2: Math.round(ad),
    nd,
    classe,
    esferaM: p.esfera,
    descidas,
    nivel: status === "fail" ? "warn" : status,
    precisa: status === "fail",
    checklist,
    avisos: ["Estimativa simplificada. A NBR 5419-2 exige análise de risco R1 ≤ 10⁻⁵ com todos os componentes."]
  };
}

/* ----------------------------------- FV ----------------------------------- */

/** Cabo solar EN 50618 ao ar livre, 60 °C (A) */
const IZ_CABO_SOLAR = { 1.5: 30, 2.5: 41, 4: 55, 6: 70, 10: 98, 16: 132 };
const FUSIVEIS_GPV = [8, 10, 12, 15, 16, 20, 25, 30, 32];

export function dimensionarFV(input: any = {}) {
  const ns = Math.max(1, Math.round(Number(input.modulosPorString) || 1));
  const np = Math.max(1, Math.round(Number(input.stringsParalelo) || 1));
  const voc = Number(input.voc) || 0;
  const vmp = Number(input.vmp) || 0;
  const isc = Number(input.isc) || 0;
  const imp = Number(input.imp) || 0;
  const pmod = Number(input.potenciaModuloW) || 0;
  const beta = Number(input.betaVocPct ?? -0.28);
  const betaVmp = Number(input.betaVmpPct ?? -0.35);
  const tmin = Number(input.tMin ?? 10);
  const tmax = Number(input.tMaxCelula ?? 70);
  const vmaxInv = Number(input.vmaxInversor) || 0;
  const mpptMin = Number(input.mpptMin) || 0;
  const mpptMax = Number(input.mpptMax) || 0;
  const imaxMppt = Number(input.imaxMppt) || 0;
  const iscMaxMppt = Number(input.iscMaxMppt) || 0;
  const irev = Number(input.fusivelMaxModulo) || 20;
  const secao = Number(input.secaoCC) || 4;
  const L = Number(input.comprimentoCCM) || 0;

  const vocMax = ns * voc * (1 + (beta * (tmin - 25)) / 100);
  const vmpMin = ns * vmp * (1 + (betaVmp * (tmax - 25)) / 100);
  const vmpFrio = ns * vmp * (1 + (betaVmp * (tmin - 25)) / 100);
  const iString = 1.25 * isc;
  const izCabo = (IZ_CABO_SOLAR[secao] || 0) * 0.8;
  const dv = vmp > 0 ? (100 * 2 * L * imp * 0.0225) / secao / (ns * vmp) : 0;
  const potKwp = (ns * np * pmod) / 1000;
  const checklist = [];
  checklist.push({
    status: st(!vmaxInv || vocMax <= vmaxInv),
    label: "Voc máx na temperatura mínima ≤ Vmáx do inversor",
    detail: `${r2(vocMax)} V a ${tmin} °C${vmaxInv ? ` (inversor ${vmaxInv} V)` : ""}`
  });
  if (mpptMin) {
    checklist.push({
      status: st(vmpMin >= mpptMin, true),
      label: "Vmp no calor ≥ mínimo do MPPT",
      detail: `${r2(vmpMin)} V a ${tmax} °C (MPPT a partir de ${mpptMin} V)`
    });
  }
  if (mpptMax) {
    checklist.push({
      status: st(vmpFrio <= mpptMax, true),
      label: "Vmp no frio ≤ máximo do MPPT",
      detail: `${r2(vmpFrio)} V (MPPT até ${mpptMax} V)`
    });
  }
  if (imaxMppt) {
    checklist.push({
      status: st(np * imp <= imaxMppt, true),
      label: "Corrente de operação ≤ Imáx do MPPT",
      detail: `${r2(np * imp)} A (MPPT ${imaxMppt} A) — acima disso há corte de potência`
    });
  }
  if (iscMaxMppt) {
    checklist.push({
      status: st(np * isc <= iscMaxMppt),
      label: "Isc total ≤ Isc máx do MPPT",
      detail: `${r2(np * isc)} A (MPPT ${iscMaxMppt} A)`
    });
  }
  checklist.push({
    status: st(izCabo >= iString),
    label: "Cabo de string ≥ 1,25 × Isc (16690)",
    detail: `${secao} mm² · Iz ${r2(izCabo)} A (×0,8) ≥ ${r2(iString)} A`
  });
  const precisaFusivel = (np - 1) * isc > irev;
  let fusivel = null;
  if (precisaFusivel) {
    fusivel = FUSIVEIS_GPV.find((f) => f >= 1.5 * isc && f <= 2.4 * isc && f <= irev) || null;
    checklist.push({
      status: st(!!fusivel),
      label: "Fusível de string gPV (1,5·Isc ≤ In ≤ 2,4·Isc e ≤ fusível máx do módulo)",
      detail: fusivel ? `${fusivel} A em cada polo (+ e −)` : `Sem fusível comercial entre ${r2(1.5 * isc)} e ${Math.min(r2(2.4 * isc), irev)} A`
    });
  } else {
    checklist.push({ status: "ok", label: "Fusível de string", detail: `Dispensável: (Np−1)·Isc ${r2((np - 1) * isc)} A ≤ ${irev} A` });
  }
  if (L) checklist.push({ status: st(dv <= 3, dv <= 5), label: "Queda de tensão CC ≤ 3%", detail: `${r2(dv)}%` });
  checklist.push({
    status: "ok",
    label: "DPS CC",
    detail: `Tipo 2 com Ucpv ≥ ${Math.ceil(vocMax / 50) * 50} V (≥ Voc máx), no inversor e na caixa de junção se > 10 m`
  });
  checklist.push({
    status: "ok",
    label: "Seccionamento e sinalização",
    detail: "Chave seccionadora CC sob carga, placas de advertência de dupla alimentação e registro na EDP (REN 1.000)"
  });
  return {
    potenciaKwp: r2(potKwp),
    vocMaxV: r2(vocMax),
    vmpMinV: r2(vmpMin),
    iStringA: r2(iString),
    fusivelA: fusivel,
    quedaPct: r2(dv),
    nivel: nivelDe(checklist),
    checklist,
    avisos: precisaFusivel && !fusivel ? ["Reduza strings em paralelo por MPPT ou escolha módulo com fusível máximo maior."] : []
  };
}

/* ----------------------------------- VE ----------------------------------- */

const DR_VE = [
  { id: "B", label: "DR tipo B 30 mA", ok: true },
  { id: "A+RDC", label: "DR tipo A 30 mA + RDC-DD 6 mA", ok: true },
  { id: "A+carregador", label: "DR tipo A 30 mA + carregador com detecção CC 6 mA", ok: true },
  { id: "F", label: "DR tipo F 30 mA (sem detecção CC)", ok: false },
  { id: "A", label: "DR tipo A 30 mA (sem detecção CC)", ok: false },
  { id: "AC", label: "DR tipo AC", ok: false }
];

export function dimensionarRecargaVE(input: any = {}) {
  const pW = (Number(input.potenciaKw) || 7.4) * 1000;
  const V = Number(input.tensaoV) || 220;
  const fases = Number(input.fases) === 3 ? 3 : 1;
  const ib = pW / ((fases === 3 ? Math.sqrt(3) : 1) * V);
  const metodoId = input.metodoId || "B1";
  const material = input.material || "cu";
  const isolacao = input.isolacao || "pvc";
  const { k } = fatorK(input.agrupamentoId || "1", input.tempId || "30", { isolacao, metodoId });
  const { tabela } = tabelaIz({ metodoId, material, isolacao, nCarregados: fases === 3 ? 3 : 2 });
  const L = Number(input.comprimentoM) || 0;
  const rho = material === "al" ? 0.036 : 0.0225;
  const fq = fases === 3 ? Math.sqrt(3) : 2;
  const disj = DISJUNTORES.find((d) => d + 1e-9 >= ib) || DISJUNTORES[DISJUNTORES.length - 1];
  let cabo = null;
  for (const c of tabela) {
    if (c.secao < 2.5) continue;
    const dv = (100 * fq * L * ib * rho) / c.secao / V;
    if (c.iz * k + 1e-9 >= disj && dv <= 4) {
      cabo = { ...c, dv };
      break;
    }
  }
  if (!cabo) {
    const c = tabela[tabela.length - 1];
    cabo = { ...c, dv: (100 * fq * L * ib * rho) / c.secao / V };
  }
  const dr = DR_VE.find((d) => d.id === input.tipoDr) || DR_VE[0];
  const esquema = String(input.esquema || "TN-S").toUpperCase();
  const checklist = [
    { status: "ok", label: "Corrente de projeto (carga contínua, FD = 1)", detail: `${r2(ib)} A` },
    { status: "ok", label: "Circuito exclusivo", detail: `Disjuntor ${disj} A curva C · ${cabo.secao} mm² + PE ${secaoPE(cabo.secao, material)} mm²` },
    { status: st(cabo.iz * k + 1e-9 >= disj), label: "Iz·k ≥ In", detail: `${r2(cabo.iz * k)} A ≥ ${disj} A` },
    { status: st(cabo.dv <= 4, cabo.dv <= 7), label: "Queda de tensão ≤ 4%", detail: `${r2(cabo.dv)}%` },
    { status: st(dr.ok), label: "Proteção diferencial com detecção CC (17019)", detail: dr.label },
    { status: st(esquema !== "TN-C"), label: "Esquema de aterramento", detail: esquema === "TN-C" ? "TN-C é proibido para recarga de VE" : esquema },
    {
      status: st(!input.externo || !!input.dps, true),
      label: "Ponto externo",
      detail: input.externo ? `IP44 mínimo, IK08, DPS ${input.dps ? "previsto" : "recomendado"}` : "Interno"
    }
  ];
  const avisos = [];
  if (!dr.ok) avisos.push("DR tipo A/F/AC sem detecção de 6 mA CC pode ficar cego a fugas CC do carregador — use tipo B ou RDC-DD.");
  if (pW > 7400 && fases === 1) avisos.push("Acima de 7,4 kW monofásico, confirme com a EDP a categoria do padrão (pode exigir bifásico/trifásico).");
  return { ibA: r2(ib), disjuntor: disj, secao: cabo.secao, quedaPct: r2(cabo.dv), nivel: nivelDe(checklist), checklist, avisos };
}

/* ------------------------------- Iluminação -------------------------------- */

const ILUMINANCIAS = [
  { id: "escritorio", label: "Escritório / digitação", lux: 500 },
  { id: "reuniao", label: "Sala de reunião", lux: 500 },
  { id: "aula", label: "Sala de aula", lux: 300 },
  { id: "recepcao", label: "Recepção", lux: 300 },
  { id: "loja", label: "Loja — área de vendas", lux: 300 },
  { id: "cozinha-ind", label: "Cozinha industrial / restaurante", lux: 500 },
  { id: "banheiro", label: "Banheiro / vestiário", lux: 200 },
  { id: "corredor", label: "Corredor / circulação", lux: 100 },
  { id: "escada", label: "Escadas", lux: 150 },
  { id: "deposito", label: "Depósito / almoxarifado", lux: 200 },
  { id: "garagem", label: "Garagem / estacionamento interno", lux: 75 },
  { id: "oficina", label: "Oficina / bancada", lux: 500 },
  { id: "res-sala", label: "Residencial — sala (referência usual)", lux: 150 },
  { id: "res-cozinha", label: "Residencial — cozinha (referência usual)", lux: 300 },
  { id: "res-quarto", label: "Residencial — quarto (referência usual)", lux: 150 }
];

/** Fator de utilização aproximado (teto 70% / parede 50% / piso 20%) × índice do recinto */
const CU_TABELA = [
  [0.6, 0.35], [0.8, 0.43], [1, 0.49], [1.25, 0.55], [1.5, 0.59], [2, 0.65], [2.5, 0.69], [3, 0.72], [4, 0.76], [5, 0.78]
];

function cuPorK(kr) {
  if (kr <= CU_TABELA[0][0]) return CU_TABELA[0][1];
  for (let i = 1; i < CU_TABELA.length; i++) {
    const [k1, c1] = CU_TABELA[i - 1];
    const [k2, c2] = CU_TABELA[i];
    if (kr <= k2) return c1 + ((c2 - c1) * (kr - k1)) / (k2 - k1);
  }
  return CU_TABELA[CU_TABELA.length - 1][1];
}

export function calcularIluminacao(input: any = {}) {
  const C = Number(input.comprimentoM) || 0;
  const Lg = Number(input.larguraM) || 0;
  const pe = Number(input.peDireitoM) || 2.7;
  const plano = Number(input.planoTrabalhoM ?? 0.75);
  const hm = Math.max(0.3, pe - plano);
  const area = C * Lg;
  const amb = ILUMINANCIAS.find((x) => x.id === input.ambiente);
  const E = Number(input.luxAlvo) || (amb ? amb.lux : 300);
  const fluxoLum = Number(input.fluxoLuminariaLm) || 1800;
  const wLum = Number(input.potenciaLuminariaW) || 18;
  const fm = Number(input.fm) || 0.8;
  const kr = area > 0 ? area / (hm * (C + Lg)) : 0;
  const cu = Number(input.cu) || cuPorK(kr);
  const fluxoTotal = area > 0 ? (E * area) / (cu * fm) : 0;
  const n = Math.max(area > 0 ? 1 : 0, Math.ceil(fluxoTotal / fluxoLum - 1e-9));
  const eReal = area > 0 ? (n * fluxoLum * cu * fm) / area : 0;
  const pot = n * wLum;
  const densidade = area > 0 ? pot / area : 0;
  const checklist = [
    { status: "ok", label: "Índice do recinto k", detail: `${r2(kr)} (hm ${r2(hm)} m)` },
    { status: "ok", label: "Fator de utilização / manutenção", detail: `CU ${r2(cu)} · FM ${fm}` },
    { status: "ok", label: "Fluxo necessário", detail: `${Math.round(fluxoTotal)} lm para ${E} lx` },
    { status: st(eReal >= E), label: `${n} luminárias de ${fluxoLum} lm`, detail: `Iluminância média ≈ ${Math.round(eReal)} lx` },
    { status: st(densidade <= 12, true), label: "Densidade de potência", detail: `${pot} W · ${r2(densidade)} W/m²` }
  ];
  return { indiceK: r2(kr), cu: r2(cu), n, luxReal: Math.round(eReal), potenciaW: pot, nivel: nivelDe(checklist), checklist, avisos: [] };
}

/* ----------------------------------- MT ------------------------------------ */

const TRAFOS_KVA = [15, 30, 45, 75, 112.5, 150, 225, 300, 500, 750, 1000, 1500, 2000];
const ELOS = ["1H", "2H", "3H", "5H", "6K", "8K", "10K", "12K", "15K", "20K", "25K", "30K", "40K", "50K", "65K", "80K", "100K"];

export function dimensionarMT(input: any = {}) {
  const demKva = Number(input.demandaKva) || (Number(input.demandaKw) || 0) / (Number(input.fp) || 0.92);
  const vp = (Number(input.tensaoPrimariaKv) || 11.4) * 1000;
  const vs = Number(input.tensaoSecundariaV) || 220;
  const zPct = Number(input.zPct) || (demKva > 300 ? 5 : 3.5);
  const reserva = 1 + (Number(input.reservaPct ?? 20) || 0) / 100;
  const kva = TRAFOS_KVA.find((t) => t + 1e-9 >= demKva * reserva) || TRAFOS_KVA[TRAFOS_KVA.length - 1];
  const ip = (kva * 1000) / (Math.sqrt(3) * vp);
  const is = (kva * 1000) / (Math.sqrt(3) * vs);
  const icc = is / (zPct / 100);
  const eloNum = ip * 1.5;
  const elo = ELOS.find((e) => parseInt(e, 10) + 1e-9 >= eloNum) || ELOS[ELOS.length - 1];
  const disjMt = kva > 300;
  const checklist = [
    { status: "ok", label: "Transformador", detail: `${kva} kVA (demanda ${r2(demKva)} kVA + ${Math.round((reserva - 1) * 100)}% reserva) · Z ${zPct}%` },
    { status: "ok", label: "Corrente primária / secundária", detail: `${r2(ip)} A em ${vp / 1000} kV · ${Math.round(is)} A em ${vs} V` },
    { status: "ok", label: "Icc no secundário (barramento infinito)", detail: `${r2(icc / 1000)} kA — disjuntor geral BT com Icn acima disso` },
    {
      status: disjMt ? "warn" : "ok",
      label: "Proteção geral de MT (NBR 14039 / EDP)",
      detail: disjMt ? "Acima de 300 kVA: disjuntor de MT com relé secundário (50/51, 50N/51N)" : `Chave fusível com elo ≈ ${elo} (confirmar coordenação com a EDP)`
    },
    { status: "ok", label: "Posto de transformação", detail: kva <= 300 ? "Poste ou abrigado (confirmar limite com a EDP)" : "Subestação abrigada / cabine" },
    { status: "ok", label: "Aterramento e segurança", detail: "Malha com tensões de passo e toque verificadas, para-raios de MT, intertravamentos e sinalização" },
    { status: "ok", label: "Documentação", detail: "Projeto aprovado pela EDP, ART, NR-10 (prontuário) e manutenção periódica" }
  ];
  return {
    trafoKva: kva,
    iPrimariaA: r2(ip),
    iSecundariaA: Math.round(is),
    iccSecundarioKA: r2(icc / 1000),
    elo: disjMt ? null : elo,
    disjuntorMT: disjMt,
    nivel: nivelDe(checklist),
    checklist,
    avisos: ["Pré-dimensionamento. Subestação de MT exige projeto específico conforme NBR 14039 e normas da EDP ES."]
  };
}

export { CLASSES_SPDA, CD_LOCALIZACAO, USOS_SPDA, DR_VE, ILUMINANCIAS, TRAFOS_KVA };
