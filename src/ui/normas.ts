/** Aba "Normas" das Calculadoras: formulários genéricos para os módulos de src/domain/normas. */
// @ts-nocheck
import * as N from "../domain/normas";
import { NBR5410 } from "../domain/nbr5410";
import { PDF } from "../pdf/pdf";

const fmt = (v, d = 2) => (Number.isFinite(Number(v)) ? Number(v).toLocaleString("pt-BR", { maximumFractionDigits: d }) : "—");
const opts = (list) => list.map((x) => (typeof x === "object" ? x : { id: String(x), label: String(x) }));

const METODOS = () => opts((NBR5410.metodos ? NBR5410.metodos() : [{ id: "B1", label: "B1" }]).map((m) => ({ id: m.id, label: m.label })));
const MATERIAIS = () => NBR5410.MATERIAIS.map((m) => ({ id: m.id, label: m.label }));
const ISOLACOES = () => NBR5410.ISOLACOES.map((m) => ({ id: m.id, label: m.label }));
const CURVAS = opts(["B", "C", "D"]);

/** Definição dos módulos: campos → cálculo → resumo */
const MODULOS = [
  {
    id: "previsao",
    grupo: "NBR 5410",
    label: "Previsão mínima por cômodo (9.5.2)",
    norma: "NBR 5410:2004 item 9.5.2 — locais de habitação",
    campos: [
      { id: "nome", label: "Cômodo", type: "text", value: "Cozinha" },
      { id: "classe", label: "Classe", type: "select", options: [{ id: "", label: "Automática pelo nome" }, ...N.CLASSES_COMODO], value: "" },
      { id: "area", label: "Área (m²)", value: 12, step: 0.1 },
      { id: "perimetro", label: "Perímetro (m) — 0 estima", value: 14, step: 0.1 },
      { id: "pontosLuz", label: "Pontos de luz previstos", value: 1 },
      { id: "tomadas", label: "Tomadas (TUG) previstas", value: 4 }
    ],
    calc: (v) => {
      const r = N.previsaoComodo({
        nome: v.nome,
        classe: v.classe || undefined,
        area: v.area,
        perimetro: v.perimetro,
        previsto: { pontosLuz: v.pontosLuz, tomadas: v.tomadas }
      });
      return {
        ...r,
        checklist: r.itens,
        avisos: r.perimetroEstimado ? ["Perímetro estimado como 4·√área (cômodo quadrado). Informe o real para mais precisão."] : [],
        resumo: [
          { label: "Classe", value: r.classeLabel },
          { label: "Iluminação mínima", value: `${r.iluminacaoMinVA} VA` },
          { label: "TUG mínimas", value: `${r.tugMin} (${r.tugRegra})` },
          { label: "Potência mínima das TUG", value: `${r.tugMinVA} VA` }
        ]
      };
    }
  },
  {
    id: "entrada",
    grupo: "Concessionária",
    label: "Padrão de entrada EDP ES",
    norma: N.NORMA_EDP,
    campos: [
      { id: "rede", label: "Rede", type: "select", options: N.REDES_EDP, value: "127/220" },
      { id: "cargaDireta", label: "Carga instalada (W) — 0 calcula abaixo", value: 0 },
      { id: "areaConstruidaM2", label: "Área construída (m²)", value: 80 },
      { id: "pontosLuz", label: "Pontos de luz", value: 10 },
      { id: "comodos", label: "Nº de cômodos", value: 7 },
      { id: "tomadasDeclaradas", label: "Tomadas 100 W", value: 0 },
      { id: "tomadasCozinha", label: "Tomadas 600 W (cozinha/serviço)", value: 0 },
      { id: "equipamentosW", label: "Equipamentos (chuveiro, ar…) W", value: 11000 },
      { id: "precisaDuasFases", label: "Tem equipamento 220 V (2 fases)", type: "checkbox", value: true },
      { id: "precisaTresFases", label: "Tem equipamento trifásico", type: "checkbox", value: false },
      { id: "maiorMotorCv", label: "Maior motor (cv)", value: 0, step: 0.5 },
      { id: "motorTrifasico", label: "Motor trifásico", type: "checkbox", value: false },
      { id: "distanciaPosteM", label: "Distância do poste (m)", value: 15 },
      { id: "geracaoKw", label: "Geração solar (kW)", value: 0, step: 0.1 }
    ],
    calc: (v) => {
      const ci = N.cargaInstaladaEDP(v);
      const carga = Number(v.cargaDireta) > 0 ? Number(v.cargaDireta) : ci.totalW;
      const r = N.padraoEntradaEDP({ ...v, cargaInstaladaW: carga, precisaTresFases: v.precisaTresFases || v.motorTrifasico });
      const avisos = [...(r.avisos || [])];
      if (!(Number(v.cargaDireta) > 0) && ci.precisaDeclarar) avisos.push("Área acima de 250 m²: declare a quantidade de tomadas.");
      return {
        ...r,
        avisos,
        resumo: r.tensaoPrimaria
          ? [{ label: "Carga instalada", value: `${fmt(carga / 1000)} kW` }, { label: "Atendimento", value: "Tensão primária (subestação)" }]
          : [
              { label: "Carga instalada", value: `${fmt(carga / 1000)} kW${Number(v.cargaDireta) > 0 ? "" : ` (luz ${ci.luzW} W + tomadas ${ci.tomadasW} W + equip. ${ci.equipamentosW} W)`}` },
              { label: "Categoria", value: `${r.categoria} · ${r.fases === 1 ? "monofásico" : r.fases === 2 ? "bifásico" : "trifásico"}` },
              { label: "Disjuntor", value: `${r.disjuntorA} A ${r.polos}P` },
              { label: "Ramal (Al multiplexado)", value: `${r.ramalAlMm2} mm²` },
              { label: "Condutor de entrada (Cu)", value: `${r.condutorCuMm2} mm²` },
              { label: "Eletroduto", value: r.eletroduto },
              { label: "Aterramento", value: r.terraMm2 ? `Cu nu ${r.terraMm2} mm²` : "Consultar norma" }
            ]
      };
    }
  },
  {
    id: "curto",
    grupo: "NBR 5410",
    label: "Curto-circuito calculado (Icc)",
    norma: "IEC 60909 simplificado · NBR 5410 5.3.5",
    campos: [
      { id: "trafoKva", label: "Transformador (kVA)", type: "select", options: opts([15, 30, 45, 75, 112.5, 150, 225, 300]), value: "75" },
      { id: "zPct", label: "Impedância do trafo Z (%)", value: 3.5, step: 0.1 },
      { id: "tensaoFF", label: "Tensão fase-fase (V)", type: "select", options: opts([220, 380]), value: "220" },
      { id: "sccMvaRede", label: "Potência de curto da MT (MVA)", value: 100 },
      { id: "ramalL", label: "Ramal: comprimento (m)", value: 30 },
      { id: "ramalS", label: "Ramal: seção (mm²)", value: 16 },
      { id: "ramalMat", label: "Ramal: material", type: "select", options: MATERIAIS, value: "al" },
      { id: "alimL", label: "Alimentador: comprimento (m)", value: 15 },
      { id: "alimS", label: "Alimentador: seção (mm²)", value: 16 },
      { id: "circL", label: "Circuito: comprimento (m)", value: 20 },
      { id: "circS", label: "Circuito: seção (mm²)", value: 2.5 },
      { id: "icnKA", label: "Icn dos disjuntores (kA)", value: 3, step: 0.5 }
    ],
    calc: (v) => {
      const r = N.calcularCurto({
        ...v,
        ramal: { L: v.ramalL, S: v.ramalS, material: v.ramalMat },
        alimentador: { L: v.alimL, S: v.alimS, material: "cu" },
        circuito: { L: v.circL, S: v.circS, material: "cu" }
      });
      return {
        ...r,
        nivel: r.avisos.length ? "fail" : "ok",
        resumo: [
          { label: "Icc 3F no trafo", value: `${fmt(r.icc3TrafoKA)} kA` },
          { label: "Icc 3F no padrão", value: `${fmt(r.icc3PadraoKA)} kA` },
          { label: "Icc máximo no QDC", value: `${fmt(r.iccMaxQdcKA)} kA` },
          { label: "Icc mínimo no fim do circuito", value: r.iccMinFimA != null ? `${fmt(r.iccMinFimA, 0)} A` : "—" },
          { label: "Icn mínimo sugerido", value: `${r.icnSugeridoKA} kA` }
        ]
      };
    }
  },
  {
    id: "seletividade",
    grupo: "NBR 5410",
    label: "Seletividade (disjuntores e DR)",
    norma: "NBR 5410 6.3.8 · IEC 60947-2 Anexo A",
    campos: [
      { id: "inMontante", label: "Disjuntor a montante (A)", value: 63 },
      { id: "curvaMontante", label: "Curva montante", type: "select", options: CURVAS, value: "C" },
      { id: "inJusante", label: "Disjuntor a jusante (A)", value: 20 },
      { id: "curvaJusante", label: "Curva jusante", type: "select", options: CURVAS, value: "C" },
      { id: "iccKA", label: "Icc no ponto a jusante (kA)", value: 1.5, step: 0.1 },
      { id: "drMontanteMa", label: "DR montante IΔn (mA) — 0 sem", value: 0 },
      { id: "drMontanteS", label: "DR montante tipo S (retardado)", type: "checkbox", value: false },
      { id: "drJusanteMa", label: "DR jusante IΔn (mA)", value: 30 }
    ],
    calc: (v) => {
      const r = N.verificarSeletividade({ ...v, drJusanteMa: Number(v.drMontanteMa) > 0 ? v.drJusanteMa : 0 });
      return { ...r, resumo: [{ label: "Seletividade amperimétrica até", value: `${fmt(r.limiteSeletividadeA, 0)} A` }] };
    }
  },
  {
    id: "neutro",
    grupo: "NBR 5410",
    label: "Neutro e harmônicas",
    norma: "NBR 5410 6.2.6 / Tabela 48 · IEC 60364-5-52 Anexo E",
    campos: [
      { id: "ib", label: "Corrente de fase Ib (A)", value: 60 },
      { id: "h3Pct", label: "3ª harmônica (%)", value: 20 },
      { id: "metodoId", label: "Método", type: "select", options: METODOS, value: "B1" },
      { id: "material", label: "Material", type: "select", options: MATERIAIS, value: "cu" },
      { id: "isolacao", label: "Isolação", type: "select", options: ISOLACOES, value: "pvc" },
      { id: "equilibrado", label: "Carga equilibrada", type: "checkbox", value: true }
    ],
    calc: (v) => {
      const r = N.dimensionarNeutro(v);
      return {
        ...r,
        nivel: r.h3Pct > 33 ? "warn" : "ok",
        resumo: [
          { label: "Fase", value: `${r.secaoFase} mm²` },
          { label: "Neutro", value: `${r.secaoNeutro} mm²` },
          { label: "Corrente no neutro", value: `${fmt(r.iNeutroA)} A` },
          { label: "Corrente de dimensionamento", value: `${fmt(r.correnteDimensionamentoA)} A` }
        ]
      };
    }
  },
  {
    id: "agrupamento",
    grupo: "NBR 5410",
    label: "Agrupamento (Tabelas 42–45)",
    norma: "NBR 5410 Tabelas 41 a 45",
    campos: [
      {
        id: "arranjo",
        label: "Arranjo",
        type: "select",
        options: [
          ...NBR5410.ARRANJOS_AGRUPAMENTO.map((a) => ({ id: a.id, label: a.label })),
          { id: "enterrado-direto", label: "Cabos diretamente enterrados (D)" },
          { id: "enterrado-duto", label: "Eletrodutos enterrados, 1 cabo por duto (D)" }
        ],
        value: "feixe"
      },
      { id: "nCircuitos", label: "Nº de circuitos agrupados", value: 3 },
      {
        id: "espacamento",
        label: "Espaçamento (enterrados)",
        type: "select",
        options: [
          { id: "nulo", label: "Encostados" },
          { id: "1d", label: "Um diâmetro (diretos)" },
          { id: "0.125", label: "0,125 m (diretos)" },
          { id: "0.25", label: "0,25 m" },
          { id: "0.5", label: "0,5 m" },
          { id: "1.0", label: "1,0 m (dutos)" }
        ],
        value: "nulo"
      },
      { id: "resistividadeSolo", label: "Resistividade térmica do solo (K·m/W)", value: 2.5, step: 0.5 }
    ],
    calc: (v) => {
      const ka = NBR5410.fatorAgrupamentoDetalhado(v);
      const enterrado = String(v.arranjo).startsWith("enterrado");
      const ks = enterrado ? NBR5410.fatorResistividadeSolo(v.resistividadeSolo) : 1;
      return {
        nivel: "ok",
        checklist: [
          { status: "ok", label: "Fator de agrupamento", detail: `ka = ${ka}` },
          ...(enterrado ? [{ status: "ok", label: "Fator de resistividade do solo", detail: `ks = ${ks}` }] : []),
          { status: "ok", label: "Fator combinado", detail: `${fmt(ka * ks, 3)} × fator de temperatura` }
        ],
        avisos: ["Use o mesmo arranjo no campo do dimensionamento NBR 5410 para aplicar automaticamente."],
        resumo: [
          { label: "ka", value: String(ka) },
          { label: "ks (solo)", value: String(ks) }
        ]
      };
    }
  },
  {
    id: "aterramento",
    grupo: "NBR 5410",
    label: "Aterramento e equipotencialização",
    norma: "NBR 5410 6.4 · NBR 15749 · BS 7430",
    campos: [
      { id: "rho", label: "Resistividade do solo (Ω·m)", value: 100 },
      { id: "nHastes", label: "Nº de hastes alinhadas", value: 1 },
      { id: "comprimentoM", label: "Comprimento da haste (m)", value: 2.4, step: 0.1 },
      { id: "diametroMm", label: "Diâmetro (mm)", value: 15.9, step: 0.1 },
      { id: "espacamentoM", label: "Espaçamento entre hastes (m)", value: 3, step: 0.5 },
      { id: "esquema", label: "Esquema", type: "select", options: opts(["TN", "TT", "IT"]), value: "TN" },
      { id: "idnMa", label: "IΔn do DR (mA)", value: 30 },
      { id: "maiorPeMm2", label: "Maior PE da instalação (mm²)", value: 10 }
    ],
    calc: (v) => {
      const r = N.calcularAterramento(v);
      return {
        ...r,
        resumo: [
          { label: "1 haste", value: `${fmt(r.r1Ohm, 1)} Ω` },
          { label: "Conjunto", value: `${fmt(r.rTotalOhm, 1)} Ω` },
          { label: "Equipotencialização principal", value: `${r.equipotencialMm2} mm² Cu` },
          { label: "Condutor de aterramento", value: `${r.condutorAterramentoMm2} mm² Cu` }
        ]
      };
    }
  },
  {
    id: "banheiro",
    grupo: "NBR 5410",
    label: "Banheiro — volumes (9.1)",
    norma: "NBR 5410 9.1 — locais contendo banheira ou chuveiro",
    campos: [
      { id: "distTomadaBoxM", label: "Tomada: distância do box (m)", value: 0.8, step: 0.05 },
      { id: "distInterruptorBoxM", label: "Interruptor: distância do box (m)", value: 1.2, step: 0.05 },
      { id: "distLuminariaBoxM", label: "Luminária: distância do box (m)", value: 1, step: 0.05 },
      { id: "alturaLuminariaM", label: "Luminária: altura (m)", value: 2.6, step: 0.05 },
      { id: "ipLuminaria", label: "Grau IP da luminária", type: "select", options: opts(["IPX0", "IPX4", "IPX5", "IPX7"]), value: "IPX0" },
      { id: "drTodos", label: "DR 30 mA em todos os circuitos do banheiro", type: "checkbox", value: true },
      { id: "chuveiroComPE", label: "Chuveiro com fio terra (PE)", type: "checkbox", value: true },
      { id: "equipotencialLocal", label: "Equipotencialização local", type: "checkbox", value: false }
    ],
    calc: (v) => {
      const r = N.verificarBanheiro(v);
      const nome = (x) => (x === "fora" ? "Fora dos volumes" : `Volume ${x}`);
      return {
        ...r,
        resumo: [
          { label: "Tomada", value: nome(r.volumes.tomada) },
          { label: "Interruptor", value: nome(r.volumes.interruptor) },
          { label: "Luminária", value: nome(r.volumes.luminaria) }
        ]
      };
    }
  },
  {
    id: "motor",
    grupo: "NBR 5410",
    label: "Motor — partida e circuito",
    norma: "NBR 5410 6.5.1 · NBR 17094",
    campos: [
      { id: "potencia", label: "Potência", value: 5, step: 0.5 },
      { id: "unidade", label: "Unidade", type: "select", options: [{ id: "cv", label: "cv" }, { id: "kw", label: "kW" }], value: "cv" },
      { id: "fases", label: "Sistema", type: "select", options: [{ id: "1", label: "Monofásico" }, { id: "3", label: "Trifásico" }], value: "3" },
      { id: "tensaoV", label: "Tensão (V)", value: 220 },
      { id: "rendimento", label: "Rendimento η", value: 0.85, step: 0.01 },
      { id: "fp", label: "cos φ", value: 0.85, step: 0.01 },
      { id: "ipIn", label: "Ip/In (placa)", value: 7, step: 0.5 },
      { id: "partida", label: "Partida", type: "select", options: N.PARTIDAS, value: "direta" },
      { id: "comprimentoM", label: "Comprimento (m)", value: 20 },
      { id: "metodoId", label: "Método", type: "select", options: METODOS, value: "B1" }
    ],
    calc: (v) => {
      const r = N.dimensionarMotor(v);
      return {
        ...r,
        resumo: [
          { label: "Corrente nominal", value: `${fmt(r.inA)} A` },
          { label: "Corrente de partida", value: `${fmt(r.ipA, 0)} A` },
          { label: "Cabo", value: `${r.secao} mm²` },
          { label: "Disjuntor curva D", value: `${r.disjuntor} A` },
          { label: "Queda regime / partida", value: `${fmt(r.quedaRegimePct)}% / ${fmt(r.quedaPartidaPct)}%` }
        ]
      };
    }
  },
  {
    id: "spda",
    grupo: "Outras normas",
    label: "SPDA — para-raios (NBR 5419)",
    norma: "NBR 5419:2015 partes 2 e 3",
    campos: [
      { id: "comprimentoM", label: "Comprimento da edificação (m)", value: 20 },
      { id: "larguraM", label: "Largura (m)", value: 10 },
      { id: "alturaM", label: "Altura (m)", value: 6 },
      { id: "ng", label: "Densidade de descargas Ng (/km²/ano)", value: 5, step: 0.5 },
      { id: "cd", label: "Localização", type: "select", options: N.CD_LOCALIZACAO, value: "0.5" },
      { id: "uso", label: "Uso", type: "select", options: N.USOS_SPDA, value: "residencia" },
      { id: "classe", label: "Classe do SPDA", type: "select", options: [{ id: "", label: "Automática pelo uso" }, ...opts(["I", "II", "III", "IV"])], value: "" }
    ],
    calc: (v) => {
      const r = N.calcularSPDA(v);
      return {
        ...r,
        resumo: [
          { label: "Área de exposição", value: `${fmt(r.adM2, 0)} m²` },
          { label: "Nd", value: `${r.nd.toExponential(2)} /ano` },
          { label: "Classe", value: `${r.classe} (esfera ${r.esferaM} m)` },
          { label: "Descidas", value: String(r.descidas) }
        ]
      };
    }
  },
  {
    id: "fv",
    grupo: "Outras normas",
    label: "Fotovoltaico (NBR 16690)",
    norma: "NBR 16690:2019 · NBR 16149",
    campos: [
      { id: "potenciaModuloW", label: "Módulo: potência (W)", value: 550 },
      { id: "voc", label: "Voc (V)", value: 49.5, step: 0.1 },
      { id: "vmp", label: "Vmp (V)", value: 41.6, step: 0.1 },
      { id: "isc", label: "Isc (A)", value: 13.9, step: 0.1 },
      { id: "imp", label: "Imp (A)", value: 13.2, step: 0.1 },
      { id: "betaVocPct", label: "Coef. Voc (%/°C)", value: -0.27, step: 0.01 },
      { id: "fusivelMaxModulo", label: "Fusível máx. do módulo (A)", value: 25 },
      { id: "modulosPorString", label: "Módulos por string", value: 10 },
      { id: "stringsParalelo", label: "Strings em paralelo por MPPT", value: 1 },
      { id: "tMin", label: "Temperatura mínima (°C)", value: 10 },
      { id: "vmaxInversor", label: "Inversor: Vmáx CC (V)", value: 600 },
      { id: "mpptMin", label: "MPPT mínimo (V)", value: 120 },
      { id: "mpptMax", label: "MPPT máximo (V)", value: 550 },
      { id: "imaxMppt", label: "Imáx por MPPT (A)", value: 16 },
      { id: "iscMaxMppt", label: "Isc máx por MPPT (A)", value: 20 },
      { id: "secaoCC", label: "Cabo CC (mm²)", type: "select", options: opts([4, 6, 10]), value: "6" },
      { id: "comprimentoCCM", label: "Comprimento CC (m, ida)", value: 20 }
    ],
    calc: (v) => {
      const r = N.dimensionarFV(v);
      return {
        ...r,
        resumo: [
          { label: "Potência", value: `${fmt(r.potenciaKwp)} kWp` },
          { label: "Voc máx (frio)", value: `${fmt(r.vocMaxV)} V` },
          { label: "Vmp mín (calor)", value: `${fmt(r.vmpMinV)} V` },
          { label: "Fusível de string", value: r.fusivelA ? `${r.fusivelA} A gPV` : "Dispensável / ver checklist" },
          { label: "Queda CC", value: `${fmt(r.quedaPct)}%` }
        ]
      };
    }
  },
  {
    id: "ve",
    grupo: "Outras normas",
    label: "Recarga de veículo elétrico (NBR 17019)",
    norma: "NBR 17019:2022 · NBR 5410",
    campos: [
      { id: "potenciaKw", label: "Carregador (kW)", type: "select", options: opts([3.7, 7.4, 11, 22]), value: "7.4" },
      { id: "fases", label: "Sistema", type: "select", options: [{ id: "1", label: "Monofásico" }, { id: "3", label: "Trifásico" }], value: "1" },
      { id: "tensaoV", label: "Tensão (V)", value: 220 },
      { id: "comprimentoM", label: "Comprimento (m)", value: 25 },
      { id: "metodoId", label: "Método", type: "select", options: METODOS, value: "B1" },
      { id: "tipoDr", label: "Proteção diferencial", type: "select", options: N.DR_VE, value: "B" },
      { id: "esquema", label: "Esquema de aterramento", type: "select", options: opts(["TN-S", "TN-C-S", "TT", "TN-C"]), value: "TN-S" },
      { id: "externo", label: "Ponto externo", type: "checkbox", value: false },
      { id: "dps", label: "DPS previsto", type: "checkbox", value: true }
    ],
    calc: (v) => {
      const r = N.dimensionarRecargaVE(v);
      return {
        ...r,
        resumo: [
          { label: "Corrente", value: `${fmt(r.ibA)} A` },
          { label: "Disjuntor", value: `${r.disjuntor} A` },
          { label: "Cabo", value: `${r.secao} mm²` },
          { label: "Queda", value: `${fmt(r.quedaPct)}%` }
        ]
      };
    }
  },
  {
    id: "iluminacao",
    grupo: "Outras normas",
    label: "Iluminação — método dos lúmens (8995-1)",
    norma: "NBR ISO/CIE 8995-1:2013",
    campos: [
      { id: "ambiente", label: "Ambiente", type: "select", options: N.ILUMINANCIAS.map((a) => ({ id: a.id, label: `${a.label} — ${a.lux} lx` })), value: "escritorio" },
      { id: "luxAlvo", label: "Iluminância alvo (lx) — 0 usa a tabela", value: 0 },
      { id: "comprimentoM", label: "Comprimento (m)", value: 6, step: 0.1 },
      { id: "larguraM", label: "Largura (m)", value: 5, step: 0.1 },
      { id: "peDireitoM", label: "Pé-direito (m)", value: 2.8, step: 0.05 },
      { id: "planoTrabalhoM", label: "Plano de trabalho (m)", value: 0.75, step: 0.05 },
      { id: "fluxoLuminariaLm", label: "Fluxo da luminária (lm)", value: 3600 },
      { id: "potenciaLuminariaW", label: "Potência da luminária (W)", value: 36 },
      { id: "fm", label: "Fator de manutenção", value: 0.8, step: 0.05 }
    ],
    calc: (v) => {
      const r = N.calcularIluminacao(v);
      return {
        ...r,
        resumo: [
          { label: "Luminárias", value: String(r.n) },
          { label: "Iluminância média", value: `${r.luxReal} lx` },
          { label: "Potência", value: `${r.potenciaW} W` },
          { label: "Índice do recinto / CU", value: `${fmt(r.indiceK)} / ${fmt(r.cu)}` }
        ]
      };
    }
  },
  {
    id: "mt",
    grupo: "Outras normas",
    label: "Média tensão / subestação (NBR 14039)",
    norma: "NBR 14039:2021 · normas EDP ES",
    campos: [
      { id: "demandaKw", label: "Demanda (kW)", value: 150 },
      { id: "fp", label: "Fator de potência", value: 0.92, step: 0.01 },
      { id: "tensaoPrimariaKv", label: "Tensão primária (kV)", type: "select", options: opts([11.4, 13.8, 34.5]), value: "11.4" },
      { id: "tensaoSecundariaV", label: "Tensão secundária (V)", type: "select", options: opts([220, 380]), value: "220" },
      { id: "zPct", label: "Z% do trafo — 0 automático", value: 0, step: 0.1 },
      { id: "reservaPct", label: "Reserva (%)", value: 20 }
    ],
    calc: (v) => {
      const r = N.dimensionarMT(v);
      return {
        ...r,
        resumo: [
          { label: "Transformador", value: `${r.trafoKva} kVA` },
          { label: "Corrente primária", value: `${fmt(r.iPrimariaA)} A` },
          { label: "Corrente secundária", value: `${fmt(r.iSecundariaA, 0)} A` },
          { label: "Icc secundário", value: `${fmt(r.iccSecundarioKA)} kA` },
          { label: "Proteção MT", value: r.disjuntorMT ? "Disjuntor + relé" : `Chave fusível · elo ${r.elo}` }
        ]
      };
    }
  }
];

let moduloAtual = "previsao";
const valoresSalvos = {};

function lerValores(form, mod) {
  const v = {};
  mod.campos.forEach((c) => {
    const el = form.querySelector(`[data-campo="${c.id}"]`);
    if (!el) return;
    if (c.type === "checkbox") v[c.id] = el.checked;
    else if (c.type === "select" || c.type === "text") v[c.id] = el.value;
    else v[c.id] = el.value === "" ? 0 : Number(el.value);
  });
  return v;
}

function campoHtml(c, valor) {
  const val = valor ?? c.value;
  if (c.type === "checkbox") {
    return `<label class="full" style="display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:8px;font-size:.88rem;color:var(--text-muted);cursor:pointer"><input type="checkbox" data-campo="${c.id}" ${val ? "checked" : ""} style="width:auto;margin:0" /> ${c.label}</label>`;
  }
  if (c.type === "select") {
    const list = typeof c.options === "function" ? c.options() : c.options;
    return `<div class="field"><label>${c.label}</label><select data-campo="${c.id}">${list
      .map((o) => `<option value="${o.id}" ${String(o.id) === String(val) ? "selected" : ""}>${o.label}</option>`)
      .join("")}</select></div>`;
  }
  if (c.type === "text") {
    return `<div class="field"><label>${c.label}</label><input data-campo="${c.id}" type="text" value="${String(val).replace(/"/g, "&quot;")}" /></div>`;
  }
  return `<div class="field"><label>${c.label}</label><input data-campo="${c.id}" type="number" step="${c.step ?? 1}" value="${val}" /></div>`;
}

const ICON = { ok: "✓", warn: "!", fail: "✕" };

function resultadoHtml(mod, r) {
  const nivel = r.nivel || (r.checklist?.some((i) => i.status === "fail") ? "fail" : r.checklist?.some((i) => i.status === "warn") ? "warn" : "ok");
  const badge =
    nivel === "ok"
      ? `<span class="badge badge-aprovado">Conforme</span>`
      : nivel === "warn"
        ? `<span class="badge badge-pendente">Atenção</span>`
        : `<span class="badge badge-rejeitado">Revisar</span>`;
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap">
      <h3 style="font-family:var(--display);margin:0">${mod.label}</h3>${badge}
    </div>
    <div class="grid grid-2" style="gap:10px;margin-bottom:12px">
      ${(r.resumo || [])
        .map((x) => `<div class="calc-result" style="margin:0"><div class="label">${x.label}</div><div class="value" style="font-size:1.05rem">${x.value}</div></div>`)
        .join("")}
    </div>
    ${
      r.checklist?.length
        ? `<div class="nbr-checklist">${r.checklist
            .map(
              (i) =>
                `<div class="nbr-check nbr-check-${i.status}"><span>${ICON[i.status] || "•"}</span><div><strong>${i.label}</strong><div class="hint">${i.detail}</div></div></div>`
            )
            .join("")}</div>`
        : ""
    }
    ${
      r.avisos?.length
        ? `<div style="background:rgba(255,193,77,.08);border:1px solid rgba(255,193,77,.25);border-radius:12px;padding:10px 12px;font-size:.82rem;color:var(--warn);margin:12px 0">${r.avisos.map((a) => `• ${a}`).join("<br/>")}</div>`
        : ""
    }
    <p class="hint" style="margin-top:10px">${mod.norma} · Assistente de pré-projeto — confira com a norma vigente e o projeto com ART.</p>
  `;
}

export function renderNormas(box, ctx: any = {}) {
  const grupos = [...new Set(MODULOS.map((m) => m.grupo))];
  const mod = MODULOS.find((m) => m.id === moduloAtual) || MODULOS[0];
  const salvos = valoresSalvos[mod.id] || {};
  box.className = "";
  box.style.maxWidth = "";
  box.innerHTML = `
    <div class="hero-note" style="margin-bottom:16px">
      <div>
        <h3>Verificações normativas</h3>
        <p>Previsão de cargas, padrão EDP ES, curto-circuito, seletividade, neutro, agrupamento, aterramento, banheiro, motores, SPDA, fotovoltaico, recarga de VE, iluminação e média tensão.</p>
        <div class="source-pill">NBR 5410 · 5419 · 16690 · 17019 · 8995-1 · 14039 · EDP ES</div>
      </div>
    </div>
    <div class="field" style="max-width:520px;margin-bottom:14px">
      <label>Verificação</label>
      <select id="normaSel">
        ${grupos
          .map(
            (g) =>
              `<optgroup label="${g}">${MODULOS.filter((m) => m.grupo === g)
                .map((m) => `<option value="${m.id}" ${m.id === mod.id ? "selected" : ""}>${m.label}</option>`)
                .join("")}</optgroup>`
          )
          .join("")}
      </select>
    </div>
    <div class="grid grid-2" style="align-items:start;gap:16px">
      <div class="card">
        <div class="form-grid" id="normaForm">${mod.campos.map((c) => campoHtml(c, salvos[c.id])).join("")}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
          <button class="btn btn-primary" id="normaCalc">Verificar</button>
          <button class="btn btn-secondary" id="normaPdf" disabled>Relatório PDF</button>
        </div>
      </div>
      <div class="card" id="normaOut"><div class="empty"><strong>Resultado</strong>Preencha e clique em Verificar.</div></div>
    </div>
  `;
  const form = box.querySelector("#normaForm");
  let ultimo = null;
  box.querySelector("#normaSel").onchange = (e) => {
    valoresSalvos[mod.id] = lerValores(form, mod);
    moduloAtual = e.target.value;
    renderNormas(box, ctx);
  };
  const calcular = () => {
    const v = lerValores(form, mod);
    valoresSalvos[mod.id] = v;
    try {
      const r = mod.calc(v);
      ultimo = { v, r };
      box.querySelector("#normaOut").innerHTML = resultadoHtml(mod, r);
      box.querySelector("#normaPdf").disabled = false;
    } catch (err) {
      console.error(err);
      box.querySelector("#normaOut").innerHTML = `<div class="empty"><strong>Erro no cálculo</strong>${String(err?.message || err)}</div>`;
    }
  };
  box.querySelector("#normaCalc").onclick = calcular;
  box.querySelector("#normaPdf").onclick = () => {
    if (!ultimo) return;
    const entradas = mod.campos.map((c) => {
      let val = ultimo.v[c.id];
      if (c.type === "checkbox") val = val ? "Sim" : "Não";
      if (c.type === "select") {
        const list = typeof c.options === "function" ? c.options() : c.options;
        val = list.find((o) => String(o.id) === String(val))?.label ?? val;
      }
      return { label: c.label, value: String(val) };
    });
    try {
      PDF.normaRelatorio(
        { id: mod.id, titulo: mod.label, norma: mod.norma, entradas, resumo: ultimo.r.resumo, checklist: ultimo.r.checklist, avisos: ultimo.r.avisos },
        typeof ctx.empresa === "function" ? ctx.empresa() : ctx.empresa
      );
    } catch (err) {
      console.error(err);
      ctx.toast?.("Erro ao gerar PDF", "error");
    }
  };
  if (valoresSalvos[mod.id]) calcular();
}

export { MODULOS as MODULOS_NORMAS };
