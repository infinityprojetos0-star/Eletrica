/** Previsão mínima de cargas — NBR 5410 item 9.5.2 (locais de habitação). */

export const CLASSES_COMODO = [
  { id: "banheiro", label: "Banheiro / lavabo" },
  { id: "molhado", label: "Cozinha / copa / área de serviço / lavanderia" },
  { id: "varanda", label: "Varanda / sacada" },
  { id: "social", label: "Sala / dormitório" },
  { id: "demais", label: "Demais cômodos (hall, corredor, closet…)" }
];

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Classifica o cômodo pelo nome (ou preset do pré-projeto). */
export function classificarComodo(nome: any = "", presetId: any = "") {
  const n = `${norm(nome)} ${norm(presetId)}`;
  if (/banh|lavabo|\bwc\b|sanit/.test(n)) return "banheiro";
  if (/cozinh|copa|servic|lavand|\barea\b/.test(n)) return "molhado";
  if (/varand|sacad|terraco|alpendre/.test(n)) return "varanda";
  if (/sala|quarto|dorm|suite|escritorio|estar|jantar/.test(n)) return "social";
  return "demais";
}

/** Carga mínima de iluminação (VA): 100 VA até 6 m² + 60 VA a cada 4 m² inteiros. */
export function iluminacaoMinimaVA(areaM2) {
  const A = Math.max(0, Number(areaM2) || 0);
  if (A <= 6) return 100;
  return 100 + Math.floor((A - 6) / 4 + 1e-9) * 60;
}

/** Quantidade mínima de TUG por classe (perímetro em m). */
export function tugMinimas(classe, areaM2, perimetroM) {
  const A = Math.max(0, Number(areaM2) || 0);
  const P = Math.max(0, Number(perimetroM) || 0);
  switch (classe) {
    case "banheiro":
      return { qtd: 1, regra: "1 tomada junto ao lavatório (≥ 60 cm do box)" };
    case "molhado":
      return {
        qtd: Math.max(1, Math.ceil(P / 3.5 - 1e-9)),
        regra: "1 a cada 3,5 m (ou fração) de perímetro · ≥ 2 acima da bancada da pia"
      };
    case "varanda":
      return { qtd: 1, regra: "Pelo menos 1 tomada" };
    case "social":
      return {
        qtd: Math.max(1, Math.ceil(P / 5 - 1e-9)),
        regra: "1 a cada 5 m (ou fração) de perímetro, bem distribuídas"
      };
    default:
      if (A <= 6) return { qtd: 1, regra: "Área ≤ 6 m²: pelo menos 1 tomada" };
      return {
        qtd: Math.max(1, Math.ceil(P / 5 - 1e-9)),
        regra: "Área > 6 m²: 1 a cada 5 m (ou fração) de perímetro"
      };
  }
}

/**
 * Potência mínima das TUG (VA).
 * Banheiro/cozinha/copa/serviço/lavanderia: 600 VA nas 3 primeiras e 100 VA nas demais;
 * com mais de 6 tomadas: 600 VA nas 2 primeiras. Demais cômodos: 100 VA cada.
 */
export function potenciaTugVA(classe, qtd) {
  const n = Math.max(0, Math.round(Number(qtd) || 0));
  if (classe === "banheiro" || classe === "molhado") {
    const fortes = n > 6 ? 2 : Math.min(3, n);
    return fortes * 600 + (n - fortes) * 100;
  }
  return n * 100;
}

/**
 * Previsão mínima de um cômodo e comparação com o que foi previsto.
 * previsto: { pontosLuz, tomadas } (opcional)
 */
export function previsaoComodo(input: any = {}) {
  const area = Math.max(0, Number(input.area) || 0);
  const perimetro =
    Number(input.perimetro) > 0 ? Number(input.perimetro) : area > 0 ? 4 * Math.sqrt(area) : 0;
  const classe = input.classe || classificarComodo(input.nome, input.presetId);
  const tug = tugMinimas(classe, area, perimetro);
  const ilumVA = iluminacaoMinimaVA(area);
  const prev = input.previsto || {};
  const pontosLuz = prev.pontosLuz != null ? Number(prev.pontosLuz) || 0 : null;
  const tomadas = prev.tomadas != null ? Number(prev.tomadas) || 0 : null;
  const tugVAmin = potenciaTugVA(classe, Math.max(tug.qtd, tomadas || 0));
  const itens = [];
  if (pontosLuz != null) {
    itens.push({
      status: pontosLuz >= 1 ? "ok" : "fail",
      label: "Ponto de luz no teto",
      detail: `${pontosLuz} previsto(s) · mínimo 1 (${ilumVA} VA)`
    });
  }
  if (tomadas != null) {
    itens.push({
      status: tomadas >= tug.qtd ? "ok" : "fail",
      label: "Tomadas de uso geral",
      detail: `${tomadas} prevista(s) · mínimo ${tug.qtd} — ${tug.regra}`
    });
  }
  return {
    nome: input.nome || "Cômodo",
    classe,
    classeLabel: CLASSES_COMODO.find((c) => c.id === classe)?.label || classe,
    area: Math.round(area * 100) / 100,
    perimetro: Math.round(perimetro * 100) / 100,
    perimetroEstimado: !(Number(input.perimetro) > 0),
    iluminacaoMinVA: ilumVA,
    tugMin: tug.qtd,
    tugRegra: tug.regra,
    tugMinVA: tugVAmin,
    previsto: { pontosLuz, tomadas },
    ok: itens.every((i) => i.status === "ok"),
    itens
  };
}

/** Pontos dentro do retângulo do cômodo (projeto elétrico). */
function pontoNoComodo(p, r) {
  return p.x >= r.x - 1e-6 && p.x <= r.x + r.w + 1e-6 && p.y >= r.y - 1e-6 && p.y <= r.y + r.h + 1e-6;
}

/** Previsão mínima para todos os cômodos da planta do projeto elétrico. */
export function previsaoProjeto(projeto: any = {}) {
  const rooms = Array.isArray(projeto.rooms) ? projeto.rooms : [];
  const points = Array.isArray(projeto.points) ? projeto.points : [];
  const comodos = rooms.map((r) => {
    const dentro = points.filter((p) => pontoNoComodo(p, r));
    const pontosLuz = dentro.filter((p) => p.tipo === "lampada").length;
    const tomadas = dentro.reduce((s, p) => {
      if (p.tipo === "tomada") {
        if (Array.isArray(p.modulosConfig) && p.modulosConfig.length) {
          return s + p.modulosConfig.filter((m) => m.usoCircuito !== "tue" && !m.usoTue).length;
        }
        if (p.usoCircuito === "tue") return s;
        return s + (p.modulos === "dupla" ? 2 : p.modulos === "tripla" ? 3 : 1);
      }
      if (p.tipo === "conjugado") return s + 1;
      return s;
    }, 0);
    return previsaoComodo({
      nome: r.nome,
      area: (Number(r.w) || 0) * (Number(r.h) || 0),
      perimetro: 2 * ((Number(r.w) || 0) + (Number(r.h) || 0)),
      previsto: { pontosLuz, tomadas }
    });
  });
  const totalIlumVA = comodos.reduce((s, c) => s + c.iluminacaoMinVA, 0);
  const totalTugVA = comodos.reduce((s, c) => s + c.tugMinVA, 0);
  const pendentes = comodos.filter((c) => !c.ok);
  return {
    comodos,
    totalIlumVA,
    totalTugVA,
    ok: pendentes.length === 0,
    avisos: pendentes.map(
      (c) =>
        `${c.nome}: ${c.itens
          .filter((i) => i.status !== "ok")
          .map((i) => i.detail)
          .join(" · ")} (NBR 5410 9.5.2)`
    )
  };
}
