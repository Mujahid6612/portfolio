/**
 * Ask Foodly, the AI agent in the Foodly backend (Python, FastAPI, LangGraph).
 * The steps and examples follow the real graph (app/agent/graph.py), its rules
 * (app/rules/rules.yaml) and its tests (tests/api/test_assistant.py).
 * The page replays these runs; it does not call the agent.
 */

/** Each step of the agent. `grid` is its place on the board: column, row. `ai` marks the steps that can call the AI model. */
export const agentNodes = {
  shopper: { label: "Shopper", tag: "Foodly app", grid: [0, 0], about: "A message or a tap in the app starts a run." },
  understand: { label: "Understand", tag: "AI model", ai: true, grid: [1, 0], about: "The AI reads what the shopper wants." },
  gate: { label: "Rules", tag: "No AI", grid: [2, 0], about: "Plain rules pick the next step." },
  recipe: { label: "Recipe", tag: "MySQL or AI", ai: true, grid: [3, 0], about: "From the recipe collection, or drafted by the AI." },
  price: { label: "Price", tag: "MySQL", grid: [4, 0], about: "Real prices and stock from MySQL." },
  compose: { label: "Reply", tag: "AI model", ai: true, grid: [5, 0], about: "The AI writes a one-line reply." },
  clarify: { label: "Ask back", tag: "AI model", ai: true, grid: [3, 1], about: "Asks one question instead of guessing." },
  smalltalk: { label: "Small talk", tag: "AI model", ai: true, grid: [3, -1], about: "A short, friendly answer." },
  followup: { label: "Follow-up", tag: "Python", grid: [2, -1], about: "Button taps run plain Python." },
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

export const agentStack = ["Python", "LangGraph", "FastAPI", "OpenAI / Ollama", "MySQL"];

/** AI model calls an example makes: AI steps on its path, minus the ones it skips */
export const aiCalls = (example, upTo = example.path.length - 1) =>
  example.path.filter((id, i) => i <= upTo && agentNodes[id].ai && !example.noAi?.includes(id)).length;

/** `trace` is one short line per step on the path */
export const agentExamples = [
  {
    question: "Jeg vil lage fårikål til 4",
    path: ["shopper", "understand", "gate", "recipe", "price", "compose"],
    trace: [
      "Message arrives.",
      "Fårikål, 4 people, in Norwegian.",
      "Nothing missing.",
      "In the collection, so no AI needed.",
      "Prices every item, ranks the stores.",
      "One line in Norwegian.",
    ],
    reply: {
      card: { title: "Fårikål", meta: "4 personer · 8 ingredienser" },
      chips: ["Slik lager du den", "Billigere alternativ"],
    },
    // Fårikål is in the collection, so the recipe step makes no AI call
    noAi: ["recipe"],
  },
  {
    question: "Chicken karahi for 4",
    path: ["shopper", "understand", "gate", "recipe", "price", "compose"],
    trace: [
      "Message arrives.",
      "Chicken karahi, 4 people.",
      "Nothing missing.",
      "New dish: the AI drafts it, each item is matched to a real product.",
      "Prices the matched products.",
      "One line above the recipe.",
    ],
    reply: {
      card: { title: "Chicken Karahi", meta: "4 people" },
      matches: [
        ["Chicken thighs", "Halal Chicken Thighs"],
        ["Gul løk", "Yellow Onions"],
      ],
      chips: ["Cooking steps", "Cheaper option"],
    },
  },
  {
    question: "A traditional Norwegian dish",
    path: ["shopper", "understand", "gate", "clarify"],
    trace: ["Message arrives.", "Norwegian food, but no dish named.", "A rule says: ask, don't guess.", "Asks which dish."],
    reply: {
      text: "Which dish would you like?",
      chips: ["Fårikål", "Kjøttkaker", "Lapskaus"],
    },
  },
  {
    question: "Cheaper option",
    tapped: true,
    path: ["shopper", "followup"],
    trace: ["A button tap.", "Plain Python finds a cheaper pack or store."],
    reply: { note: "The saving it found, or that nothing is cheaper." },
  },
];
