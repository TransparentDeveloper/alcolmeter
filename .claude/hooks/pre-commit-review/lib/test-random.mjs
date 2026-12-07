// 테스트용 시드 고정 난수(mulberry32). 같은 시드면 같은 입력을 만든다.
export function random(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min, max) => min + Math.floor(next() * (max - min + 1));
  const pick = (items) => items[int(0, items.length - 1)];
  const text = (alphabet, min, max) =>
    Array.from({ length: int(min, max) }, () => pick(alphabet)).join("");
  return { int, pick, text };
}
