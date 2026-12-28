import { decode, encode, genome, render } from "novatars";

export function createAvatarCode(seed: string) {
  return encode(genome({ seed }));
}

export function renderAvatar(code: string) {
  return render(decode(code), { fit: "contain" });
}

export function isSafeSvg(markup: string) {
  const trimmed = markup.trim();
  if (!/^<svg[\s>]/i.test(trimmed) || !/<\/svg>$/i.test(trimmed)) {
    return false;
  }
  return !/<script\b|<foreignObject\b|\bon[a-z]+\s*=|javascript:/i.test(
    trimmed,
  );
}
