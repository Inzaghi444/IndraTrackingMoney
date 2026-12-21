/**
 * Parser query pencarian transaksi yang cerdas.
 *
 * Contoh:
 *   "grab"            → { text: "grab" }
 *   ">100000"         → { minAmount: 100000 }
 *   "<50rb"           → { maxAmount: 50000 }
 *   "100rb"           → { minAmount: 100000, maxAmount: 100000 }
 *   "1jt"             → { minAmount: 1000000, maxAmount: 1000000 }
 *   "grab >50rb"      → { text: "grab", minAmount: 50000 }
 */

export type ParsedSearch = {
  text?: string;
  minAmount?: number;
  maxAmount?: number;
};

const AMOUNT_RE = /^(>=|<=|>|<|=)?\s*(?:rp\.?\s*)?([\d.,]+)\s*(rb|ribu|k|jt|juta|m|miliar|b)?$/i;

function parseAmountToken(token: string): { op: string; value: number } | null {
  const m = AMOUNT_RE.exec(token);
  if (!m) return null;

  const [, op = '=', raw, suffix] = m;

  // Normalisasi angka ala Indonesia:
  // "1.500.000" → 1500000 ; "1,5" → 1.5 ; "1,5jt" → 1.5 (dikali 1jt)
  let numStr = raw;
  if (numStr.includes(',') && numStr.includes('.')) {
    numStr = numStr.replace(/\./g, '').replace(',', '.');
  } else if (numStr.includes(',')) {
    numStr = numStr.replace(',', '.');
  } else if (numStr.includes('.') && /^\d{1,3}(\.\d{3})+$/.test(numStr)) {
    numStr = numStr.replace(/\./g, '');
  }

  let value = Number(numStr);
  if (!Number.isFinite(value) || value <= 0) return null;

  switch ((suffix ?? '').toLowerCase()) {
    case 'rb':
    case 'ribu':
    case 'k':
      value *= 1_000;
      break;
    case 'jt':
    case 'juta':
      value *= 1_000_000;
      break;
    case 'm':
    case 'miliar':
    case 'b':
      value *= 1_000_000_000;
      break;
  }

  return { op, value: Math.round(value) };
}

/**
 * Pisahkan query menjadi kata kunci teks + batas nominal.
 * Nominal hanya dikenali bila token-nya punya penanda jelas
 * (operator atau suffix) agar "2025" tidak dianggap nominal.
 */
export function parseSearch(raw: string): ParsedSearch {
  const trimmed = raw.trim();
  if (!trimmed) return {};

  // Gabungkan token yang terpisah spasi padahal satu nominal:
  //   "> 100rb" → ">100rb" ; "Rp 25.000" → "Rp25.000" ; "25 rb" → "25rb" ; "1,5 jt" → "1,5jt"
  const rawTokens = trimmed.split(/\s+/);
  const tokens: string[] = [];
  for (let i = 0; i < rawTokens.length; i++) {
    let cur = rawTokens[i];

    // Operator yang berdiri sendiri menempel ke token berikutnya.
    if (/^(?:[<>]=?|=)$/.test(cur) && rawTokens[i + 1]) {
      cur += rawTokens[i + 1];
      i++;
    } else if (cur.toLowerCase() === 'rp' && rawTokens[i + 1] && /^[\d.,]+/.test(rawTokens[i + 1])) {
      cur += rawTokens[i + 1];
      i++;
    }

    // Suffix yang berdiri sendiri menempel ke angka sebelumnya.
    const next = rawTokens[i + 1];
    if (next && /^(?:rb|ribu|k|jt|juta|m|miliar|b)$/i.test(next) && /[\d.,]/.test(cur)) {
      cur += next;
      i++;
    }

    tokens.push(cur);
  }

  const textTokens: string[] = [];
  let minAmount: number | undefined;
  let maxAmount: number | undefined;

  for (const token of tokens) {
    const hasMarker =
      /^[<>]=?|=/.test(token) ||
      /^rp\.?/i.test(token) ||
      /(rb|ribu|k|jt|juta|miliar|b)$/i.test(token);
    const parsed = hasMarker ? parseAmountToken(token) : null;

    if (!parsed) {
      textTokens.push(token);
      continue;
    }

    const { op, value } = parsed;
    if (op === '>' || op === '>=') minAmount = Math.max(minAmount ?? 0, value);
    else if (op === '<' || op === '<=') maxAmount = Math.min(maxAmount ?? Infinity, value);
    else {
      // '=' atau tanpa operator: anggap batas bawah untuk rentang longgar
      minAmount = Math.max(minAmount ?? 0, value);
      maxAmount = Math.min(maxAmount ?? Infinity, value);
    }
  }

  return {
    ...(textTokens.length > 0 ? { text: textTokens.join(' ') } : {}),
    ...(minAmount !== undefined && minAmount > 0 ? { minAmount } : {}),
    ...(maxAmount !== undefined && Number.isFinite(maxAmount) ? { maxAmount } : {}),
  };
}
