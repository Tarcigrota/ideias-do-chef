import { stripAccents } from './text';

interface Unit {
  pattern: RegExp;
  singular: string;
  plural: string;
  factor: number;
}

const unit = (pattern: string, singular: string, plural: string, factor = 1): Unit => ({
  pattern: new RegExp(`^(${pattern})\\b`),
  singular,
  plural,
  factor,
});

const UNITS: Unit[] = [
  unit('kg|quilos?|quilogramas?', 'g', 'g', 1000),
  unit('g|gr|gramas?', 'g', 'g'),
  unit('ml|mililitros?', 'ml', 'ml'),
  unit('l|litros?', 'ml', 'ml', 1000),
  unit('colher(es)? (de |\\()?sopa', 'colher de sopa', 'colheres de sopa'),
  unit('colher(es)? (de |\\()?cha', 'colher de chá', 'colheres de chá'),
  unit('colher(es)? (de |\\()?sobremesa', 'colher de sobremesa', 'colheres de sobremesa'),
  unit('colher(es)? (de |\\()?cafe', 'colher de café', 'colheres de café'),
  unit('colher(es)?', 'colher', 'colheres'),
  unit('xicaras?', 'xícara', 'xícaras'),
  unit('copos?', 'copo', 'copos'),
  unit('dentes?', 'dente', 'dentes'),
  unit('unidades?|un', 'unidade', 'unidades'),
  unit('macos?', 'maço', 'maços'),
  unit('fatias?', 'fatia', 'fatias'),
  unit('folhas?', 'folha', 'folhas'),
  unit('pitadas?', 'pitada', 'pitadas'),
  unit('latas?', 'lata', 'latas'),
  unit('caixinhas?', 'caixinha', 'caixinhas'),
  unit('pacotes?|pct', 'pacote', 'pacotes'),
  unit('duzias?', 'dúzia', 'dúzias'),
];

const BARE_NUMBER = unit('', 'unidade', 'unidades');
const FRACTIONS: Record<string, string> = { '½': '1/2', '¼': '1/4', '¾': '3/4', '⅓': '1/3', '⅔': '2/3' };
const NUMBER = /^(?:(\d+)\s+(?:e\s+)?)?(\d+)\/(\d+)|^\d[\d.,]*/;

function toNumber(match: RegExpMatchArray): number {
  const [text, whole, top, bottom] = match;
  if (bottom) return Number(whole ?? 0) + Number(top) / Number(bottom);
  // No Brasil o ponto separa milhares: "1.500 g" são 1500 gramas.
  const normalized = /^\d{1,3}(\.\d{3})+$/.test(text) ? text.replace(/\./g, '') : text.replace(',', '.');
  return parseFloat(normalized);
}

function parseQuantity(raw: string): { value: number; unit: Unit } | null {
  const text = stripAccents(raw.replace(/[½¼¾⅓⅔]/g, (symbol) => ` ${FRACTIONS[symbol]}`));
  const match = text.match(NUMBER);
  if (!match) return null;

  const rest = text.slice(match[0].length).trim();
  const found = rest ? UNITS.find((candidate) => candidate.pattern.test(rest)) : BARE_NUMBER;
  return found ? { value: toNumber(match) * found.factor, unit: found } : null;
}

function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

function formatQuantity(value: number, { singular, plural }: Unit): string {
  if (singular === 'g' && value >= 1000) return `${formatNumber(value / 1000)} kg`;
  if (singular === 'ml' && value >= 1000) return `${formatNumber(value / 1000)} L`;
  return `${formatNumber(value)} ${value > 1 ? plural : singular}`;
}

/** Soma o que tem a mesma medida e lista o resto: ["200 g", "300 g", "1 xícara"] vira "500 g + 1 xícara". */
export function sumQuantities(quantities: string[]): string {
  const [first] = quantities;
  if (quantities.length <= 1) return first ?? '';

  const totals = new Map<string, { value: number; unit: Unit }>();
  const unparsed = new Set<string>();

  for (const raw of quantities) {
    const parsed = parseQuantity(raw);
    if (!parsed) {
      unparsed.add(raw.trim());
      continue;
    }
    const current = totals.get(parsed.unit.singular)?.value ?? 0;
    totals.set(parsed.unit.singular, { value: current + parsed.value, unit: parsed.unit });
  }

  const summed = [...totals.values()].map(({ value, unit: total }) => formatQuantity(value, total));
  return [...summed, ...unparsed].join(' + ');
}
