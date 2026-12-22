const NAMED = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " };

// بتحوّل رموز زي &#x27; و &amp; لحروفها الحقيقية.
export function decodeEntities(text) {
  return String(text || "").replace(
    /&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g,
    (match, code) => {
      if (code[0] === "#") {
        const value =
          code[1].toLowerCase() === "x"
            ? parseInt(code.slice(2), 16)
            : parseInt(code.slice(1), 10);
        return Number.isFinite(value) && value > 0 && value < 0x110000
          ? String.fromCodePoint(value)
          : match;
      }
      return NAMED[code.toLowerCase()] ?? match;
    }
  );
}
