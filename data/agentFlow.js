/**
 * Ask Foodly, the AI agent in the Foodly backend (Python, FastAPI, LangGraph).
 * The steps and examples follow the real graph (app/agent/graph.py), its rules
 * (app/rules/rules.yaml) and its tests (tests/api/test_assistant.py).
 */

/** Each step of the agent. `grid` is its place on the board: column, row. `ai` marks the steps that call the AI model. */
export const agentNodes = {
  shopper: { label: "Shopper", tag: "Foodly app", grid: [0, 0] },
  understand: { label: "Understand", tag: "AI model", ai: true, grid: [1, 0] },
  gate: { label: "Rules", tag: "No AI", grid: [2, 0] },
  recipe: { label: "Recipe", tag: "MySQL or AI", ai: true, grid: [3, 0] },
  price: { label: "Price", tag: "MySQL", grid: [4, 0] },
  compose: { label: "Reply", tag: "AI model", ai: true, grid: [5, 0] },
  clarify: { label: "Ask back", tag: "AI model", ai: true, grid: [3, 1] },
  smalltalk: { label: "Small talk", tag: "AI model", ai: true, grid: [3, -1] },
  followup: { label: "Follow-up", tag: "Python", grid: [2, -1] },
};

/** Connections between steps. `bend` is a grid point the line curves through. */
export const agentEdges = [
  ["shopper", "understand"],
  ["understand", "gate"],
  ["gate", "recipe"],
  ["recipe", "price"],
  ["price", "compose"],
  ["gate", "clarify", [3, 0]],
  ["gate", "smalltalk", [3, 0]],
  ["shopper", "followup", [0, -1]],
  ["followup", "gate"],
];

export const agentStack = ["Python", "FastAPI", "LangGraph", "OpenAI or Ollama", "Embeddings", "MySQL"];

export const agentExamples = [
  {
    question: "Jeg vil lage fårikål til 4",
    short: "Fårikål for 4, in Norwegian",
    path: ["shopper", "understand", "gate", "recipe", "price", "compose"],
    trace: [
      "The message comes in from the app.",
      "Reads it as a recipe request: fårikål, for 4 people, written in Norwegian.",
      "The dish and the number of people are known, so there is nothing to ask.",
      "Fårikål is in Foodly's recipe collection, so its 8 ingredients come straight from MySQL, with no AI call.",
      "Finds nearby prices and stock for every item and ranks the stores. The best one has all 8.",
      "Writes one sentence in Norwegian above the recipe card.",
    ],
    reply: {
      card: { title: "Fårikål", meta: "4 personer · 8 ingredienser · Inneholder melk" },
      chips: ["Slik lager du den", "Billigere alternativ", "Tilbehør"],
    },
    calls: 2,
  },
  {
    question: "Chicken karahi for 4",
    short: "A dish it doesn't have",
    path: ["shopper", "understand", "gate", "recipe", "price", "compose"],
    trace: [
      "The message comes in from the app.",
      "Reads it as a recipe request: chicken karahi, Pakistani, for 4 people, in English.",
      "Nothing is missing, so it goes straight to the recipe.",
      "Not in the collection, so the AI drafts the ingredients. Each one is matched to a real product: exact name first, then aliases, then embeddings.",
      "Prices the matched products. An ingredient with no match stays on the card as unavailable, with its allergens marked unchecked.",
      "Writes one sentence above the recipe card.",
    ],
    reply: {
      card: { title: "Chicken Karahi", meta: "4 people · some items not checked" },
      matches: [
        ["Chicken thighs", "Halal Chicken Thighs"],
        ["Gul løk", "Yellow Onions"],
      ],
      chips: ["Cooking steps", "Cheaper option", "Side dish"],
    },
    calls: 3,
  },
  {
    question: "I want a traditional Norwegian dish",
    short: "No dish named",
    path: ["shopper", "understand", "gate", "clarify"],
    trace: [
      "The message comes in from the app.",
      "Reads it as a recipe request for Norwegian food, but no dish is named.",
      "A rule says to ask which dish first, so the agent asks instead of guessing.",
      "The AI words the question. The options are dishes Foodly really has, so each one leads to a full recipe.",
    ],
    reply: {
      text: "Which dish would you like?",
      chips: ["Fårikål", "Kjøttkaker", "Lapskaus", "Rakfisk"],
    },
    calls: 2,
  },
  {
    question: "Hi, who are you?",
    short: "Small talk",
    path: ["shopper", "understand", "gate", "smalltalk"],
    trace: [
      "The message comes in from the app.",
      "Reads it as conversation, not a shopping request.",
      "Nothing to ask, so it goes to small talk.",
      "A short, friendly answer in the shopper's language. If the AI is down, a ready-made greeting is used.",
    ],
    reply: { note: "A short hello that suggests a few dishes to try." },
    calls: 2,
  },
  {
    question: "Cheaper option",
    tapped: true,
    short: "A tapped follow-up",
    path: ["shopper", "followup"],
    trace: [
      "A tap on a button under the last answer. The dish doesn't need to be sent again.",
      "Plain Python, no AI: a cheaper pack at the same store, then a cheaper store, then each item where it's cheapest. If nothing saves money, it says so.",
    ],
    reply: { note: "The saving it found, or an honest answer that nothing is cheaper." },
    calls: 0,
  },
];
