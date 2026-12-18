import dynamic from "next/dynamic";
import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { FiArrowRight, FiCpu } from "react-icons/fi";
import { agentExamples, agentNodes, agentStack } from "../data/agentFlow";
import { useReducedMotion } from "../lib/useReducedMotion";
import { cn } from "../lib/utils";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { SceneBoundary, usePointerTilt, useSceneMode } from "./three/support";

const AgentScene = dynamic(() => import("./ai/AgentScene"), { ssr: false });

const STEP_TIME = 1000;
const HOLD_TIME = 4200;

const Reply = ({ reply }) => (
  <div className="rounded-2xl rounded-tl-sm border border-line bg-ink/70 p-4">
    {reply.text && <p className="text-white">{reply.text}</p>}
    {reply.note && <p className="italic text-zinc-400">{reply.note}</p>}
    {reply.card && (
      <div className="rounded-xl border border-line bg-panel p-3">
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
      </div>
    )}
    {reply.chips && (
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {reply.chips.map((chip) => (
          <li key={chip} className="rounded-full border border-accent/40 px-2.5 py-1 text-xs text-accent">
            {chip}
          </li>
        ))}
      </ul>
    )}
  </div>
);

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

  const [index, setIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const [auto, setAuto] = useState(true);
  const example = agentExamples[index];
  const last = example.path.length - 1;
  const done = step === last;

  const show = useCallback(
    (i) => {
      setIndex(i);
      setStep(reduced ? agentExamples[i].path.length - 1 : 0);
      setRun((r) => r + 1);
    },
    [reduced]
  );

  useEffect(() => {
    if (reduced) setStep(agentExamples[index].path.length - 1);
  }, [reduced, index]);

  // Step through the path, then move on to the next question until the visitor picks one
  useEffect(() => {
    if (!inView) return undefined;
    if (!done) {
      const id = setTimeout(() => setStep((s) => s + 1), step === 0 ? 600 : STEP_TIME);
      return () => clearTimeout(id);
    }
    if (!auto || reduced) return undefined;
    const id = setTimeout(() => show((index + 1) % agentExamples.length), HOLD_TIME);
    return () => clearTimeout(id);
  }, [inView, done, step, auto, reduced, index, show]);

  const handleReady = useCallback(() => setReady(true), []);

  return (
    <section ref={section} id="ai" className="relative scroll-mt-16 border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-24 md:py-32">
        <div className="grid gap-x-12 lg:grid-cols-[1fr_minmax(0,24rem)] lg:items-end">
          <SectionHeading title="Ask Foodly, an AI agent">
            A Python agent I built with LangGraph. The AI understands the question and writes the reply. Rules and
            MySQL decide every product, price and store, so it can't make one up.
          </SectionHeading>
          <Reveal className="mb-12 md:mb-16">
            <ul className="flex flex-wrap gap-2">
              {agentStack.map((tech) => (
                <li key={tech} className="rounded-full border border-line bg-ink/60 px-3 py-1.5 text-sm text-zinc-300">
                  {tech}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal>
          <p className="text-sm text-zinc-400">Try a question</p>
          <div role="group" aria-label="Example questions" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {agentExamples.map((ex, i) => (
              <button
                key={ex.question}
                type="button"
                aria-pressed={i === index}
                onClick={() => {
                  setAuto(false);
                  show(i);
                }}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-left text-sm transition-colors",
                  i === index
                    ? "border-accent bg-accent font-medium text-black"
                    : "border-line bg-panel/80 text-zinc-300 hover:border-zinc-500 hover:text-white"
                )}
              >
                {ex.tapped ? `Tap: ${ex.question}` : `“${ex.question}”`}
              </button>
            ))}
          </div>
        </Reveal>

        {mode !== "flat" && (
          <div
            ref={stage}
            onPointerMove={trackPointer}
            className="relative -mx-5 mt-6 h-[34rem] sm:mx-0 sm:h-[26rem] lg:h-[28rem]"
          >
            <div className={cn("absolute inset-0 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}>
              {mode === "3d" && near && (
                <SceneBoundary onError={fallBack}>
                  <AgentScene
                    path={example.path}
                    step={step}
                    run={run}
                    pointer={pointer}
                    reduced={reduced}
                    running={inView}
                    onReady={handleReady}
                  />
                </SceneBoundary>
              )}
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,21rem)_1fr]">
          <div>
            <p className="text-sm text-zinc-400">In the app</p>
            <div className="mt-3 space-y-3">
              <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-sm bg-accent px-4 py-2.5 font-medium text-black">
                {example.question}
              </div>
              <AnimatePresence mode="wait">
                {done ? (
                  <motion.div
                    key={`reply-${run}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="max-w-[92%]"
                  >
                    <Reply reply={example.reply} />
                  </motion.div>
                ) : (
                  <motion.div
                    key={`typing-${run}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex w-fit gap-1 rounded-2xl rounded-tl-sm border border-line bg-ink/70 px-4 py-3.5"
                    aria-label="Working"
                  >
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-400"
                        style={{ animationDelay: `${d * 0.2}s` }}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
              <p className="flex items-center gap-2 pt-1 text-sm text-zinc-400">
                <FiCpu aria-hidden="true" className="text-accent" />
                AI model calls for this answer: <span className="font-medium text-white">{example.calls}</span>
              </p>
            </div>
          </div>

          <div>
            <p className="text-sm text-zinc-400">What the agent did</p>
            <ol className="mt-3 space-y-3">
              {example.path.map((id, i) => {
                const node = agentNodes[id];
                return (
                  <li
                    key={`${run}-${id}`}
                    className={cn(
                      "grid grid-cols-[6.5rem_1fr] gap-3 transition-opacity duration-500 sm:grid-cols-[8rem_1fr]",
                      i <= step ? "opacity-100" : "opacity-30"
                    )}
                  >
                    <span>
                      <span className={cn("block font-medium", i === step ? "text-accent" : "text-white")}>{node.label}</span>
                      <span className={cn("block text-xs", node.ai ? "text-accent" : "text-zinc-500")}>{node.tag}</span>
                    </span>
                    <span className="leading-relaxed text-zinc-300">{example.trace[i]}</span>
                  </li>
                );
              })}
            </ol>
            <Link href="/projects/foodly">
              <a className="group mt-8 inline-flex items-center gap-2 text-sm font-medium text-white transition-colors hover:text-accent">
                More about Foodly
                <FiArrowRight aria-hidden="true" className="text-accent transition-transform group-hover:translate-x-0.5" />
              </a>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AgentFlow;
