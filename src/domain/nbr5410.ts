/** Dimensionamento NBR 5410 — domínio puro (assistente de obra). */
import { getPrecoByModo } from "../data/catalog";

  const DISJUNTORES = [
    6, 10, 16, 20, 25, 32, 40, 50, 63, 70, 80, 100, 125, 160, 200, 225, 250, 320, 400, 500, 630
  ];

  const SECOES_CU = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300];
  /** NBR 5410 6.2.3.8: alumínio só a partir de 16 mm² */
  const SECOES_AL = [16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300];

  const MATERIAIS = [
    { id: "cu", label: "Cobre", rho: 0.0225 },
    { id: "al", label: "Alumínio (≥ 16 mm²)", rho: 0.036 }
  ];

  const ISOLACOES = [
    { id: "pvc", label: "PVC 70 °C", tempMax: 70 },
    { id: "xlpe", label: "EPR/XLPE 90 °C", tempMax: 90 }
  ];

  /**
   * Capacidade de condução Iz (A) — NBR 5410 Tabelas 36/37 (A1…D) e 38/39 (E).
   * Ar 30 °C · solo 20 °C (D) · 2,5 K·m/W. Alinhado às colunas de SECOES_CU / SECOES_AL.
   * IZ_TABELA[material][isolacao][condutoresCarregados][metodo]
   */
  const IZ_TABELA = {
    cu: {
      pvc: {
        2: {
          A1: [14.5, 19.5, 26, 34, 46, 61, 80, 99, 119, 151, 182, 210, 240, 273, 321, 367],
          A2: [14, 18.5, 25, 32, 43, 57, 75, 92, 110, 139, 167, 192, 219, 248, 291, 334],
          B1: [17.5, 24, 32, 41, 57, 76, 101, 125, 151, 192, 232, 269, 300, 341, 400, 458],
          B2: [16.5, 23, 30, 38, 52, 69, 90, 111, 133, 168, 201, 232, 258, 294, 344, 394],
          C: [19.5, 27, 36, 46, 63, 85, 112, 138, 168, 213, 258, 299, 344, 392, 461, 530],
          D: [22, 29, 38, 47, 63, 81, 104, 125, 148, 183, 216, 246, 278, 312, 361, 408],
          E: [22, 30, 40, 51, 70, 94, 119, 148, 180, 232, 282, 328, 379, 434, 514, 593]
        },
        3: {
          A1: [13.5, 18, 24, 31, 42, 56, 73, 89, 108, 136, 164, 188, 216, 245, 286, 328],
          A2: [13, 17.5, 23, 29, 39, 52, 68, 83, 99, 125, 150, 172, 196, 223, 261, 298],
          B1: [15.5, 21, 28, 36, 50, 68, 89, 110, 134, 171, 207, 239, 262, 296, 346, 394],
          B2: [15, 20, 27, 34, 46, 62, 80, 99, 118, 149, 179, 206, 225, 255, 297, 339],
          C: [17.5, 24, 32, 41, 57, 76, 96, 119, 144, 184, 223, 259, 299, 341, 403, 464],
          D: [18, 24, 31, 39, 52, 67, 86, 103, 122, 151, 179, 203, 230, 258, 297, 336],
          E: [18.5, 25, 34, 43, 60, 80, 101, 126, 153, 196, 238, 276, 319, 364, 430, 497]
        }
      },
      xlpe: {
        2: {
          A1: [19, 26, 35, 45, 61, 81, 106, 131, 158, 200, 241, 278, 318, 362, 424, 486],
          A2: [18.5, 25, 33, 42, 57, 76, 99, 121, 145, 183, 220, 253, 290, 329, 386, 442],
          B1: [23, 31, 42, 54, 75, 100, 133, 164, 198, 253, 306, 354, 393, 449, 528, 603],
          B2: [22, 30, 40, 51, 69, 91, 119, 146, 175, 221, 265, 305, 334, 384, 459, 532],
          C: [24, 33, 45, 58, 80, 107, 138, 171, 209, 269, 328, 382, 441, 506, 599, 693],
          D: [26, 34, 44, 56, 73, 95, 121, 146, 173, 213, 252, 287, 324, 363, 419, 474],
          E: [26, 36, 49, 63, 86, 115, 149, 185, 225, 289, 352, 410, 473, 542, 641, 741]
        },
        3: {
          A1: [17, 23, 31, 40, 54, 73, 95, 117, 141, 179, 216, 249, 285, 324, 380, 435],
          A2: [16.5, 22, 30, 38, 51, 68, 89, 109, 130, 164, 197, 227, 259, 295, 346, 396],
          B1: [20, 28, 37, 48, 66, 88, 117, 144, 175, 222, 269, 312, 342, 384, 450, 514],
          B2: [19.5, 26, 35, 44, 60, 80, 105, 128, 154, 194, 233, 268, 300, 340, 398, 455],
          C: [22, 30, 40, 52, 71, 96, 119, 147, 179, 229, 278, 322, 371, 424, 500, 576],
          D: [22, 29, 37, 46, 61, 79, 101, 122, 144, 178, 211, 240, 271, 304, 351, 396],
          E: [23, 32, 42, 54, 75, 100, 127, 158, 192, 246, 298, 346, 399, 456, 538, 621]
        }
      }
    },
    al: {
      pvc: {
        2: {
          A1: [48, 63, 77, 93, 118, 142, 164, 189, 215, 252, 289],
          A2: [44, 58, 71, 86, 108, 130, 150, 172, 195, 229, 263],
          B1: [60, 79, 97, 118, 150, 181, 210, 234, 266, 312, 358],
          B2: [54, 71, 86, 104, 131, 157, 181, 201, 230, 269, 308],
          C: [66, 83, 103, 125, 160, 195, 226, 261, 298, 352, 406],
          D: [62, 80, 96, 113, 140, 166, 189, 213, 240, 277, 313]
        },
        3: {
          A1: [44, 58, 71, 86, 108, 130, 150, 172, 195, 229, 263],
          A2: [41, 53, 65, 78, 98, 118, 135, 155, 176, 207, 237],
          B1: [53, 70, 86, 104, 133, 161, 186, 204, 230, 269, 306],
          B2: [48, 62, 77, 92, 116, 139, 160, 176, 199, 232, 265],
          C: [59, 73, 90, 110, 140, 170, 197, 227, 259, 305, 351],
          D: [52, 66, 80, 94, 117, 138, 157, 178, 200, 230, 260]
        }
      },
      xlpe: {
        2: {
          A1: [64, 84, 103, 125, 158, 191, 220, 253, 288, 338, 387],
          A2: [60, 78, 96, 115, 145, 175, 201, 230, 262, 307, 352],
          B1: [79, 105, 130, 157, 200, 242, 281, 307, 351, 412, 471],
          B2: [72, 94, 115, 138, 175, 210, 242, 261, 300, 358, 415],
          C: [84, 101, 126, 154, 198, 241, 280, 324, 371, 439, 508],
          D: [73, 93, 112, 132, 163, 193, 220, 249, 279, 322, 364]
        },
        3: {
          A1: [58, 76, 94, 113, 142, 171, 197, 226, 256, 300, 344],
          A2: [55, 71, 87, 104, 131, 157, 180, 206, 233, 273, 313],
          B1: [71, 93, 116, 140, 179, 217, 251, 267, 300, 351, 402],
          B2: [64, 84, 103, 124, 156, 188, 216, 240, 272, 318, 364],
          C: [73, 89, 111, 135, 173, 210, 244, 282, 322, 380, 439],
          D: [61, 78, 94, 112, 138, 164, 186, 210, 236, 272, 308]
        }
      }
    }
  };

  function normMaterial(m) {
    return String(m || "").toLowerCase() === "al" ? "al" : "cu";
  }

  function normIsolacao(i) {
    const s = String(i || "").toLowerCase();
    return s === "xlpe" || s === "epr" ? "xlpe" : "pvc";
  }

  function normCarregados(n) {
    return Number(n) === 3 ? 3 : 2;
  }

  /**
   * Tabela Iz para a combinação pedida. Alumínio não tem coluna E embutida:
   * usa C (mais conservador) e sinaliza fallback.
   */
  function tabelaIz({ metodoId = "B1", material = "cu", isolacao = "pvc", nCarregados = 2 } = {}) {
    const mat = normMaterial(material);
    const iso = normIsolacao(isolacao);
    const nc = normCarregados(nCarregados);
    let metodo = String(metodoId || "B1").toUpperCase();
    const cols = IZ_TABELA[mat][iso][nc];
    let fallback = null;
    if (!cols[metodo]) {
      fallback = `Sem tabela ${metodo} para ${mat === "al" ? "alumínio" : "cobre"} — usado método C (conservador).`;
      metodo = cols.C ? "C" : "B1";
    }
    const secoes = mat === "al" ? SECOES_AL : SECOES_CU;
    const tabela = cols[metodo].map((iz, i) => ({ secao: secoes[i], iz }));
    return { tabela, metodo, material: mat, isolacao: iso, nCarregados: nc, fallback };
  }

  /** Compat: Cu PVC, 2 condutores carregados, por método */
  const CABOS_BY_METODO = Object.fromEntries(
    Object.keys(IZ_TABELA.cu.pvc[2]).map((m) => [m, tabelaIz({ metodoId: m }).tabela])
  );

  /** Compat: tabela B1 legada */
  const CABOS = CABOS_BY_METODO.B1;

  const METODOS_INSTALACAO = [
    { id: "A1", label: "A1 — fios em eletroduto, parede isolante", hint: "Mais restritivo (Iz menor)" },
    { id: "A2", label: "A2 — cabo PP em eletroduto, parede isolante", hint: "Multipolar embutido em isolante" },
    { id: "B1", label: "B1 — fios em eletroduto embutido (padrão)", hint: "Obra residencial típica" },
    { id: "B2", label: "B2 — cabo PP em eletroduto / canaleta", hint: "Cabo multipolar em duto" },
    { id: "C", label: "C — cabo fixado na parede/teto", hint: "Sem eletroduto" },
    { id: "D", label: "D — enterrado (duto no solo)", hint: "Temperatura = solo (ref. 20 °C)" },
    { id: "E", label: "E — cabo PP em bandeja / ar livre", hint: "Bandeja perfurada, leito, suporte" }
  ];

  /** Bitola máxima em bornes de tomada TUE (acima disso não entra no terminal). */
  const SECAO_MAX_TOMADA_TUE = 4;

  /** Diâmetro externo aproximado do cabo (mm) — PVC flexível comum */
  const CABO_OD_MM = {
    1.5: 3.0,
    2.5: 3.6,
    4: 4.3,
    6: 5.0,
    10: 6.3,
    16: 7.5,
    25: 9.5,
    35: 11.0,
    50: 13.0,
    70: 15.5,
    95: 17.5,
    120: 19.5,
    150: 21.5,
    185: 24.0,
    240: 27.5,
    300: 30.5
  };

  /** NBR 5410 Tabela 30 — fator k do condutor para I²t (curto ≤ 5 s) */
  const K_CURTO = {
    cu: { pvc: 115, xlpe: 143 },
    al: { pvc: 76, xlpe: 94 }
  };

  /** NBR 5410 Tabela 25 (situação 1) — tempo máx. de seccionamento no TN */
  const TEMPO_SECCIONAMENTO_TN = [
    { u0Max: 127, t: 0.8 },
    { u0Max: 277, t: 0.4 },
    { u0Max: 400, t: 0.2 },
    { u0Max: Infinity, t: 0.1 }
  ];

  const ESQUEMAS_ATERRAMENTO = [
    { id: "TN", label: "TN-S / TN-C-S (PE ligado ao neutro na entrada)" },
    { id: "TT", label: "TT (haste própria, exige DR)" },
    { id: "IT", label: "IT (isolado / impedância — exige DSI)" }
  ];

  /** Múltiplo de In para disparo magnético garantido (NBR NM 60898) */
  const MULT_MAGNETICO = { B: 5, C: 10, D: 20 };

  /**
   * I²t máx. deixado passar por minidisjuntor classe 3 (EN 60898-1, Anexo ZA).
   * Colunas: Icc 3 / 4,5 / 6 / 10 kA.
   */
  const I2T_CLASSE3 = {
    icc: [3, 4.5, 6, 10],
    B16: [15000, 25000, 35000, 70000],
    B32: [18000, 32000, 45000, 90000],
    C16: [18000, 30000, 42000, 84000],
    C32: [21000, 37000, 52000, 105000]
  };

  /** Área útil interna aproximada do eletroduto (mm²) */
  const ELETRODUTO_AREA = [
    { id: '1/2"', label: '1/2"', areaMm2: 120 },
    { id: '3/4"', label: '3/4"', areaMm2: 210 },
    { id: '1"', label: '1"', areaMm2: 350 },
    { id: '1.1/4"', label: '1.1/4"', areaMm2: 580 },
    { id: '1.1/2"', label: '1.1/2"', areaMm2: 800 },
    { id: '2"', label: '2"', areaMm2: 1300 },
    { id: '2.1/2"', label: '2.1/2"', areaMm2: 2300 },
    { id: '3"', label: '3"', areaMm2: 3600 },
    { id: '4"', label: '4"', areaMm2: 6500 }
  ];

  const TIPOS = [
    {
      id: "iluminacao",
      label: "Iluminação",
      secaoMin: 1.5,
      polos: 1,
      curva: "B",
      fp: 1,
      drRecomendado: false,
      fatorPartida: 1,
      descricao: "Circuito de iluminação (mín. 1,5 mm² — NBR 5410)"
    },
    {
      id: "tue",
      label: "Tomada de uso específico (TUE)",
      secaoMin: 2.5,
      polos: 2,
      curva: "C",
      fp: 1,
      drRecomendado: true,
      fatorPartida: 1,
      descricao: "Carga dedicada em tomada — bitola máx. 4 mm² (borne); acima disso dividir circuito"
    },
    {
      id: "tug",
      label: "Tomadas de uso geral (TUG)",
      secaoMin: 2.5,
      polos: 1,
      curva: "C",
      fp: 1,
      drRecomendado: true,
      fatorPartida: 1,
      descricao: "Tomadas gerais — mín. 2,5 mm² · DJ mín. 20 A"
    },
    {
      id: "chuveiro",
      label: "Chuveiro / aquecedor",
      secaoMin: 4,
      polos: 2,
      curva: "C",
      fp: 1,
      drRecomendado: true,
      fatorPartida: 1,
      potenciaPadrao: 5500,
      tensaoPadrao: 220,
      descricao: "Circuito exclusivo; DR fortemente recomendado"
    },
    {
      id: "ar",
      label: "Ar-condicionado / split",
      secaoMin: 2.5,
      polos: 2,
      curva: "C",
      fp: 0.85,
      drRecomendado: false,
      fatorPartida: 5,
      potenciaPadrao: 3500,
      tensaoPadrao: 220,
      descricao: "Corrente de partida estimada (~5×Ib) — curva C/D"
    },
    {
      id: "motor",
      label: "Motor / bomba",
      secaoMin: 2.5,
      polos: 2,
      curva: "D",
      fp: 0.8,
      drRecomendado: false,
      fatorPartida: 7,
      potenciaPadrao: 1500,
      tensaoPadrao: 220,
      descricao: "Partida direta estimada (~7×Ib) — curva D sugerida"
    },
    {
      id: "livre",
      label: "Carga livre / customizada",
      secaoMin: 1.5,
      polos: 1,
      curva: "C",
      fp: 1,
      drRecomendado: false,
      fatorPartida: 1,
      descricao: "Informe potência e tensão manualmente"
    }
  ];

  /**
   * Fator de agrupamento (redução de Iz) — circuitos no mesmo eletroduto.
   * Ids legados "2-3"/"4-5"/… mantidos por compatibilidade.
   */
  const FATOR_AGRUPAMENTO = [
    { id: "1", label: "1 circuito no eletroduto", k: 1 },
    { id: "2", label: "2 circuitos", k: 0.8 },
    { id: "3", label: "3 circuitos", k: 0.7 },
    { id: "4", label: "4 circuitos", k: 0.65 },
    { id: "5", label: "5 circuitos", k: 0.6 },
    { id: "6", label: "6 circuitos", k: 0.57 },
    { id: "7+", label: "7 ou mais circuitos", k: 0.54 },
    { id: "2-3", label: "2 a 3 circuitos", k: 0.7 },
    { id: "4-5", label: "4 a 5 circuitos", k: 0.65 },
    { id: "6-7", label: "6 a 7 circuitos", k: 0.57 },
    { id: "8+", label: "8 ou mais circuitos", k: 0.54 }
  ];

  /**
   * NBR 5410 Tabela 40 — fator de temperatura.
   * k: PVC ar · kXlpe: XLPE ar · kSolo/kSoloXlpe: método D (solo, ref. 20 °C).
   */
  const FATOR_TEMP = [
    { id: "20", label: "20 °C", k: 1.12, kXlpe: 1.08, kSolo: 1, kSoloXlpe: 1 },
    { id: "25", label: "25 °C", k: 1.06, kXlpe: 1.04, kSolo: 0.95, kSoloXlpe: 0.96 },
    { id: "30", label: "30 °C (referência)", k: 1, kXlpe: 1, kSolo: 0.89, kSoloXlpe: 0.93 },
    { id: "35", label: "35 °C", k: 0.94, kXlpe: 0.96, kSolo: 0.84, kSoloXlpe: 0.89 },
    { id: "40", label: "40 °C", k: 0.87, kXlpe: 0.91, kSolo: 0.77, kSoloXlpe: 0.85 },
    { id: "45", label: "45 °C", k: 0.79, kXlpe: 0.87, kSolo: 0.71, kSoloXlpe: 0.8 },
    { id: "50", label: "50 °C", k: 0.71, kXlpe: 0.82, kSolo: 0.63, kSoloXlpe: 0.76 },
    { id: "55", label: "55 °C", k: 0.61, kXlpe: 0.76, kSolo: 0.55, kSoloXlpe: 0.71 }
  ];

  /**
   * NBR 5410 Tabelas 42–45 — fator de agrupamento por arranjo.
   * nCircuitos: 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 16, 20 (camadas únicas param em 9).
   */
  const ARRANJOS_AGRUPAMENTO = [
    { id: "feixe", label: "Feixe / eletroduto / embutido (A–F)", n: [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 16, 20], k: [1, 0.8, 0.7, 0.65, 0.6, 0.57, 0.54, 0.52, 0.5, 0.45, 0.41, 0.38] },
    { id: "parede", label: "Camada única em parede / piso / bandeja não perfurada (C)", n: [1, 2, 3, 4, 5, 6, 7, 8, 9], k: [1, 0.85, 0.79, 0.75, 0.73, 0.72, 0.72, 0.71, 0.7] },
    { id: "teto", label: "Camada única no teto (C)", n: [1, 2, 3, 4, 5, 6, 7, 8, 9], k: [0.95, 0.81, 0.72, 0.68, 0.66, 0.64, 0.63, 0.62, 0.61] },
    { id: "bandeja", label: "Camada única em bandeja perfurada (E/F)", n: [1, 2, 3, 4, 5, 6, 7, 8, 9], k: [1, 0.88, 0.82, 0.77, 0.75, 0.73, 0.73, 0.72, 0.72] },
    { id: "leito", label: "Camada única em leito / suporte (E/F)", n: [1, 2, 3, 4, 5, 6, 7, 8, 9], k: [1, 0.87, 0.82, 0.8, 0.8, 0.79, 0.79, 0.78, 0.78] }
  ];

  /** Tabela 44 — cabos diretamente enterrados (espaçamento entre cabos). */
  const AGRUP_ENTERRADO_DIRETO = {
    espacamentos: ["nulo", "1d", "0.125", "0.25", "0.5"],
    k: { 2: [0.75, 0.8, 0.85, 0.9, 0.9], 3: [0.65, 0.7, 0.75, 0.8, 0.85], 4: [0.6, 0.6, 0.7, 0.75, 0.8], 5: [0.55, 0.55, 0.65, 0.7, 0.8], 6: [0.5, 0.55, 0.6, 0.7, 0.8] }
  };

  /** Tabela 45 — cabos em eletrodutos enterrados (um cabo por duto). */
  const AGRUP_ENTERRADO_DUTO = {
    espacamentos: ["nulo", "0.25", "0.5", "1.0"],
    k: { 2: [0.85, 0.9, 0.95, 0.95], 3: [0.75, 0.85, 0.9, 0.95], 4: [0.7, 0.8, 0.85, 0.9], 5: [0.65, 0.8, 0.85, 0.9], 6: [0.6, 0.8, 0.8, 0.9] }
  };

  /** Tabela 41 — resistividade térmica do solo (K·m/W), referência 2,5. */
  const FATOR_RESISTIVIDADE_SOLO = [
    { rho: 1, k: 1.18 },
    { rho: 1.5, k: 1.1 },
    { rho: 2, k: 1.05 },
    { rho: 2.5, k: 1 },
    { rho: 3, k: 0.96 }
  ];

  function fatorAgrupamentoDetalhado({ arranjo = "feixe", nCircuitos = 1, espacamento = "nulo" }: any = {}) {
    const n = Math.max(1, Math.round(Number(nCircuitos) || 1));
    if (arranjo === "enterrado-direto" || arranjo === "enterrado-duto") {
      if (n <= 1) return 1;
      const tab = arranjo === "enterrado-direto" ? AGRUP_ENTERRADO_DIRETO : AGRUP_ENTERRADO_DUTO;
      const idx = Math.max(0, tab.espacamentos.indexOf(String(espacamento)));
      return tab.k[Math.min(6, n)][idx];
    }
    const arr = ARRANJOS_AGRUPAMENTO.find((a) => a.id === arranjo) || ARRANJOS_AGRUPAMENTO[0];
    let k = arr.k[arr.k.length - 1];
    for (let i = 0; i < arr.n.length; i++) {
      if (n <= arr.n[i]) {
        k = arr.k[i];
        break;
      }
    }
    return k;
  }

  function fatorResistividadeSolo(rho) {
    const r = Number(rho);
    if (!(r > 0)) return 1;
    const row = FATOR_RESISTIVIDADE_SOLO.find((x) => r <= x.rho + 1e-9);
    return row ? row.k : FATOR_RESISTIVIDADE_SOLO[FATOR_RESISTIVIDADE_SOLO.length - 1].k;
  }

  function cabosDoMetodo(metodoId, opts: any = {}) {
    return tabelaIz({ ...opts, metodoId }).tabela;
  }

  function metodos() {
    return METODOS_INSTALACAO.slice();
  }

  function metodoById(id) {
    return METODOS_INSTALACAO.find((m) => m.id === id) || METODOS_INSTALACAO[1];
  }

  function agrupamentoIdFromN(n) {
    const q = Math.max(1, Math.round(Number(n) || 1));
    if (q <= 1) return "1";
    if (q === 2) return "2";
    if (q === 3) return "3";
    if (q === 4) return "4";
    if (q === 5) return "5";
    if (q === 6) return "6";
    return "7+";
  }

  function tipos() {
    return TIPOS.slice();
  }

  function tipoById(id) {
    return TIPOS.find((t) => t.id === id) || TIPOS[TIPOS.length - 1];
  }

  function correnteProjeto({ potenciaW, tensaoV, fases, fp }) {
    const P = Number(potenciaW) || 0;
    const V = Number(tensaoV) || 220;
    const cos = Math.max(0.5, Math.min(1, Number(fp) || 1));
    if (!V || !P) return 0;
    if (Number(fases) === 3) return P / (Math.sqrt(3) * V * cos);
    return P / (V * cos);
  }

  function fatorK(agrupamentoId, tempId, opts: any = {}) {
    const ka = FATOR_AGRUPAMENTO.find((x) => x.id === agrupamentoId)?.k ?? 1;
    const row = FATOR_TEMP.find((x) => x.id === String(tempId));
    const xlpe = normIsolacao(opts.isolacao) === "xlpe";
    const solo = String(opts.metodoId || "").toUpperCase() === "D";
    const kt = row
      ? solo
        ? xlpe ? row.kSoloXlpe : row.kSolo
        : xlpe ? row.kXlpe : row.k
      : 1;
    return { ka, kt, k: ka * kt };
  }

  function izCabo(secao, k, metodoId = "B1", opts: any = {}) {
    const cabo = cabosDoMetodo(metodoId, opts).find((c) => c.secao === secao);
    if (!cabo) return 0;
    return cabo.iz * (Number(k) || 1);
  }

  function escolherCabo(ib, secaoMin, k, secaoMax = null, metodoId = "B1", opts: any = {}) {
    const tabela = cabosDoMetodo(metodoId, opts);
    for (const cabo of tabela) {
      if (cabo.secao + 1e-9 < secaoMin) continue;
      if (secaoMax != null && cabo.secao - 1e-9 > secaoMax) continue;
      const izCorrigida = cabo.iz * k;
      if (izCorrigida + 1e-9 >= ib) return { ...cabo, izCorrigida, metodoId };
    }
    if (secaoMax != null) {
      const capped = [...tabela].reverse().find((c) => c.secao <= secaoMax + 1e-9) || tabela[0];
      return {
        ...capped,
        izCorrigida: capped.iz * k,
        metodoId,
        alerta: `Ib acima da capacidade de ${capped.secao} mm² (${metodoId}) com os fatores aplicados.`
      };
    }
    const last = tabela[tabela.length - 1];
    return {
      ...last,
      izCorrigida: last.iz * k,
      metodoId,
      alerta: "Corrente acima da tabela embutida — consulte projeto."
    };
  }

  function escolherDisjuntor(ib, izCorrigida) {
    for (const In of DISJUNTORES) {
      if (In >= ib - 1e-9 && In <= izCorrigida + 1e-9) return In;
    }
    return null;
  }

  function secaoComercialAcima(s, material = "cu") {
    const lista = normMaterial(material) === "al" ? SECOES_AL : SECOES_CU;
    return lista.find((x) => x + 1e-9 >= s) || lista[lista.length - 1];
  }

  /** NBR 5410 Tabela 58 — seção mínima do condutor de proteção (mesmo material da fase). */
  function secaoPE(secaoFase, material = "cu") {
    const S = Number(secaoFase) || 0;
    if (S <= 16) return S;
    if (S <= 35) return 16;
    return secaoComercialAcima(S / 2, material);
  }

  function kCurto(material, isolacao) {
    return K_CURTO[normMaterial(material)][normIsolacao(isolacao)];
  }

  function interpolarI2t(xs, ys, x) {
    if (x <= xs[0]) return ys[0] * Math.pow(x / xs[0], 2);
    const n = xs.length - 1;
    if (x >= xs[n]) return ys[n] * Math.pow(x / xs[n], 2);
    for (let i = 0; i < n; i++) {
      if (x <= xs[i + 1]) {
        const f = (x - xs[i]) / (xs[i + 1] - xs[i]);
        return ys[i] + f * (ys[i + 1] - ys[i]);
      }
    }
    return ys[n];
  }

  /** Energia I²t (A²s) que o disjuntor deixa passar no curto. */
  function energiaPassanteDisjuntor({ In, curva = "C", iccKA = 6 }) {
    const icc = Math.max(0.1, Number(iccKA) || 6);
    const I = Number(In) || 0;
    if (I > 63) {
      return {
        i2t: Math.pow(icc * 1000, 2) * 0.02,
        fonte: "caixa moldada sem limitação (≈ 1 ciclo)",
        estimado: true,
        limitador: false
      };
    }
    const c = String(curva || "C").toUpperCase();
    const ys =
      c === "B"
        ? I <= 16 ? I2T_CLASSE3.B16 : I2T_CLASSE3.B32
        : I <= 16 ? I2T_CLASSE3.C16 : I2T_CLASSE3.C32;
    let fator = 1;
    if (I > 32) fator *= 1.6;
    if (c === "D") fator *= 1.15;
    const estimado = fator !== 1;
    return {
      i2t: Math.round(interpolarI2t(I2T_CLASSE3.icc, ys, icc) * fator),
      fonte: estimado ? "estimado a partir da classe 3" : "limite classe 3 (EN 60898-1)",
      estimado,
      limitador: true
    };
  }

  /**
   * Suportabilidade térmica ao curto (NBR 5410 5.3.5.5.2): k²·S² ≥ I²t.
   */
  function verificarI2t({ secao, material = "cu", isolacao = "pvc", In, curva = "C", iccKA = 6 }) {
    const S = Number(secao) || 0;
    const k = kCurto(material, isolacao);
    const i2tCabo = Math.pow(k * S, 2);
    const dj = energiaPassanteDisjuntor({ In, curva, iccKA });
    const ok = i2tCabo + 1e-6 >= dj.i2t;
    const secaoMinCalc = Math.sqrt(dj.i2t) / k;
    const secaoMin = secaoComercialAcima(secaoMinCalc, material);
    const status = ok ? "ok" : dj.limitador ? "warn" : "fail";
    const fmt = (n) => Math.round(n).toLocaleString("pt-BR");
    return {
      k,
      iccKA: Number(iccKA) || 6,
      i2tCabo: Math.round(i2tCabo),
      i2tDisjuntor: dj.i2t,
      fonte: dj.fonte,
      ok,
      status,
      secaoMinCalc: Math.round(secaoMinCalc * 100) / 100,
      secaoMin,
      detail: `k²S² ${fmt(i2tCabo)} A²s ${ok ? "≥" : "<"} I²t DJ ${fmt(dj.i2t)} A²s (${Number(iccKA) || 6} kA, ${dj.fonte})`,
      aviso: ok
        ? null
        : `I²t: ${S} mm² (k=${k}) não suporta o curto de ${Number(iccKA) || 6} kA com DJ ${In} A ${curva} — seção mín. ≈ ${secaoMin} mm² ou confirme a energia I²t no catálogo do disjuntor.`
    };
  }

  /** Tensão fase-terra U0 a partir da tensão do circuito (F-F em 2P/3P). */
  function u0Circuito(tensaoV, polos) {
    const V = Number(tensaoV) || 220;
    const bruto = Number(polos) >= 2 ? V / Math.sqrt(3) : V;
    const padroes = [115, 127, 220, 230, 254, 277, 400];
    return padroes.reduce((best, p) => (Math.abs(p - bruto) < Math.abs(best - bruto) ? p : best), padroes[0]);
  }

  function tempoSeccionamentoTN(u0) {
    return TEMPO_SECCIONAMENTO_TN.find((r) => Number(u0) <= r.u0Max + 1e-9).t;
  }

  /**
   * Proteção contra choques por seccionamento automático (NBR 5410 5.1.2.2.4).
   * TN: Zs·Ia ≤ U0 pelo método convencional → Lmax = 0,8·U0·Sf / (ρ·(1+m)·Ia), m = Sf/Spe.
   * TT: DR obrigatório com RA·IΔn ≤ 50 V. IT: exige DSI; 2ª falta ≈ TN com Lmax/2.
   */
  function verificarSeccionamento(input: any = {}) {
    const esquema = ["TN", "TT", "IT"].includes(String(input.esquema || "").toUpperCase())
      ? String(input.esquema).toUpperCase()
      : "TN";
    const material = normMaterial(input.material);
    const rho = MATERIAIS.find((m) => m.id === material).rho;
    const Sf = Number(input.secaoFase) || 0;
    const Spe = Number(input.secaoPe) || secaoPE(Sf, material);
    const L = Math.max(0, Number(input.comprimentoM) || 0);
    const In = Number(input.In) || 0;
    const curva = String(input.curva || "C").toUpperCase();
    const dr = !!input.dr;
    const idn = Number(input.idnA) > 0 ? Number(input.idnA) : 0.03;
    const temPe = input.temPe !== false;
    const u0 = Number(input.u0) || u0Circuito(input.tensaoV, input.polos);
    const tempoMaxS = tempoSeccionamentoTN(u0);
    const mult = In > 63 ? 10 : MULT_MAGNETICO[curva] || 10;
    const ia = mult * In;
    const m = Spe > 0 ? Sf / Spe : 1;
    const lmaxTN = ia > 0 && Sf > 0 ? (0.8 * u0 * Sf) / (rho * (1 + m) * ia) : 0;
    const iccMinA = L > 0 && Sf > 0 ? (0.8 * u0) / ((rho * (1 + m) * L) / Sf) : null;
    const r1 = (n) => Math.round(n * 10) / 10;

    const base = {
      esquema,
      u0,
      tempoMaxS,
      ia,
      multMagnetico: mult,
      secaoPe: Spe,
      lmaxM: null,
      iccMinA: iccMinA != null ? Math.round(iccMinA) : null,
      porDr: false,
      temPe
    };

    if (!temPe) {
      return {
        ...base,
        ok: false,
        status: "warn",
        detail: "Circuito sem PE — massas sem proteção por seccionamento",
        aviso: "Circuito sem condutor de proteção (PE): a NBR 5410 exige PE em todo circuito para o seccionamento automático."
      };
    }

    if (esquema === "TT") {
      const raOhm = Number(input.raOhm) > 0 ? Number(input.raOhm) : null;
      const raMax = 50 / idn;
      if (!dr) {
        return {
          ...base,
          raOhm,
          raMaxOhm: raMax,
          ok: false,
          status: "fail",
          detail: "TT sem DR — disjuntor sozinho não secciona a tempo",
          aviso: "Esquema TT: todo circuito precisa de DR (IDR 30 mA) para proteção contra choques."
        };
      }
      const okRa = raOhm == null || raOhm <= raMax + 1e-9;
      return {
        ...base,
        raOhm,
        raMaxOhm: raMax,
        porDr: true,
        ok: okRa,
        status: okRa ? (raOhm == null ? "warn" : "ok") : "fail",
        detail:
          `TT · DR ${Math.round(idn * 1000)} mA · RA ${raOhm != null ? `${raOhm} Ω` : "não informado"} ≤ ${Math.round(raMax)} Ω`,
        aviso: okRa
          ? raOhm == null
            ? "Esquema TT: informe a resistência de aterramento (RA) medida para confirmar RA·IΔn ≤ 50 V."
            : null
          : `Esquema TT: RA ${raOhm} Ω × IΔn ${idn} A > 50 V — melhore o aterramento (mais hastes) ou use DR mais sensível.`
      };
    }

    const lmax = esquema === "IT" ? lmaxTN / 2 : lmaxTN;
    const okCabo = L <= lmax + 1e-9;
    const ok = okCabo || dr;
    const detail =
      `${esquema} · U0 ${u0} V · t ≤ ${tempoMaxS} s · Ia ${r1(ia)} A (${mult}×In) · ` +
      `Lmax ${r1(lmax)} m (L ${r1(L)} m)` +
      (!okCabo && dr ? " · garantido pelo DR" : "");
    let aviso = null;
    if (!ok) {
      aviso =
        `Seccionamento: ${r1(L)} m > Lmax ${r1(lmax)} m (DJ ${In} A ${curva}) — Icc mín. ≈ ${iccMinA != null ? Math.round(iccMinA) : "—"} A < Ia ${r1(ia)} A. ` +
        "Use DR 30 mA, curva B, DJ menor ou aumente a seção.";
    }
    if (esquema === "IT") {
      return {
        ...base,
        lmaxM: r1(lmax),
        porDr: !okCabo && dr,
        ok,
        status: ok ? "warn" : "fail",
        detail,
        aviso:
          aviso ||
          "Esquema IT: 1ª falta não desliga — exige DSI (supervisor de isolamento); Lmax considera a 2ª falta."
      };
    }
    return {
      ...base,
      lmaxM: r1(lmax),
      porDr: !okCabo && dr,
      ok,
      status: ok ? "ok" : "fail",
      detail,
      aviso
    };
  }

  /**
   * Fator de demanda simplificado (residencial/comercial).
   * Não substitui a tabela completa da NBR 5410 — referência prática de obra.
   */
  function fatorDemandaPadrao(uso, potenciaW) {
    const kW = Math.max(0, Number(potenciaW) || 0) / 1000;
    if (String(uso || "").toLowerCase() === "comercial") {
      if (kW <= 20) return 0.9;
      if (kW <= 50) return 0.8;
      return 0.7;
    }
    // Residencial — degraus aproximados
    if (kW <= 15) return 0.8;
    if (kW <= 20) return 0.75;
    if (kW <= 25) return 0.7;
    if (kW <= 30) return 0.65;
    if (kW <= 40) return 0.6;
    if (kW <= 50) return 0.55;
    return 0.5;
  }

  /**
   * Alimentador padrão (medidor) → QDC.
   * Dimensiona demanda, cabo, DJ de entrada e queda neste trecho;
   * soma com a maior queda interna para checar 4% / 7%.
   */
  function dimensionarAlimentadorEntrada(input: any = {}) {
    const avisos = [];
    const comprimentoM = Math.max(0, Number(input.comprimentoM) || 0);
    const tensaoV = Number(input.tensaoV) || 220;
    const fasesRaw = Number(input.fases);
    const fases = fasesRaw === 3 ? 3 : fasesRaw === 2 ? 2 : 1;
    const fp = Math.max(0.5, Math.min(1, Number(input.fp) || 0.92));
    const potenciaInstaladaW = Math.max(0, Number(input.potenciaInstaladaW) || 0);
    const correnteFaseMaxA = Math.max(0, Number(input.correnteFaseMaxA) || 0);
    const uso = input.uso || "residencial";
    const fdManual = Number(input.fatorDemanda);
    const fatorDemanda =
      fdManual > 0 && fdManual <= 1
        ? fdManual
        : fatorDemandaPadrao(uso, potenciaInstaladaW);
    const potenciaDemandaW = potenciaInstaladaW * fatorDemanda;
    const metodoId = String(input.metodoId || "B1").toUpperCase();
    const tempId = input.tempId || "30";
    const material = normMaterial(input.material);
    const isolacao = normIsolacao(input.isolacao);
    // Tabela 46: F+N → 2 carregados; 2F+N e 3F(+N) → 3
    const nCarregados = fases >= 2 ? 3 : 2;
    const tabOpts = { material, isolacao, nCarregados };
    const { ka, kt, k } = fatorK(input.agrupamentoId || "1", tempId, { isolacao, metodoId });

    // Ib do alimentador: prioriza corrente da fase mais carregada × FD; senão potência de demanda
    let ib;
    if (correnteFaseMaxA > 0) {
      ib = correnteFaseMaxA * fatorDemanda;
    } else {
      ib = correnteProjeto({
        potenciaW: potenciaDemandaW,
        tensaoV,
        fases: fases === 3 ? 3 : 1,
        fp
      });
    }
    ib = Math.round(ib * 100) / 100;

    // Seção mínima prática do ramal de entrada
    const secaoMin = Number(input.secaoMin) || (ib > 50 ? 16 : ib > 32 ? 10 : 6);
    // Reserva típica no alimentador (~1,5–2%) para sobrar margem aos circuitos (≤4% total)
    const limiteQuedaPct = Number(input.limiteQuedaPct) > 0 ? Number(input.limiteQuedaPct) : 2;

    const tabInfo = tabelaIz({ ...tabOpts, metodoId });
    if (tabInfo.fallback) avisos.push(tabInfo.fallback);
    let cabo = escolherCabo(ib, secaoMin, k, null, metodoId, tabOpts);
    let secao = cabo.secao;
    let izCorrigida = cabo.izCorrigida;
    const tabela = tabInfo.tabela;
    const fasesQueda = fases === 3 ? 3 : 1;

    let queda = quedaTensao({
      comprimentoM,
      correnteA: ib,
      secaoMm2: secao,
      tensaoV,
      fases: fasesQueda,
      material
    });

    // Aumenta seção até a queda do trecho ≤ limite (ou acaba a tabela)
    for (const c of tabela) {
      if (c.secao + 1e-9 < secao) continue;
      const izC = c.iz * k;
      if (izC + 1e-9 < ib) continue;
      const q = quedaTensao({
        comprimentoM,
        correnteA: ib,
        secaoMm2: c.secao,
        tensaoV,
        fases: fasesQueda,
        material
      });
      cabo = { ...c, izCorrigida: izC, metodoId };
      secao = c.secao;
      izCorrigida = izC;
      queda = q;
      if (q.pct <= limiteQuedaPct + 1e-9) break;
    }
    if (queda.pct > limiteQuedaPct) {
      avisos.push(
        `Queda no alimentador ${queda.pct.toFixed(2)}% acima da meta ${limiteQuedaPct}% — aumente seção ou reduza distância.`
      );
    }
    if (cabo.alerta) avisos.push(cabo.alerta);

    let disjuntorIn = escolherDisjuntor(ib, izCorrigida);
    if (disjuntorIn == null) {
      disjuntorIn =
        DISJUNTORES.find((In) => In >= ib - 1e-9) || DISJUNTORES[DISJUNTORES.length - 1];
      if (disjuntorIn > izCorrigida + 1e-9) {
        avisos.push(
          `DJ ${disjuntorIn} A acima de Iz·k (${izCorrigida.toFixed(1)} A) — revise cabo ou corrente.`
        );
      }
    }
    const polos = fases === 3 ? 3 : fases === 2 ? 2 : 1;
    const nCondutores = polos >= 3 ? 5 : polos >= 2 ? 3 : 3; // 3F+N+PE · F+F+PE · F+N+PE
    const pe = { secao: secaoPE(secao, material) };
    const iccKA = input.iccKA != null && Number(input.iccKA) > 0 ? Number(input.iccKA) : 6;
    const i2t = verificarI2t({ secao, material, isolacao, In: disjuntorIn, curva: "C", iccKA });
    if (i2t.aviso) avisos.push(i2t.aviso);
    if (material === "al") {
      avisos.push("Alumínio: só em instalações com seção ≥ 16 mm² e conexões apropriadas (NBR 5410 6.2.3.8).");
    }

    const eletrodutoCalc = eletrodutoPorOcupacao({
      secaoMm2: secao,
      nCondutores,
      nCircuitos: 1
    });

    const quedaInternaMaxPct = Math.max(0, Number(input.quedaInternaMaxPct) || 0);
    const quedaTotalPct = Math.round((queda.pct + quedaInternaMaxPct) * 100) / 100;
    const okInstalacao4 = quedaTotalPct <= 4 + 1e-9;
    const okOrigem7 = quedaTotalPct <= 7 + 1e-9;
    if (quedaInternaMaxPct > 0 && !okInstalacao4) {
      avisos.push(
        `Queda total estimada ${quedaTotalPct.toFixed(2)}% (alimentador ${queda.pct.toFixed(2)}% + circuitos ${quedaInternaMaxPct.toFixed(2)}%) > 4%.`
      );
    } else if (quedaInternaMaxPct > 0 && !okOrigem7) {
      avisos.push(
        `Queda total ${quedaTotalPct.toFixed(2)}% acima do teto de 7% da origem.`
      );
    }
    if (comprimentoM <= 0) {
      avisos.push("Informe a distância padrão → QDC para dimensionar o alimentador.");
    }

    const result: any = {
      tipo: { id: "alimentador", label: "Alimentador padrão → QDC" },
      uso,
      entrada: {
        potenciaInstaladaW,
        potenciaDemandaW: Math.round(potenciaDemandaW),
        fatorDemanda,
        tensaoV,
        fases,
        fp,
        comprimentoM,
        metodoId,
        tempId,
        ka,
        kt,
        k,
        limiteQuedaPct,
        correnteFaseMaxA,
        material,
        isolacao,
        nCarregados,
        iccKA
      },
      ib,
      cabo: {
        secao,
        iz: tabela.find((c) => c.secao === secao)?.iz || cabo.iz,
        izCorrigida,
        metodoId: tabInfo.metodo,
        material,
        isolacao,
        nCarregados
      },
      pe,
      i2t,
      disjuntor: {
        In: disjuntorIn,
        polos,
        curva: "C",
        local: "padrão / medidor"
      },
      queda,
      quedaInternaMaxPct,
      quedaTotalPct,
      okInstalacao4,
      okOrigem7,
      nCondutores,
      metrosPorCondutor: comprimentoM > 0 ? Math.ceil(comprimentoM * 1.1) : 0,
      metrosCabo: comprimentoM > 0 ? Math.ceil(comprimentoM * 1.1) * nCondutores : 0,
      eletroduto: eletrodutoCalc.eletroduto,
      eletrodutoCalc,
      avisos,
      disclaimer:
        "Alimentador auxiliar (demanda simplificada + NBR 5410). Confirme tipo de fornecimento e normas da concessionária local.",
      geradoEm: new Date().toISOString()
    };
    result.checklist = {
      nivel:
        !okOrigem7 || (comprimentoM <= 0 && potenciaInstaladaW > 0) || i2t.status === "fail"
          ? "fail"
          : !okInstalacao4 || queda.pct > limiteQuedaPct || i2t.status === "warn"
            ? "warn"
            : "ok",
      items: [
        {
          status: ib > 0 ? "ok" : "warn",
          label: "Corrente de demanda (Ib)",
          detail: `${ib.toFixed(2)} A · FD ${fatorDemanda}`
        },
        {
          status: izCorrigida + 1e-9 >= ib ? "ok" : "fail",
          label: "Cabo do alimentador",
          detail: `${secao} mm² ${labelCabo(material, isolacao)} · ${nCarregados} carregados · Iz·k ${izCorrigida.toFixed(1)} A`
        },
        {
          status: "ok",
          label: "Condutor de proteção (PE)",
          detail: `${pe.secao} mm² (Tabela 58)`
        },
        {
          status: i2t.status,
          label: "Curto I²t (k²S² ≥ I²t)",
          detail: i2t.detail
        },
        {
          status: disjuntorIn >= ib - 1e-9 && disjuntorIn <= izCorrigida + 1e-9 ? "ok" : "warn",
          label: "DJ de entrada",
          detail: `${disjuntorIn} A · ${polos}P · curva C`
        },
        {
          status: queda.pct <= limiteQuedaPct + 1e-9 ? "ok" : "warn",
          label: `Queda no trecho (meta ${limiteQuedaPct}%)`,
          detail: `${queda.pct.toFixed(2)}% · ${comprimentoM} m`
        },
        {
          status: okInstalacao4 ? "ok" : "fail",
          label: "Queda total ≤ 4%",
          detail: `${quedaTotalPct.toFixed(2)}% (alim. + maior circuito)`
        },
        {
          status: okOrigem7 ? "ok" : "fail",
          label: "Queda total ≤ 7%",
          detail: `${quedaTotalPct.toFixed(2)}%`
        }
      ]
    };
    return result;
  }

  function memorialAlimentadorTexto(alim) {
    if (!alim) return "";
    const e = alim.entrada || {};
    return [
      "MEMORIAL — ALIMENTADOR PADRÃO → QDC",
      `Uso: ${alim.uso || "—"} · Sistema: ${e.fases === 3 ? "trifásico" : e.fases === 2 ? "bifásico" : "monofásico"} · ${e.tensaoV} V`,
      `Potência instalada: ${e.potenciaInstaladaW} W · FD ${e.fatorDemanda} · Demanda: ${e.potenciaDemandaW} W`,
      `Distância: ${e.comprimentoM} m · Método: ${e.metodoId}`,
      `Ib = ${alim.ib?.toFixed(2)} A`,
      `Cabo: ${alim.cabo?.secao} mm² ${labelCabo(e.material, e.isolacao)} · ${e.nCarregados || 2} condutores carregados · Iz·k ${alim.cabo?.izCorrigida?.toFixed(1)} A`,
      alim.pe ? `PE: ${alim.pe.secao} mm² (NBR 5410 Tabela 58)` : null,
      `DJ entrada: ${alim.disjuntor?.In} A · ${alim.disjuntor?.polos}P`,
      alim.i2t ? `Curto I²t: ${alim.i2t.detail} → ${alim.i2t.ok ? "OK" : "VERIFICAR"}` : null,
      `Queda alimentador: ${alim.queda?.pct?.toFixed(2)}% · interna máx.: ${alim.quedaInternaMaxPct?.toFixed(2)}% · total: ${alim.quedaTotalPct?.toFixed(2)}%`,
      `Eletroduto: ${alim.eletroduto}`,
      "",
      ...(alim.avisos || []).map((a) => `• ${a}`),
      "",
      alim.disclaimer || ""
    ]
      .filter((x) => x != null)
      .join("\n");
  }

  function labelCabo(material, isolacao) {
    return `${normMaterial(material) === "al" ? "Al" : "Cu"} ${normIsolacao(isolacao) === "xlpe" ? "EPR/XLPE 90 °C" : "PVC 70 °C"}`;
  }

  function escolherDisjuntorComPiso(ib, izCorrigida, inMin = 0) {
    const need = Math.max(Number(ib) || 0, Number(inMin) || 0);
    return escolherDisjuntor(need, izCorrigida);
  }

  function proximoDisjuntorAcima(ib) {
    return DISJUNTORES.find((In) => In >= ib - 1e-9) || DISJUNTORES[DISJUNTORES.length - 1];
  }

  /**
   * Queda de tensão aproximada (ρ em operação: Cu 0,0225 · Al 0,036 Ω·mm²/m).
   * Monofásico/bifásico: ΔV = 2 · L · I · ρ / S
   * Trifásico: ΔV = √3 · L · I · ρ / S
   */
  function quedaTensao({ comprimentoM, correnteA, secaoMm2, tensaoV, fases, material = "cu" }) {
    const L = Number(comprimentoM) || 0;
    const I = Number(correnteA) || 0;
    const S = Number(secaoMm2) || 1;
    const V = Number(tensaoV) || 220;
    const rho = MATERIAIS.find((m) => m.id === normMaterial(material)).rho;
    const dV =
      Number(fases) === 3
        ? (Math.sqrt(3) * L * I * rho) / S
        : (2 * L * I * rho) / S;
    const pct = V ? (dV / V) * 100 : 0;
    return { dV, pct, okTerminal: pct <= 4, okOrigem: pct <= 7 };
  }

  /**
   * Queda acumulada por trechos (ex.: QDC→caixa + caixa→ponto).
   * trechos: [{ comprimentoM, correnteA, secaoMm2, fases? }]
   */
  function quedaAcumulada(trechos, tensaoV) {
    const V = Number(tensaoV) || 220;
    const list = Array.isArray(trechos) ? trechos : [];
    let dV = 0;
    const detalhes = list.map((t) => {
      const q = quedaTensao({
        comprimentoM: t.comprimentoM,
        correnteA: t.correnteA,
        secaoMm2: t.secaoMm2,
        tensaoV: V,
        fases: t.fases || 1,
        material: t.material
      });
      dV += q.dV;
      return { ...t, ...q };
    });
    const pct = V ? (dV / V) * 100 : 0;
    return {
      dV,
      pct,
      okTerminal: pct <= 4,
      okOrigem: pct <= 7,
      trechos: detalhes
    };
  }

  /** Ocupação de eletroduto (máx. prático ~40% com 3+ condutores). */
  function eletrodutoPorOcupacao({ secaoMm2, nCondutores = 3, nCircuitos = 1 }) {
    const od = CABO_OD_MM[Number(secaoMm2)] || 5;
    const areaCabo = Math.PI * Math.pow(od / 2, 2);
    const n = Math.max(1, Number(nCondutores) || 3) * Math.max(1, Number(nCircuitos) || 1);
    const areaNec = areaCabo * n;
    const limPct = n <= 1 ? 0.53 : n === 2 ? 0.31 : 0.4;
    const escolhido =
      ELETRODUTO_AREA.find((e) => e.areaMm2 * limPct + 1e-6 >= areaNec) ||
      ELETRODUTO_AREA[ELETRODUTO_AREA.length - 1];
    const ocupPct = (areaNec / escolhido.areaMm2) * 100;
    return {
      eletroduto: escolhido.id,
      label: escolhido.label,
      areaUtilMm2: escolhido.areaMm2,
      areaCabosMm2: Math.round(areaNec),
      ocupacaoPct: Math.round(ocupPct * 10) / 10,
      limitePct: Math.round(limPct * 100),
      ok: ocupPct <= limPct * 100 + 0.5
    };
  }

  /** Sugere divisão de circuito quando Ib/bitola estouram. */
  function sugerirDivisaoCircuito({ potenciaW, tipoId, maxPorCircuitoW = 0 }) {
    const tipo = tipoById(tipoId);
    const P = Number(potenciaW) || 0;
    const teto =
      Number(maxPorCircuitoW) ||
      (tipo.id === "tue" ? 3500 : tipo.id === "tug" ? 2200 : tipo.id === "iluminacao" ? 1500 : P);
    if (P <= teto + 1 || teto <= 0) {
      return { precisaDividir: false, nCircuitos: 1, potencias: [P], teto };
    }
    const n = Math.ceil(P / teto);
    const cada = Math.ceil(P / n);
    return {
      precisaDividir: true,
      nCircuitos: n,
      potencias: Array.from({ length: n }, () => cada),
      teto,
      aviso: `Divida em ${n} circuitos de ~${cada} W (teto sugerido ${teto} W).`
    };
  }

  /** Icc aproximado vs capacidade de interrupção típica do DJ (residencial). */
  function checarCurtoCircuito({ ib, disjuntorIn, iccKA = 6, capacidadeKA = 6 }) {
    const Icc = Number(iccKA) || 6;
    const cap = Number(capacidadeKA) || 6;
    const ok = Icc <= cap + 1e-9;
    return {
      iccKA: Icc,
      capacidadeKA: cap,
      ok,
      aviso: ok
        ? null
        : `Icc estimada ${Icc} kA acima da capacidade típica ${cap} kA do DJ ${disjuntorIn || "—"} A — confira o produto.`
    };
  }

  function checklistDimensionamento(dim) {
    if (!dim) return { ok: false, items: [] };
    const items = [];
    const push = (id, label, status, detail) => items.push({ id, label, status, detail });

    push(
      "ib",
      "Corrente de projeto (Ib)",
      dim.ib > 0 ? "ok" : "fail",
      `${(dim.ib || 0).toFixed(2)} A`
    );
    push(
      "cabo",
      "Cabo Iz·k ≥ Ib",
      dim.cabo?.izCorrigida + 1e-9 >= dim.ib ? "ok" : "fail",
      `${dim.cabo?.secao} mm² · Iz ${(dim.cabo?.izCorrigida || 0).toFixed(1)} A`
    );
    push(
      "dj",
      "Disjuntor Ib ≤ In ≤ Iz",
      dim.disjuntor?.In >= dim.ib - 1e-9 && dim.disjuntor?.In <= dim.cabo?.izCorrigida + 1e-9
        ? "ok"
        : "warn",
      `${dim.disjuntor?.In} A · ${dim.disjuntor?.polos}P · ${dim.disjuntor?.curva}`
    );
    push(
      "queda",
      "Queda de tensão (≤4%)",
      dim.queda?.okTerminal ? "ok" : dim.queda?.okOrigem ? "warn" : "fail",
      `${(dim.queda?.pct || 0).toFixed(2)}%` + (dim.quedaAcumulada ? ` · acum. ${dim.quedaAcumulada.pct.toFixed(2)}%` : "")
    );
    if (dim.partida) {
      push(
        "partida",
        "Partida (motor/ar)",
        dim.partida.ok ? "ok" : "warn",
        `Ip≈${dim.partida.correnteA.toFixed(0)} A · curva ${dim.disjuntor?.curva}`
      );
    }
    if (dim.eletrodutoCalc) {
      push(
        "eletroduto",
        "Ocupação do eletroduto",
        dim.eletrodutoCalc.ok ? "ok" : "warn",
        `${dim.eletrodutoCalc.eletroduto} · ${dim.eletrodutoCalc.ocupacaoPct}%`
      );
    }
    push(
      "dr",
      "DR 30 mA",
      dim.dr ? "ok" : "warn",
      dim.dr ? "Recomendado / incluído" : "Não marcado"
    );
    if (dim.icc) {
      push("icc", "Curto-circuito (aprox.)", dim.icc.ok ? "ok" : "warn", `${dim.icc.iccKA} kA / ${dim.icc.capacidadeKA} kA`);
    }
    if (dim.pe) {
      push(
        "pe",
        "Condutor de proteção (PE)",
        dim.choque?.temPe === false ? "warn" : "ok",
        dim.choque?.temPe === false ? "Não passado neste circuito" : `${dim.pe.secao} mm² (Tabela 58)`
      );
    }
    if (dim.i2t) {
      push("i2t", "Curto I²t (k²S² ≥ I²t)", dim.i2t.status, dim.i2t.detail);
    }
    if (dim.choque) {
      push("choque", "Choque — seccionamento automático", dim.choque.status, dim.choque.detail);
    }
    if (dim.precisaDividirCircuito) {
      push("dividir", "Divisão de circuito", "fail", dim.divisao?.aviso || "Divida o circuito");
    }

    const fail = items.some((i) => i.status === "fail");
    const warn = items.some((i) => i.status === "warn");
    return {
      ok: !fail,
      nivel: fail ? "fail" : warn ? "warn" : "ok",
      items
    };
  }

  /**
   * Dimensionamento completo (assistente):
   * Ib → cabo (método + ka×kt) → DJ → queda → partida → eletroduto → Icc → checklist
   */
  function dimensionar(input) {
    const tipo = tipoById(input.tipoId);
    const metodoId = String(input.metodoId || "B1").toUpperCase();
    const potenciaW = Number(input.potenciaW ?? tipo.potenciaPadrao ?? 0);
    const tensaoV = Number(input.tensaoV ?? tipo.tensaoPadrao ?? 220);
    const fases = Number(input.fases || (tipo.polos >= 2 && tensaoV >= 220 ? 2 : 1)) || 1;
    const fp = Number(input.fp ?? tipo.fp ?? 1);
    const comprimentoM = Number(input.comprimentoM) || 0;
    const nPontos = Number(input.nPontos) || 0;
    const material = normMaterial(input.material);
    const isolacao = normIsolacao(input.isolacao);
    const nCarregados =
      input.nCarregados != null && input.nCarregados !== "" && input.nCarregados !== "auto"
        ? normCarregados(input.nCarregados)
        : fases === 3
          ? 3
          : 2;
    const tabOpts = { material, isolacao, nCarregados };
    const tabInfo = tabelaIz({ ...tabOpts, metodoId });
    const tabela = tabInfo.tabela;
    const esquema = ["TN", "TT", "IT"].includes(String(input.esquema || "").toUpperCase())
      ? String(input.esquema).toUpperCase()
      : "TN";
    const fk = fatorK(input.agrupamentoId || "1", input.tempId || "30", { isolacao, metodoId });
    const kt = fk.kt;
    const arranjo = input.arranjo && input.arranjo !== "auto" ? String(input.arranjo) : null;
    const nCircAgr =
      Number(input.nCircuitosEletroduto) ||
      (String(input.agrupamentoId || "1") === "7+" ? 7 : parseInt(String(input.agrupamentoId || "1"), 10) || 1);
    const ka = arranjo
      ? fatorAgrupamentoDetalhado({ arranjo, nCircuitos: nCircAgr, espacamento: input.espacamento })
      : fk.ka;
    const kSolo = metodoId === "D" ? fatorResistividadeSolo(input.resistividadeSolo) : 1;
    const k = ka * kt * kSolo;
    const forcarDr =
      input.dr === true || (input.dr !== false && (tipo.drRecomendado || esquema === "TT"));

    const secaoMax =
      input.secaoMax != null
        ? Number(input.secaoMax)
        : tipo.id === "tue"
          ? SECAO_MAX_TOMADA_TUE
          : null;

    const inMin = tipo.id === "tug" ? 20 : Number(input.inMin) || 0;
    const ib = correnteProjeto({ potenciaW, tensaoV, fases: fases === 3 ? 3 : 1, fp });
    const ibParaCabo = Math.max(ib, inMin);

    const avisos = [];
    let precisaDividirCircuito = false;
    if (tabInfo.fallback) avisos.push(tabInfo.fallback);
    if (material === "al") {
      avisos.push("Alumínio: só a partir de 16 mm² e fora de residências comuns (NBR 5410 6.2.3.8).");
    }

    let cabo = escolherCabo(ibParaCabo, tipo.secaoMin, k, secaoMax, metodoId, tabOpts);
    let secao = cabo.secao;
    let izCorrigida = cabo.izCorrigida;
    if (cabo.alerta) avisos.push(cabo.alerta);

    let disjuntorIn = escolherDisjuntorComPiso(ib, izCorrigida, inMin);

    for (let guard = 0; guard < 12; guard++) {
      if (disjuntorIn != null && disjuntorIn <= izCorrigida + 1e-9 && izCorrigida + 1e-9 >= ibParaCabo) {
        break;
      }
      const idx = tabela.findIndex((c) => c.secao === secao);
      const next = tabela[idx + 1];
      if (!next || (secaoMax != null && next.secao > secaoMax + 1e-9)) {
        precisaDividirCircuito = secaoMax != null || ib > izCorrigida;
        disjuntorIn = proximoDisjuntorAcima(Math.max(ib, inMin));
        avisos.push(
          `Não há bitola${secaoMax != null ? ` ≤ ${secaoMax} mm²` : ""} (${metodoId}) com Iz ≥ Ib ${ib.toFixed(1)} A ` +
            `e DJ ≥ ${Math.max(ib, inMin).toFixed(0)} A (Iz ${izCorrigida.toFixed(1)} A, ka=${ka}). ` +
            (secaoMax != null
              ? "Divida o circuito TUE, use 220 V ou reduza o agrupamento."
              : "Consulte projeto / aumente bitola manualmente.")
        );
        break;
      }
      secao = next.secao;
      izCorrigida = next.iz * k;
      disjuntorIn = escolherDisjuntorComPiso(ib, izCorrigida, inMin);
      avisos.push(`Cabo ${secao} mm² (Iz ${izCorrigida.toFixed(1)} A · ${metodoId}) para caber Ib/DJ.`);
    }

    let queda = quedaTensao({
      comprimentoM,
      correnteA: ib,
      secaoMm2: secao,
      tensaoV,
      fases: fases === 3 ? 3 : 1,
      material
    });
    while (!queda.okTerminal && secao < tabela[tabela.length - 1].secao) {
      const idx = tabela.findIndex((c) => c.secao === secao);
      const next = tabela[idx + 1];
      if (!next) break;
      if (secaoMax != null && next.secao > secaoMax + 1e-9) {
        avisos.push(
          `Queda ${queda.pct.toFixed(2)}% — bitola limitada a ${secaoMax} mm² (borne). Encurte o circuito ou divida.`
        );
        break;
      }
      secao = next.secao;
      izCorrigida = next.iz * k;
      queda = quedaTensao({
        comprimentoM,
        correnteA: ib,
        secaoMm2: secao,
        tensaoV,
        fases: fases === 3 ? 3 : 1,
        material
      });
      avisos.push(`Seção aumentada para ${secao} mm² por queda de tensão (~4%).`);
      const dj2 = escolherDisjuntorComPiso(ib, izCorrigida, inMin);
      if (dj2 != null) disjuntorIn = dj2;
    }

    // Queda acumulada (trechos extras opcionais)
    let quedaAcum = null;
    if (Array.isArray(input.trechosQueda) && input.trechosQueda.length) {
      quedaAcum = quedaAcumulada(
        input.trechosQueda.map((t) => ({
          ...t,
          secaoMm2: t.secaoMm2 || secao,
          correnteA: t.correnteA != null ? t.correnteA : ib,
          fases: t.fases || (fases === 3 ? 3 : 1),
          material
        })),
        tensaoV
      );
      if (!quedaAcum.okTerminal) {
        avisos.push(`Queda acumulada ${quedaAcum.pct.toFixed(2)}% acima de 4%.`);
      }
    }

    const djFinal = escolherDisjuntorComPiso(ib, izCorrigida, inMin);
    if (djFinal != null) disjuntorIn = djFinal;
    else if (disjuntorIn == null) disjuntorIn = proximoDisjuntorAcima(Math.max(ib, inMin));

    if (disjuntorIn + 1e-9 < Math.max(ib, inMin)) {
      disjuntorIn = proximoDisjuntorAcima(Math.max(ib, inMin));
      precisaDividirCircuito = precisaDividirCircuito || secaoMax != null;
      avisos.push(
        `DJ ajustado para ${disjuntorIn} A (≥ Ib ${ib.toFixed(1)} A). Verifique se Iz ${izCorrigida.toFixed(1)} A ainda protege o cabo.`
      );
    }

    if (secaoMax != null && (ib > izCorrigida + 0.05 || disjuntorIn > izCorrigida + 1e-9)) {
      precisaDividirCircuito = true;
    }

    const polos =
      input.polos != null && input.polos !== ""
        ? Math.max(1, Number(input.polos) || 1)
        : tipo.polos || (tensaoV >= 220 && Number(fases) !== 1 ? 2 : 1);

    // Curva: tipo + partida
    const fatorPartida = Number(input.fatorPartida ?? tipo.fatorPartida ?? 1) || 1;
    const correntePartida = ib * fatorPartida;
    let curva = input.curva || tipo.curva || "C";
    if (!input.curva && fatorPartida >= 6) curva = "D";
    else if (!input.curva && fatorPartida >= 4 && curva === "B") curva = "C";
    const partida = {
      fator: fatorPartida,
      correnteA: correntePartida,
      ok: fatorPartida <= 1 || curva === "D" || (curva === "C" && fatorPartida <= 5)
    };
    if (fatorPartida > 1) {
      avisos.push(
        `Partida estimada ≈ ${correntePartida.toFixed(0)} A (${fatorPartida}×Ib) — curva ${curva} sugerida.`
      );
    }

    const nCondutores =
      input.nCondutores != null
        ? Math.max(2, Number(input.nCondutores) || 2)
        : polos >= 3
          ? 5
          : 3;
    const metrosCabo = comprimentoM > 0 ? comprimentoM * nCondutores : 0;
    const metrosNeutro = comprimentoM > 0 ? comprimentoM : 0;
    const metrosPe = comprimentoM > 0 && nCondutores >= 3 ? comprimentoM : 0;

    const eletrodutoCalc = eletrodutoPorOcupacao({
      secaoMm2: secao,
      nCondutores,
      nCircuitos: Number(input.nCircuitosEletroduto) || 1
    });
    if (!eletrodutoCalc.ok) {
      avisos.push(
        `Eletroduto ${eletrodutoCalc.eletroduto}: ocupação ${eletrodutoCalc.ocupacaoPct}% (limite ~${eletrodutoCalc.limitePct}%).`
      );
    }

    const icc = checarCurtoCircuito({
      ib,
      disjuntorIn,
      iccKA: input.iccKA != null ? Number(input.iccKA) : 6,
      capacidadeKA: input.capacidadeKA != null ? Number(input.capacidadeKA) : 6
    });
    if (icc.aviso) avisos.push(icc.aviso);

    const divisao = sugerirDivisaoCircuito({ potenciaW, tipoId: tipo.id });
    if (precisaDividirCircuito || divisao.precisaDividir) {
      precisaDividirCircuito = true;
      if (divisao.aviso) avisos.push(divisao.aviso);
    }

    if (!queda.okTerminal) {
      avisos.push(`Queda estimada ${queda.pct.toFixed(2)}% acima de 4% (circuito terminal).`);
    } else if (!queda.okOrigem) {
      avisos.push(`Queda estimada ${queda.pct.toFixed(2)}% — atenção ao limite de 7% da origem.`);
    }

    if (forcarDr) {
      avisos.push(
        esquema === "TT"
          ? "DR/IDR 30 mA obrigatório no esquema TT (seccionamento automático)."
          : "DR/IDR 30 mA recomendado (banheiros, áreas molhadas, TUG — NBR 5410)."
      );
    }

    const iccKA = input.iccKA != null && Number(input.iccKA) > 0 ? Number(input.iccKA) : 6;
    const temPe = input.temPe !== false;
    const pe = { secao: secaoPE(secao, material) };
    const i2t = verificarI2t({ secao, material, isolacao, In: disjuntorIn, curva, iccKA });
    if (i2t.aviso) avisos.push(i2t.aviso);

    const choqueBase = {
      esquema,
      material,
      tensaoV,
      polos,
      comprimentoM,
      In: disjuntorIn,
      curva,
      idnA: input.idnA,
      raOhm: input.raOhm,
      temPe,
      u0: input.u0
    };
    const choque: any = verificarSeccionamento({
      ...choqueBase,
      dr: forcarDr,
      secaoFase: secao,
      secaoPe: pe.secao
    });
    if (choque.status === "fail" && esquema !== "TT" && temPe) {
      const alt = tabela.find(
        (c) =>
          c.secao > secao &&
          verificarSeccionamento({
            ...choqueBase,
            dr: false,
            secaoFase: c.secao,
            secaoPe: secaoPE(c.secao, material)
          }).ok
      );
      if (alt) choque.secaoSugerida = alt.secao;
    }
    if (choque.aviso) {
      avisos.push(
        choque.aviso + (choque.secaoSugerida ? ` Sem DR, a seção mínima seria ${choque.secaoSugerida} mm².` : "")
      );
    }

    const result: any = {
      tipo,
      entrada: {
        potenciaW,
        tensaoV,
        fases,
        fp,
        comprimentoM,
        nPontos,
        inMin,
        metodoId,
        agrupamentoId: input.agrupamentoId || "1",
        tempId: input.tempId || "30",
        ka,
        kt,
        kSolo,
        k,
        arranjo,
        secaoMax,
        material,
        isolacao,
        nCarregados,
        esquema,
        iccKA,
        raOhm: input.raOhm != null ? Number(input.raOhm) : null
      },
      ib,
      cabo: {
        secao,
        iz: tabela.find((c) => c.secao === secao)?.iz || cabo.iz,
        izCorrigida,
        metodoId: tabInfo.metodo,
        material,
        isolacao,
        nCarregados
      },
      pe,
      i2t,
      choque,
      disjuntor: { In: disjuntorIn, polos, curva },
      queda,
      quedaAcumulada: quedaAcum,
      partida,
      dr: forcarDr,
      metrosCabo,
      metrosNeutro,
      metrosPe,
      nCondutores,
      eletroduto: eletrodutoCalc.eletroduto,
      eletrodutoCalc,
      icc,
      divisao,
      precisaDividirCircuito,
      avisos: [...new Set(avisos)],
      disclaimer:
        "Cálculo auxiliar NBR 5410: Tabelas 36–40 (Cu/Al, PVC/XLPE, métodos A1–E), Iz·k ≥ Ib, Ib ≤ In ≤ Iz, queda, PE (Tab. 58), I²t, seccionamento automático (TN/TT/IT) e ocupação. Não substitui projeto assinado."
    };
    result.checklist = checklistDimensionamento(result);
    return result;
  }

  /** Texto de memorial técnico (para PDF / copiar). */
  function memorialTexto(dim) {
    if (!dim) return "";
    const e = dim.entrada || {};
    const lines = [
      `MEMORIAL DE DIMENSIONAMENTO (assistente NBR 5410)`,
      `Tipo: ${dim.tipo?.label || "—"}`,
      `Potência: ${e.potenciaW} W · Tensão: ${e.tensaoV} V · FP: ${e.fp} · Fases: ${e.fases}`,
      `Método: ${e.metodoId || "B1"} · Agrupamento: ${e.arranjo ? `${e.arranjo} · ` : ""}${e.agrupamentoId} (ka=${e.ka}) · Temp: ${e.tempId} (kt=${e.kt})${e.kSolo && e.kSolo !== 1 ? ` · solo ks=${e.kSolo}` : ""}`,
      `Comprimento: ${e.comprimentoM} m · Condutores: ${dim.nCondutores} · Carregados: ${e.nCarregados || 2}`,
      `Ib = ${dim.ib?.toFixed(2)} A`,
      `Cabo: ${dim.cabo?.secao} mm² ${labelCabo(e.material, e.isolacao)} · Iz=${dim.cabo?.iz} A · Iz·k=${dim.cabo?.izCorrigida?.toFixed(1)} A`,
      dim.pe ? `PE: ${dim.pe.secao} mm² (Tabela 58)${dim.choque?.temPe === false ? " — NÃO passado neste circuito" : ""}` : null,
      `Disjuntor: ${dim.disjuntor?.In} A · ${dim.disjuntor?.polos}P · curva ${dim.disjuntor?.curva}`,
      dim.choque
        ? `Choque (${dim.choque.esquema}): ${dim.choque.detail} → ${dim.choque.ok ? "OK" : "FORA"}`
        : null,
      dim.i2t ? `Curto I²t: ${dim.i2t.detail} → ${dim.i2t.ok ? "OK" : "VERIFICAR"}` : null,
      `Queda: ${dim.queda?.pct?.toFixed(2)}% (ΔV=${dim.queda?.dV?.toFixed(2)} V) · terminal ${dim.queda?.okTerminal ? "OK" : "FORA"}`,
      dim.quedaAcumulada
        ? `Queda acumulada: ${dim.quedaAcumulada.pct.toFixed(2)}%`
        : null,
      dim.partida?.fator > 1
        ? `Partida ≈ ${dim.partida.correnteA.toFixed(0)} A (${dim.partida.fator}×Ib)`
        : null,
      `Eletroduto: ${dim.eletroduto} · ocupação ${dim.eletrodutoCalc?.ocupacaoPct ?? "—"}%`,
      `DR 30 mA: ${dim.dr ? "sim" : "não"}`,
      dim.icc ? `Icc ref.: ${dim.icc.iccKA} kA / cap. ${dim.icc.capacidadeKA} kA` : null,
      dim.precisaDividirCircuito ? `ATENÇÃO: ${dim.divisao?.aviso || "dividir circuito"}` : null,
      "",
      "Checklist:",
      ...(dim.checklist?.items || []).map(
        (i) => `  [${i.status.toUpperCase()}] ${i.label}: ${i.detail}`
      ),
      "",
      ...(dim.avisos || []).map((a) => `• ${a}`),
      "",
      dim.disclaimer || ""
    ];
    return lines.filter((x) => x != null).join("\n");
  }

  function sugerirMateriais(resultado, produtos, modoPreco = "medio") {
    const itens = [];
    const list = produtos || [];
    const find = (pred) => list.find(pred);

    const secao = resultado.cabo.secao;
    const caboMap = {
      1.5: "prd-13",
      2.5: "prd-10",
      4: "prd-11",
      6: "prd-12"
    };
    const caboId = caboMap[secao];
    const caboProd = caboId
      ? find((p) => p.id === caboId)
      : find((p) => (p.nome || "").toLowerCase().includes("cabo") && (p.nome || "").includes(String(secao).replace(".", ",")));

    if (caboProd) {
      const metros = Math.max(resultado.metrosCabo || resultado.entrada.comprimentoM || 0, 1);
      const precoM = getPrecoByModo(caboProd, modoPreco) / 100;
      itens.push({
        tipo: "produto",
        refId: caboProd.id,
        nome: `${caboProd.nome} (trecho ≈ ${metros.toFixed(0)} m)`,
        unidade: "m",
        qtd: Math.ceil(metros),
        preco: precoM,
        precoMin: (caboProd.precoMin || caboProd.preco) / 100,
        precoMed: caboProd.preco / 100,
        precoMax: (caboProd.precoMax || caboProd.preco) / 100,
        nota: `${secao} mm² · ${resultado.nCondutores} condutores · método ${resultado.entrada?.metodoId || "B1"}`
      });
    } else {
      itens.push({
        tipo: "produto",
        refId: null,
        nome: `Cabo flexível ${secao} mm²`,
        unidade: "m",
        qtd: Math.ceil(Math.max(resultado.metrosCabo || 0, 1)),
        preco: 0,
        nota: "Inclua preço manualmente — seção fora do catálogo padrão"
      });
    }

    const In = resultado.disjuntor.In;
    const polos = resultado.disjuntor.polos;
    let dj =
      polos >= 2
        ? find((p) => p.id === "prd-7")
        : find((p) => p.id === "prd-6");
    if (In > 40 && polos >= 2) {
      dj = find((p) => (p.nome || "").toLowerCase().includes("bipolar")) || dj;
    }
    if (dj) {
      itens.push({
        tipo: "produto",
        refId: dj.id,
        nome: `Disjuntor ${polos >= 2 ? "bipolar" : "monopolar"} ${In} A curva ${resultado.disjuntor.curva}`,
        unidade: "un",
        qtd: 1,
        preco: getPrecoByModo(dj, modoPreco),
        precoMin: dj.precoMin,
        precoMed: dj.preco,
        precoMax: dj.precoMax,
        nota: `In ${In} A · Ib ${resultado.ib.toFixed(2)} A · Iz ${resultado.cabo.izCorrigida.toFixed(1)} A`
      });
    }

    if (resultado.dr) {
      const dr = find((p) => p.id === "prd-8") || find((p) => (p.nome || "").toLowerCase().includes(" dr"));
      if (dr) {
        itens.push({
          tipo: "produto",
          refId: dr.id,
          nome: dr.nome,
          unidade: "un",
          qtd: 1,
          preco: getPrecoByModo(dr, modoPreco),
          precoMin: dr.precoMin,
          precoMed: dr.preco,
          precoMax: dr.precoMax,
          nota: "Diferencial residual 30 mA (recomendado)"
        });
      }
    }

    const L = resultado.entrada.comprimentoM || 0;
    if (L > 0) {
      const eletro = find((p) => p.id === "prd-14");
      if (eletro) {
        itens.push({
          tipo: "produto",
          refId: eletro.id,
          nome: `${eletro.nome} (sugestão ${resultado.eletroduto})`,
          unidade: "barra",
          qtd: Math.max(1, Math.ceil(L / 3)),
          preco: getPrecoByModo(eletro, modoPreco),
          precoMin: eletro.precoMin,
          precoMed: eletro.preco,
          precoMax: eletro.precoMax,
          nota: `Ocupação ~${resultado.eletrodutoCalc?.ocupacaoPct ?? "—"}%`
        });
      }
    }

    return itens;
  }

  function sugerirServicos(resultado, servicos, modoPreco = "medio") {
    const list = servicos || [];
    const itens = [];
    const pass = list.find((s) => s.id === "srv-27" || (s.nome || "").toLowerCase().includes("passagem de cabo"));
    const dj = list.find((s) => s.id === "srv-14" || (s.nome || "").toLowerCase().includes("troca de disjuntor"));
    const dr = list.find((s) => s.id === "srv-15" || (s.nome || "").toLowerCase().includes("disjuntor dr"));

    if (pass && resultado.entrada.comprimentoM > 0) {
      itens.push({
        tipo: "servico",
        refId: pass.id,
        nome: pass.nome,
        unidade: pass.unidade || "m",
        qtd: Math.max(1, Math.ceil(resultado.entrada.comprimentoM)),
        preco: getPrecoByModo(pass, modoPreco),
        precoMin: pass.precoMin,
        precoMed: pass.preco,
        precoMax: pass.precoMax
      });
    }
    if (dj) {
      itens.push({
        tipo: "servico",
        refId: dj.id,
        nome: dj.nome,
        unidade: "un",
        qtd: 1,
        preco: getPrecoByModo(dj, modoPreco),
        precoMin: dj.precoMin,
        precoMed: dj.preco,
        precoMax: dj.precoMax
      });
    }
    if (resultado.dr && dr) {
      itens.push({
        tipo: "servico",
        refId: dr.id,
        nome: dr.nome,
        unidade: "un",
        qtd: 1,
        preco: getPrecoByModo(dr, modoPreco),
        precoMin: dr.precoMin,
        precoMed: dr.preco,
        precoMax: dr.precoMax
      });
    }
    return itens;
  }

  /** Validação rápida da planta antes de orçar / analisar */
  function validarProjeto(projeto) {
    const issues = [];
    const points = projeto?.points || [];
    const conduits = projeto?.conduits || [];
    const qdc = points.find((p) => String(p.tipo || "").toLowerCase().includes("qdc"));
    if (!qdc) issues.push({ nivel: "fail", msg: "Inclua um QDC na planta." });
    if (!points.filter((p) => p.tipo && !String(p.tipo).includes("qdc")).length) {
      issues.push({ nivel: "warn", msg: "Nenhum ponto de carga na planta." });
    }
    if (!conduits.length) {
      issues.push({ nivel: "warn", msg: "Sem conduítes — caminhos e agrupamento ficam incompletos." });
    }
    const orfaos = points.filter(
      (p) =>
        p.tipo &&
        !String(p.tipo).toLowerCase().includes("qdc") &&
        !p.circuitoId &&
        p.tipo !== "guide"
    );
    if (orfaos.length) {
      issues.push({
        nivel: "warn",
        msg: `${orfaos.length} ponto(s) sem circuito atribuído.`
      });
    }
    const ok = !issues.some((i) => i.nivel === "fail");
    const itens = [
      {
        id: "qdc",
        ok: !issues.some((i) => /QDC/i.test(i.msg) && i.nivel === "fail"),
        texto: "QDC na planta"
      },
      {
        id: "pontos",
        ok: !issues.some((i) => /ponto de carga/i.test(i.msg)),
        texto: "Pontos de carga"
      },
      {
        id: "conduites",
        ok: !issues.some((i) => /conduíte/i.test(i.msg)),
        texto: "Conduítes / caminhos"
      },
      {
        id: "circuitos",
        ok: !issues.some((i) => /sem circuito/i.test(i.msg)),
        texto: "Pontos com circuito"
      }
    ];
    const faltando = issues.filter((i) => i.nivel === "fail").map((i) => i.msg);
    return { ok, issues, itens, faltando };
  }

export {
  TIPOS,
  FATOR_AGRUPAMENTO,
  FATOR_TEMP,
  CABOS,
  CABOS_BY_METODO,
  METODOS_INSTALACAO,
  DISJUNTORES,
  SECAO_MAX_TOMADA_TUE,
  ELETRODUTO_AREA,
  tipos,
  tipoById,
  metodos,
  metodoById,
  correnteProjeto,
  agrupamentoIdFromN,
  izCabo,
  dimensionar,
  sugerirMateriais,
  sugerirServicos,
  quedaTensao,
  quedaAcumulada,
  eletrodutoPorOcupacao,
  sugerirDivisaoCircuito,
  checarCurtoCircuito,
  checklistDimensionamento,
  memorialTexto,
  memorialAlimentadorTexto,
  validarProjeto,
  cabosDoMetodo,
  fatorDemandaPadrao,
  dimensionarAlimentadorEntrada,
  MATERIAIS,
  ISOLACOES,
  ESQUEMAS_ATERRAMENTO,
  K_CURTO,
  tabelaIz,
  ARRANJOS_AGRUPAMENTO,
  fatorAgrupamentoDetalhado,
  fatorResistividadeSolo,
  secaoPE,
  energiaPassanteDisjuntor,
  verificarI2t,
  verificarSeccionamento,
  u0Circuito,
  fatorK,
  secaoComercialAcima
};
export const NBR5410 = {
  TIPOS,
  FATOR_AGRUPAMENTO,
  FATOR_TEMP,
  CABOS,
  CABOS_BY_METODO,
  METODOS_INSTALACAO,
  DISJUNTORES,
  SECAO_MAX_TOMADA_TUE,
  ELETRODUTO_AREA,
  tipos,
  tipoById,
  metodos,
  metodoById,
  correnteProjeto,
  agrupamentoIdFromN,
  izCabo,
  dimensionar,
  sugerirMateriais,
  sugerirServicos,
  quedaTensao,
  quedaAcumulada,
  eletrodutoPorOcupacao,
  sugerirDivisaoCircuito,
  checarCurtoCircuito,
  checklistDimensionamento,
  memorialTexto,
  memorialAlimentadorTexto,
  validarProjeto,
  cabosDoMetodo,
  fatorDemandaPadrao,
  dimensionarAlimentadorEntrada,
  MATERIAIS,
  ISOLACOES,
  ESQUEMAS_ATERRAMENTO,
  K_CURTO,
  tabelaIz,
  ARRANJOS_AGRUPAMENTO,
  fatorAgrupamentoDetalhado,
  fatorResistividadeSolo,
  secaoPE,
  energiaPassanteDisjuntor,
  verificarI2t,
  verificarSeccionamento,
  u0Circuito
};
