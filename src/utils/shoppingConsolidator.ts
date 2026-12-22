export interface IngredientItem {
  id: string;
  name: string;
  amount: string;
  recipesCount: number;
  recipesUsedIn: string[];
  isBasic?: boolean;
  isManual?: boolean;
  checked?: boolean;
}

// Set of basic kitchen staples
const BASIC_STAPLES = [
  'sal',
  'sal refinado',
  'sal grosso',
  'pimenta',
  'pimenta-do-reino',
  'pimenta do reino',
  'óleo',
  'oleo',
  'óleo vegetal',
  'óleo de soja',
  'óleo de milho',
  'azeite',
  'azeite de oliva',
  'alho',
  'dente de alho',
  'vinagre',
  'açúcar',
  'acucar',
  'manteiga',
  'orégano',
  'oregano',
];

// Helper to remove accents for matching
export function stripAccents(str: string): string {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

// Recognize equivalent names while preserving distinct items
// E.g.: "tomate", "tomates", "tomate maduro", "tomate picado" -> "Tomate"
// BUT: "queijo muçarela" !== "queijo parmesão", "creme de leite" !== "leite"
export function normalizeIngredientName(raw: string): { key: string; displayName: string } {
  const clean = raw.trim();
  const lower = clean.toLowerCase();
  const normalized = stripAccents(lower);

  // Specific phrases that should remain distinct
  const specificPhrases = [
    'queijo mucarela',
    'queijo mussarela',
    'queijo parmesao',
    'queijo prato',
    'queijo minas',
    'queijo coalho',
    'queijo provolone',
    'creme de leite',
    'leite condensado',
    'leite de coco',
    'leite em po',
    'leite integral',
    'leite desnatado',
    'farinha de trigo',
    'farinha de rosca',
    'farinha de mandioca',
    'peito de frango',
    'coxa de frango',
    'sobrecoxa de frango',
    'carne moida',
    'arroz branco',
    'arroz integral',
    'molho de tomate',
    'extrato de tomate',
  ];

  for (const phrase of specificPhrases) {
    if (normalized.includes(phrase)) {
      // Capitalize nicely
      const capName = clean
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
      return { key: phrase, displayName: capName };
    }
  }

  // Remove common generic descriptors/preparations
  let simplified = normalized
    .replace(/\b(maduro|maduros|madura|maduras)\b/g, '')
    .replace(/\b(fresco|frescos|fresca|frescas)\b/g, '')
    .replace(/\b(picado|picados|picada|picadas)\b/g, '')
    .replace(/\b(ralado|ralados|ralada|raladas)\b/g, '')
    .replace(/\b(amassado|amassados|amassada|amassadas)\b/g, '')
    .replace(/\b(cozido|cozidos|cozida|cozidas)\b/g, '')
    .replace(/\b(em tiras|em cubos|em rodelas|em fatias)\b/g, '')
    .replace(/\b(dentes? de|cabecas? de|folhas? de|unidades? de)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Basic lemmatization / singularization in Portuguese
  if (simplified.endsWith('es') && simplified.length > 4) {
    // tomates -> tomate
    simplified = simplified.slice(0, -1);
  } else if (simplified.endsWith('s') && !simplified.endsWith('is') && !simplified.endsWith('os') && simplified.length > 3) {
    // cenouras -> cenoura
    simplified = simplified.slice(0, -1);
  } else if (simplified.endsWith('os') && simplified.length > 4) {
    // ovos -> ovo
    simplified = simplified.slice(0, -1);
  }

  // Nicely format the display name
  const words = clean.split(' ').filter(Boolean);
  const baseWord = words[0] ? words[0].charAt(0).toUpperCase() + words[0].slice(1).toLowerCase() : clean;

  return {
    key: simplified || normalized,
    displayName: baseWord,
  };
}

// Check if an ingredient is a basic staple
export function isBasicStaple(name: string): boolean {
  const norm = stripAccents(name);
  return BASIC_STAPLES.some((staple) => norm.includes(staple) || staple.includes(norm));
}

// Check if user's original input string covers this ingredient
export function isItemInUserInput(ingredientName: string, userInput: string): boolean {
  if (!userInput) return false;
  const userTokens = userInput
    .split(/[\n,;]+/)
    .map((s) => stripAccents(s.trim()))
    .filter(Boolean);

  const ingNorm = stripAccents(ingredientName);

  for (const token of userTokens) {
    if (token.length >= 3) {
      if (ingNorm.includes(token) || token.includes(ingNorm)) {
        return true;
      }
    }
  }
  return false;
}

// Unit parser and safe adder
interface ParsedQty {
  value: number;
  unit: string;
}

export function parseQuantity(rawQty: string): ParsedQty | null {
  if (!rawQty) return null;
  const trimmed = rawQty.trim().toLowerCase();

  // 450 g, 200g, 1.5 kg, 1,5kg
  const weightMatch = trimmed.match(/^([\d.,]+)\s*(kg|quilogramas?|quilos?|g|gramas?)\b/);
  if (weightMatch) {
    let num = parseFloat(weightMatch[1].replace(',', '.'));
    const unit = weightMatch[2];
    if (unit.startsWith('k')) {
      num *= 1000;
    }
    return { value: num, unit: 'g' };
  }

  // 500 ml, 1 l, 1.5 L
  const volumeMatch = trimmed.match(/^([\d.,]+)\s*(l|litros?|ml|mililitros?)\b/);
  if (volumeMatch) {
    let num = parseFloat(volumeMatch[1].replace(',', '.'));
    const unit = volumeMatch[2];
    if (unit === 'l' || unit.startsWith('litro')) {
      num *= 1000;
    }
    return { value: num, unit: 'ml' };
  }

  // 2 colheres, 3 xícaras, 1 lata, 4 dentes, 3 unidades
  const countMatch = trimmed.match(/^([\d.,]+)\s*(colheres?|xicaras?|xícaras?|latas?|dentes?|unidades?|un|pct|pacotes?|dúzias?|duzias?)\b/);
  if (countMatch) {
    const num = parseFloat(countMatch[1].replace(',', '.'));
    const unit = countMatch[2];
    let normalizedUnit = unit;
    if (unit.startsWith('colher')) normalizedUnit = 'colheres';
    else if (unit.startsWith('xic') || unit.startsWith('xíc')) normalizedUnit = 'xícaras';
    else if (unit.startsWith('lata')) normalizedUnit = 'latas';
    else if (unit.startsWith('dente')) normalizedUnit = 'dentes';
    else if (unit.startsWith('un')) normalizedUnit = 'un';
    else if (unit.startsWith('pacote') || unit === 'pct') normalizedUnit = 'pacotes';
    else if (unit.startsWith('duzia') || unit.startsWith('dúzia')) normalizedUnit = 'dúzias';

    return { value: num, unit: normalizedUnit };
  }

  // Pure integer / number at beginning (e.g. "2 tomates", "3")
  const simpleNumMatch = trimmed.match(/^([\d.,]+)\b/);
  if (simpleNumMatch && !isNaN(parseFloat(simpleNumMatch[1].replace(',', '.')))) {
    return { value: parseFloat(simpleNumMatch[1].replace(',', '.')), unit: 'un' };
  }

  return null;
}

export function formatSummedQuantity(total: number, unit: string): string {
  if (unit === 'g') {
    if (total >= 1000) {
      const kg = total / 1000;
      return `${kg % 1 === 0 ? kg.toFixed(0) : kg.toFixed(1).replace('.', ',')} kg`;
    }
    return `${Math.round(total)} g`;
  }

  if (unit === 'ml') {
    if (total >= 1000) {
      const l = total / 1000;
      return `${l % 1 === 0 ? l.toFixed(0) : l.toFixed(1).replace('.', ',')} L`;
    }
    return `${Math.round(total)} ml`;
  }

  return `${total % 1 === 0 ? total.toFixed(0) : total.toFixed(1).replace('.', ',')} ${unit}`;
}

export function consolidateQuantities(quantities: string[]): string {
  if (quantities.length === 0) return '1 porção';
  if (quantities.length === 1) return quantities[0];

  // Try to parse all quantities
  const parsed = quantities.map(parseQuantity);
  const allParsed = parsed.every((p) => p !== null);

  if (allParsed && parsed.length > 0) {
    const firstUnit = parsed[0]!.unit;
    const sameUnit = parsed.every((p) => p!.unit === firstUnit);

    if (sameUnit) {
      const total = parsed.reduce((sum, p) => sum + p!.value, 0);
      return formatSummedQuantity(total, firstUnit);
    }
  }

  // If we can't sum safely (e.g. "a gosto" or mixed units like "200 g" and "1 xícara"):
  // deduplicate and list
  const unique = Array.from(new Set(quantities.filter(Boolean)));
  if (unique.length === 1) return unique[0];
  return unique.join(' + ');
}
