// Every word of the spy-safe puzzle ("crack the safe").
const ORDER = ["first", "second", "third", "fourth"];

/** "first", "second" … and "last" for the dial at the end. */
const place = (pos: number, dials: number) => (pos === dials - 1 ? "last" : ORDER[pos]);

const rangeWords = (digits: number[]) => {
  const run = digits.every((digit, i) => i === 0 || digit === digits[i - 1] + 1);
  return run ? `Digits ${digits[0]} to ${digits[digits.length - 1]}.` : `Digits ${digits.join(" ")}.`;
};

export const SPYSAFE = {
  prompt: "Which code fits every try?",
  promptFacts: "Which code fits every clue?",
  hint: "Green stays. Amber moves to another dial. Grey is out.",
  hintFacts: "Use the colours first. Then check the number clues.",
  noteTitle: "Old tries",
  digits: rangeWords,
  noRepeat: "No digit twice.",
  legend: { hit: "Right place", near: "Other place", none: "Not in code" },
  facts: {
    even: (pos: number, dials: number) => `The ${place(pos, dials)} digit is even.`,
    odd: (pos: number, dials: number) => `The ${place(pos, dials)} digit is odd.`,
    sum: (total: number) => `The digits add up to ${total}.`,
    bigger: (a: number, b: number, dials: number) => `The ${place(a, dials)} digit beats the ${place(b, dials)}.`,
  },
  aria: {
    note: "Old tries and what they tell you",
    safe: "The safe",
    dial: (n: number) => `Dial ${n}`,
    up: (n: number) => `Dial ${n}: next digit`,
    down: (n: number) => `Dial ${n}: digit before`,
    tryRow: (n: number, parts: string[]) => `Try ${n}: ${parts.join(", ")}`,
    code: (digits: number[]) => `The code is ${digits.join(" ")}`,
  },
  demo: {
    look: "Here is an old try.",
    greenStays: (digit: number) => `${digit} is green. It stays!`,
    greyOut: (digit: number) => `${digit} is grey. It is out!`,
    amberMoves: (digit: number) => `${digit} is amber. Move it over!`,
    open: "It fits! Open up!",
    yourTurn: "You turn the dials!",
  },
};
