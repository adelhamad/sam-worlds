// Colours of the drawn 2D printer and its prints. Flat fills with a darker
// partner for the thick bottom edge. Cyan stays out: it means "tap me".
export const INK = {
  metal: "#d5ddf6", metalMid: "#9aa7d3", metalDeep: "#6675a8",
  frame: "#4a5a96", frameDeep: "#33407a", frameLight: "#6376b8",
  dark: "#1c2650", darker: "#121a3a",
  hot: "#ff9f43", hotDeep: "#d9731a", glow: "#ffd166",
  brass: "#f2c14e", brassDeep: "#b98a24",
  plate: "#39457c", plateDeep: "#232c58", plateLight: "#5a69ab",
  post: "#dfe6fb", postDeep: "#a4b1dc",
};

/** Filament colours: [plastic, its shade, its shine]. */
export type Plastic = readonly [string, string, string];
export const PLASTICS: Plastic[] = [
  ["#ff7a59", "#c94d30", "#ffb39e"],
  ["#5fd68b", "#33a05f", "#b0f3c8"],
  ["#b794ff", "#8560d8", "#dccbff"],
  ["#ffcb52", "#cf9420", "#ffe7a6"],
  ["#6ea8ff", "#3f76cf", "#bcd7ff"],
  ["#ff8fb1", "#cf5a80", "#ffc8d9"],
];

/** The same puzzle always gets the same colour. */
export function plasticFor(key: string): Plastic {
  let sum = 7;
  for (let i = 0; i < key.length; i++) sum = (sum * 31 + key.charCodeAt(i)) % 9973;
  return PLASTICS[sum % PLASTICS.length];
}
