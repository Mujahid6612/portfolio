import dynamic from "next/dynamic";
import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { FiArrowRight, FiArrowUp, FiCpu, FiMousePointer } from "react-icons/fi";
import { agentExamples, agentNodes, agentStack, aiCalls } from "../data/agentFlow";
import { useReducedMotion } from "../lib/useReducedMotion";
import { cn } from "../lib/utils";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { SceneBoundary, usePointerTilt, useSceneMode } from "./three/support";

const AgentScene = dynamic(() => import("./ai/AgentScene"), { ssr: false });

const TYPE_TIME = 38; // per letter
const SEND_TIME = 450;
const STEP_TIME = 1300;
const HOLD_TIME = 4000;

const dots = {
  backgroundImage: "radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)",
  backgroundSize: "22px 22px",
};

const list = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

/** The agent's answer, built up piece by piece the way it appears in the app */
const Reply = ({ reply }) => (
  <motion.div
    variants={list}
    initial="hidden"
    animate="show"
    className="space-y-2.5 rounded-2xl rounded-tl-sm border border-line bg-ink/80 p-3.5"
  >
    {reply.text && (
      <motion.p variants={item} className="text-white">
        {reply.text}
      </motion.p>
    )}
    {reply.note && (
      <motion.p variants={item} className="text-sm italic text-zinc-400">
        {reply.note}
      </motion.p>
    )}
    {reply.card && (
      <motion.div variants={item} className="rounded-xl border border-line bg-panel p-3">
        <p className="font-display font-semibold text-white">{reply.card.title}</p>
        <p className="mt-0.5 text-sm text-zinc-400">{reply.card.meta}</p>
        {reply.matches && (
          <ul className="mt-2 space-y-1 text-sm">
            {reply.matches.map(([from, to]) => (
              <li key={from} className="text-zinc-300">
                {from} <span className="text-accent">→</span> {to}
              </li>
            ))}
          </ul>
        )}
      </motion.div>
    )}
    {reply.chips && (
      <motion.ul variants={list} className="flex flex-wrap gap-1.5">
        {reply.chips.map((chip) => (
          <motion.li
            key={chip}
            variants={{ hidden: { opacity: 0, scale: 0.8 }, show: { opacity: 1, scale: 1 } }}
            className="rounded-full border border-accent/40 px-2.5 py-1 text-xs text-accent"
          >
            {chip}
          </motion.li>
        ))}
      </motion.ul>
    )}
  </motion.div>
);

/** The Foodly chat: the question is typed and sent, then the answer arrives */
const Chat = ({ example, run, typed, step, done }) => {
  const sent = step >= 0;
  const typing = !example.tapped && !sent && typed > 0;
  return (
    <div className="flex h-[25rem] flex-col lg:h-full lg:min-h-[22rem]">
      <div className="flex items-center gap-3 border-b border-line pb-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-accent font-display font-bold text-black">F</span>
        <span className="font-medium text-white">Foodly assistant</span>
      </div>

      <div className="flex flex-1 flex-col justify-end gap-3 overflow-hidden py-4">
        <AnimatePresence initial={false}>
          {sent && (
            <motion.div
              key={`ask-${run}`}
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className="ml-auto max-w-[85%] text-right"
            >
              {example.tapped && (
                <span className="mb-1 flex items-center justify-end gap-1 text-xs text-zinc-500">
                  <FiMousePointer aria-hidden="true" /> Tapped
                </span>
              )}
              <span
                className={cn(
                  "inline-block rounded-2xl rounded-tr-sm px-4 py-2.5 text-left font-medium",
                  example.tapped ? "border border-accent text-accent" : "bg-accent text-black"
                )}
              >
                {example.question}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence mode="wait" initial={false}>
          {done ? (
            <Reply key={`reply-${run}`} reply={example.reply} />
          ) : (
            sent && (
              <motion.div
                key={`dots-${run}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex w-fit gap-1 rounded-2xl rounded-tl-sm border border-line bg-ink/80 px-4 py-3.5"
                aria-label="Working"
              >
                {[0, 1, 2].map((d) => (
                  <motion.span
                    key={d}
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: d * 0.15 }}
                    className="h-1.5 w-1.5 rounded-full bg-zinc-400"
                  />
                ))}
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-2 rounded-full border border-line bg-ink/80 py-1.5 pl-4 pr-1.5">
        <span className="min-w-0 flex-1 truncate text-sm">
          {typing ? (
            <span className="text-white">
              {example.question.slice(0, typed)}
              <span className="ml-px inline-block h-4 w-px translate-y-0.5 animate-pulse bg-accent" />
            </span>
          ) : (
            <span className="text-zinc-500">Ask Foodly…</span>
          )}
        </span>
        <span
          className={cn(
            "grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors",
            typing ? "bg-accent text-black" : "bg-line text-zinc-500"
          )}
        >
          <FiArrowUp aria-hidden="true" />
        </span>
      </div>
    </div>
  );
};

/** One line under the board: the current step, or the block under the mouse */
const Caption = ({ example, step, hovered }) => {
  const id = hovered || example.path[Math.max(step, 0)];
  const node = agentNodes[id];
  const call = node.ai && !example.noAi?.includes(id);
  const tag = hovered ? node.tag : node.ai ? (call ? "AI call" : "No AI call") : node.tag;
  const text = hovered ? node.about : step < 0 ? "Waiting for a message." : example.trace[step];
  return (
    <div className="relative min-h-[3.5rem]" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={hovered ? `about-${id}` : `${example.question}-${step}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
          className="leading-relaxed"
        >
          <span className="mr-2 font-display font-semibold text-white">{node.label}</span>
          <span
            className={cn(
              "mr-2 rounded-full px-2 py-0.5 align-[2px] text-xs font-medium",
              (hovered ? node.ai : call) ? "bg-accent/15 text-accent" : "bg-line text-zinc-300"
            )}
          >
            {tag}
          </span>
          <span className="text-zinc-300">{text}</span>
        </motion.p>
      </AnimatePresence>
    </div>
  );
};

/** Ask Foodly: pick a question and watch it travel through the agent's real steps */
const AgentFlow = () => {
  const section = useRef(null);
  const stage = useRef(null);
  const [pointer, trackPointer] = usePointerTilt(stage);
  const reduced = useReducedMotion();
  const near = useInView(section, { margin: "300px 0px", once: true });
  const inView = useInView(section, { margin: "-20% 0px" });
  const [mode, fallBack] = useSceneMode();
  const [ready, setReady] = useState(false);
  const [hovered, setHovered] = useState(null);

  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(0);
  const [step, setStep] = useState(-1);
  const [run, setRun] = useState(0);
  const [auto, setAuto] = useState(true);
  const example = agentExamples[index];
  const done = step === example.path.length - 1;
  const length = example.tapped ? 0 : example.question.length;
  const calls = step < 0 ? 0 : aiCalls(example, step);

  const show = useCallback(
    (i) => {
      const next = agentExamples[i];
      setIndex(i);
      setTyped(reduced ? next.question.length : 0);
      setStep(reduced ? next.path.length - 1 : -1);
      setRun((r) => r + 1);
    },
    [reduced]
  );

  useEffect(() => {
    if (!reduced) return;
    setTyped(agentExamples[index].question.length);
    setStep(agentExamples[index].path.length - 1);
  }, [reduced, index]);

  // Type the question, send it, step through the path, then move on until the visitor picks one.
  // Pointing at a block pauses the run so its line can be read.
  useEffect(() => {
    if (!inView || hovered) return undefined;
    let wait;
    let next;
    if (step < 0 && typed < length) {
      wait = typed === 0 ? 500 : TYPE_TIME;
      next = () => setTyped((t) => t + 1);
    } else if (!done) {
      wait = step < 0 ? SEND_TIME : STEP_TIME;
      next = () => setStep((s) => s + 1);
    } else if (auto && !reduced) {
      wait = HOLD_TIME;
      next = () => show((index + 1) % agentExamples.length);
    } else {
      return undefined;
    }
    const id = setTimeout(next, wait);
    return () => clearTimeout(id);
  }, [inView, hovered, step, typed, length, done, auto, reduced, index, show]);

  const pick = (i) => {
    setAuto(false);
    setHovered(null);
    show(i);
  };

  const handleReady = useCallback(() => setReady(true), []);
  const handleHover = useCallback((id) => setHovered(id), []);

  return (
    <section ref={section} id="ai" className="relative scroll-mt-16 border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-24 md:py-32">
        <SectionHeading title="Ask Foodly, an AI agent">
          A Python agent I built with LangGraph. The AI understands and replies. MySQL decides every product and price.
        </SectionHeading>
        <Reveal className="-mt-6 mb-8 md:-mt-10">
          <ul className="flex flex-wrap gap-2">
            {agentStack.map((tech) => (
              <li key={tech} className="rounded-full border border-line bg-ink/60 px-3 py-1 text-sm text-zinc-300">
                {tech}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-panel/50" style={dots}>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-48 left-1/2 h-96 w-[48rem] max-w-full -translate-x-1/2 rounded-full bg-accent/10 blur-3xl"
            />

            <div className="relative flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
              <div role="group" aria-label="Example questions" className="-my-1 flex min-w-0 flex-1 gap-2 overflow-x-auto py-1">
                {agentExamples.map((ex, i) => (
                  <button
                    key={ex.question}
                    type="button"
                    aria-pressed={i === index}
                    onClick={() => pick(i)}
                    className={cn(
                      "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                      i === index
                        ? "border-accent bg-accent font-medium text-black"
                        : "border-line bg-ink/60 text-zinc-300 hover:border-zinc-500 hover:text-white"
                    )}
                  >
                    {ex.tapped ? `Tap: ${ex.question}` : ex.question}
                  </button>
                ))}
              </div>
              <span className="flex shrink-0 items-center gap-2 text-sm text-zinc-400" title="AI model calls in this answer">
                <FiCpu aria-hidden="true" className="text-accent" />
                <span className="hidden sm:inline">AI calls</span>
                <span className="relative inline-grid h-6 min-w-[1.5rem] place-items-center overflow-hidden rounded-md bg-accent/15 px-1.5 font-display font-semibold text-accent">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={calls}
                      initial={{ y: -14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 14, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      {calls}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </span>
            </div>

            <div className={cn("relative grid", mode !== "flat" && "lg:grid-cols-[21rem_minmax(0,1fr)]")}>
              <div className={cn("border-b border-line p-4 sm:p-5", mode !== "flat" && "lg:border-b-0 lg:border-r")}>
                <Chat example={example} run={run} typed={typed} step={step} done={done} />
              </div>

              <div className="flex min-w-0 flex-col">
                {mode !== "flat" && (
                  <div
                    ref={stage}
                    onPointerMove={trackPointer}
                    className={cn("relative h-[26rem] sm:h-[20rem] lg:h-auto lg:min-h-[19rem] lg:flex-1", hovered && "cursor-pointer")}
                  >
                    <div className={cn("absolute inset-0 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}>
                      {mode === "3d" && near && (
                        <SceneBoundary onError={fallBack}>
                          <AgentScene
                            path={example.path}
                            noAi={example.noAi ?? []}
                            step={step}
                            run={run}
                            hovered={hovered}
                            onHover={handleHover}
                            pointer={pointer}
                            reduced={reduced}
                            running={inView}
                            onReady={handleReady}
                          />
                        </SceneBoundary>
                      )}
                    </div>
                    <span className="pointer-events-none absolute right-4 top-3 flex items-center gap-1.5 text-xs text-zinc-500">
                      <span className="h-2 w-2 rotate-45 bg-accent shadow-[0_0_8px_#00df9a]" />
                      Can call the AI
                    </span>
                  </div>
                )}

                <div className={cn("p-4 sm:p-5", mode !== "flat" && "border-t border-line")}>
                  <div className="mb-3 flex gap-1" aria-hidden="true">
                    {example.path.map((id, i) => (
                      <span key={`${run}-${id}`} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                        <motion.span
                          className="block h-full rounded-full bg-accent"
                          initial={false}
                          animate={{ width: i <= step ? "100%" : "0%" }}
                          transition={{ duration: reduced ? 0 : 0.4 }}
                        />
                      </span>
                    ))}
                  </div>
                  <Caption example={example} step={step} hovered={hovered} />
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
          <p className="text-zinc-500">A replay of real runs, not a live AI call.</p>
          <Link href="/projects/foodly">
            <a className="group inline-flex items-center gap-2 font-medium text-white transition-colors hover:text-accent">
              More about Foodly
              <FiArrowRight aria-hidden="true" className="text-accent transition-transform group-hover:translate-x-0.5" />
            </a>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default AgentFlow;
