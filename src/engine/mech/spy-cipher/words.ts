// Words of the secret messages: concrete, cheerful, and early readers know them.
const list = (text: string): readonly string[] => text.trim().split(/\s+/);

export const WORDS3 = list(`
  CAT DOG SUN HAT BUS BED CUP PIG COW HEN FOX BEE ANT EGG PIE JAM KEY MAP BOX BAG
  TOY CAR VAN JET OWL BAT NUT LEG EAR TEN RED SEA SKY ICE LOG PEN ZOO NET FAN TUB`);

export const WORDS4 = list(`
  FISH DUCK FROG BEAR LION GOAT BIRD MOON STAR TREE LEAF RAIN SNOW BOAT SHIP BIKE
  DOOR LAMP BOOK BALL KITE DRUM CAKE MILK CORN PEAR PLUM SHOE SOCK COAT RING HAND
  FOOT NOSE KING FIVE BLUE GOLD ROCK SAND POND NEST ROPE TENT DESK GIFT`);

export const WORDS5 = list(`
  APPLE BREAD GRAPE LEMON PIZZA TIGER ZEBRA HORSE MOUSE SHEEP PANDA WHALE TRAIN TRUCK
  PLANE HOUSE CHAIR TABLE CLOCK SPOON PLATE WATER RIVER BEACH CLOUD GRASS PLANT ROBOT
  CROWN SHIRT GREEN MUSIC PIANO EARTH NIGHT SMILE`);

/** Two-word messages, up to eight letters. */
export const PAIRS = [
  "RED HAT", "BIG DOG", "HOT PIE", "WET CAT", "OLD BUS", "TEN EGGS", "RED KITE", "BIG BEAR", "OLD BOAT", "HOT CORN",
  "OLD SOCK", "RED CAKE", "RED DOOR", "OLD KEY", "TWO BEES", "BIG TREE", "RED HEN", "NEW BIKE", "ODD SOCK", "BIG SHIP",
  "BLUE BALL", "GOOD FOOD", "COOL POOL", "TREE NEST",
] as const;

/** Words that turn into another real word when read from the end: too tricky for a backwards code. */
const REVERSIBLE = new Set(["STAR", "DOOR"]);

export const BACKWARDS = [...WORDS4, ...WORDS5].filter((word) => !REVERSIBLE.has(word));

export const ALL_WORDS: ReadonlySet<string> = new Set([...WORDS3, ...WORDS4, ...WORDS5, ...PAIRS]);
