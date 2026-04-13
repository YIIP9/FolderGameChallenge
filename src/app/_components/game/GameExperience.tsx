"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { DAYS, type Encounter } from "./encounters";
import { GameCanvas } from "./GameCanvas";
import {
  screenTransition,
  springSnappy,
  springSoft,
  staggerContainer,
  staggerItem,
} from "./motionPresets";
import { PixelHeading } from "./PixelHeading";
import {
  buildInitialSave,
  clearSave,
  isSaveValidForEncounters,
  loadSave,
  writeSave,
  type SavePayload,
} from "./storage";

function getDay(save: SavePayload) {
  return DAYS[save.dayIndex] ?? null;
}

function getEncounter(save: SavePayload): Encounter | null {
  const day = getDay(save);
  if (!day) return null;
  return day[save.encounterIndex] ?? null;
}

function dayComplete(save: SavePayload): boolean {
  const day = getDay(save);
  if (!day) return false;
  return save.encounterIndex >= day.length;
}

const btnMotion = {
  whileHover: { scale: 1.03, y: -1 },
  whileTap: { scale: 0.97 },
  transition: springSnappy,
} as const;

export function GameExperience() {
  const [view, setView] = useState<
    "menu" | "playing" | "report" | "gameover" | "complete"
  >("menu");
  const [save, setSave] = useState<SavePayload>(buildInitialSave());
  const [hasSaveFile, setHasSaveFile] = useState(false);
  const [surfaceSize, setSurfaceSize] = useState({ w: 0, h: 0 });
  const [feedback, setFeedback] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = loadSave();
    setHasSaveFile(
      !!saved && isSaveValidForEncounters(saved, DAYS) && getDay(saved) !== null,
    );
  }, [view]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w < 2 || h < 2) return;
      setSurfaceSize({ w, h });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const encounter = useMemo(() => getEncounter(save), [save]);
  const day = useMemo(() => getDay(save), [save]);

  const startNew = useCallback(() => {
    clearSave();
    const s = buildInitialSave();
    setSave(s);
    writeSave(s);
    setView("playing");
    setHasSaveFile(true);
  }, []);

  const resume = useCallback(() => {
    const s = loadSave();
    if (!s || !isSaveValidForEncounters(s, DAYS)) return;
    setSave(s);
    if (dayComplete(s)) setView("report");
    else setView("playing");
    setHasSaveFile(true);
  }, []);

  const resolveDecision = useCallback(
    (action: "open" | "reject") => {
      const current = encounter;
      if (!current || !day) return;

      if (action === "open" && !current.safe) {
        clearSave();
        setHasSaveFile(false);
        setView("gameover");
        return;
      }

      let delta = 0;
      if (action === "open" && current.safe) delta = 10;
      else if (action === "reject" && !current.safe) delta = 15;
      else if (action === "reject" && current.safe) delta = -5;

      const correct =
        (action === "open" && current.safe) ||
        (action === "reject" && !current.safe);

      const nextDecisions = [
        ...save.decisions,
        { encounterId: current.id, action, correct },
      ];

      const isLastInDay = save.encounterIndex === day.length - 1;
      const nextIdx = isLastInDay ? day.length : save.encounterIndex + 1;
      const nextSave: SavePayload = {
        ...save,
        encounterIndex: nextIdx,
        score: Math.max(0, save.score + delta),
        decisions: nextDecisions,
      };

      writeSave(nextSave);
      setSave(nextSave);

      if (action === "reject" && current.safe) {
        setFeedback("Wrong call — safe link rejected (-5)");
      } else if (action === "open" && current.safe) {
        setFeedback("Cleared — link allowed (+10)");
      } else if (action === "reject" && !current.safe) {
        setFeedback("Good hold — threat denied (+15)");
      }
      window.setTimeout(() => setFeedback(null), 2200);

      if (isLastInDay) {
        setView("report");
      }
    },
    [day, encounter, save],
  );

  const continueNextDay = useCallback(() => {
    const isLastDay = save.dayIndex >= DAYS.length - 1;
    if (isLastDay) {
      setView("complete");
      return;
    }
    const nextSave: SavePayload = {
      ...save,
      dayIndex: save.dayIndex + 1,
      encounterIndex: 0,
    };
    writeSave(nextSave);
    setSave(nextSave);
    setView("playing");
  }, [save]);

  const exitComplete = useCallback(() => {
    clearSave();
    setSave(buildInitialSave());
    setHasSaveFile(false);
    setView("menu");
  }, []);

  const backMenuFromGameOver = useCallback(() => {
    setSave(buildInitialSave());
    setView("menu");
  }, []);

  const dayReportRows = useMemo(() => {
    if (!day) return [];
    const ids = new Set(day.map((e) => e.id));
    return save.decisions.filter((d) => ids.has(d.encounterId));
  }, [day, save.decisions]);

  return (
    <div className="crt-bezel flex min-h-screen items-center justify-center p-2 sm:p-4">
      <div className="crt-tube">
        <div className="crt-content">
          <div ref={contentRef} className="crt-scroll">
            <GameCanvas
              className="pointer-events-none absolute inset-0 z-0 h-full w-full"
              width={surfaceSize.w}
              height={surfaceSize.h}
              scanActive={view === "playing"}
              showDeskGadget={view === "playing"}
            />
            <AnimatePresence mode="wait">
              {view === "menu" && (
                <motion.div
                  key="menu-panorama"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
                  aria-hidden
                >
                  <motion.div
                    className="absolute top-0 h-full w-[135%] max-w-none will-change-transform"
                    style={{ left: "-12%" }}
                    animate={{ x: ["0%", "-3%", "0%"] }}
                    transition={{
                      duration: 20,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: "easeInOut",
                    }}
                  >
                    <div className="relative h-full min-h-[200px] w-full">
                      <Image
                        src="/menu-panorama.png"
                        alt=""
                        fill
                        className="object-cover object-[52%_42%]"
                        sizes="200vw"
                        priority
                      />
                    </div>
                  </motion.div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-purple-950/50 to-black/35" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-transparent to-black/55" />
                  <div className="absolute inset-0 opacity-[0.12] mix-blend-overlay [background-image:repeating-linear-gradient(0deg,transparent,transparent_1px,rgba(0,0,0,0.45)_1px,rgba(0,0,0,0.45)_2px)]" />
                </motion.div>
              )}
            </AnimatePresence>
            <div className="crt-inner relative z-[2]">
              <div className="relative min-h-full max-w-full px-1 py-0 sm:px-2">
                <AnimatePresence mode="wait">
                  {view === "menu" && (
                    <motion.div
                      key="menu"
                      {...screenTransition}
                      className="relative flex min-h-full w-full flex-col px-2 pb-6 pt-5 sm:px-4 sm:pb-8 sm:pt-6"
                    >
                      <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        animate="show"
                        className="flex min-h-0 flex-1 flex-col"
                      >
                        <motion.div
                          variants={staggerItem}
                          className="flex items-start justify-between gap-4"
                        >
                          <p className="font-mono text-xs font-semibold uppercase leading-snug tracking-[0.14em] text-emerald-300 sm:text-sm">
                            Weblinks Please
                            <span className="mt-1 block text-[0.85em] font-normal tracking-normal text-zinc-400 normal-case">
                              Desk sim · build1
                            </span>
                          </p>
                          <motion.div
                            whileHover={{ scale: 1.04 }}
                            transition={springSoft}
                            className="shrink-0 opacity-95"
                          >
                            <Image
                              src="/logo.png"
                              alt=""
                              width={611}
                              height={689}
                              className="h-auto w-16 drop-shadow-lg sm:w-20"
                              priority
                            />
                          </motion.div>
                        </motion.div>

                        <motion.div
                          variants={staggerItem}
                          className="flex flex-1 flex-col justify-center py-5 sm:py-7"
                        >
                          <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-1 text-center">
                            <div className="flex justify-center overflow-hidden px-1">
                              <PixelHeading
                                as="h1"
                                className="text-5xl font-bold tracking-wide text-white drop-shadow-md sm:text-6xl"
                              >
                                Weblinks
                              </PixelHeading>
                            </div>
                            <div className="flex justify-center overflow-hidden px-1">
                              <PixelHeading
                                as="p"
                                className="text-4xl font-bold text-violet-200/95 sm:text-5xl"
                              >
                                Please
                              </PixelHeading>
                            </div>
                            <p className="mt-4 max-w-lg px-2 text-base font-medium leading-snug text-zinc-100/95 sm:mt-5 sm:text-lg">
                              Approve or reject every URL. One bad open—game
                              over.
                            </p>
                          </div>
                        </motion.div>

                        <motion.div
                          variants={staggerItem}
                          className="mt-auto flex flex-col items-center gap-4"
                        >
                          <motion.button
                            type="button"
                            whileHover={{
                              scale: 1.03,
                              boxShadow:
                                "0 0 40px rgba(52, 211, 153, 0.5), 0 0 0 2px rgba(167, 243, 208, 0.55)",
                            }}
                            whileTap={{ scale: 0.97 }}
                            transition={springSnappy}
                            onClick={startNew}
                            className="group relative w-full max-w-md overflow-hidden rounded-xl border-[3px] border-emerald-300/95 bg-gradient-to-b from-emerald-400 to-emerald-700 py-5 shadow-[0_6px_28px_rgba(16,185,129,0.45)] sm:py-6"
                          >
                            <span className="absolute inset-0 bg-gradient-to-t from-black/25 to-white/15 opacity-85 transition-opacity group-hover:opacity-100" />
                            <span className="absolute inset-x-0 top-0 h-0.5 bg-white/40" />
                            <PixelHeading
                              as="span"
                              className="relative block text-center text-3xl font-bold tracking-[0.28em] text-white sm:text-4xl"
                            >
                              PLAY
                            </PixelHeading>
                          </motion.button>
                          {hasSaveFile && (
                            <motion.button
                              type="button"
                              {...btnMotion}
                              onClick={resume}
                              className="font-mono text-base font-bold uppercase tracking-widest text-violet-100 underline decoration-2 decoration-violet-400/70 underline-offset-[6px] transition-colors hover:text-white hover:decoration-emerald-300/90 sm:text-lg"
                            >
                              Continue shift
                            </motion.button>
                          )}
                          <p className="text-center text-sm text-zinc-400 sm:text-base">
                            Progress saves in this browser only.
                          </p>
                        </motion.div>
                      </motion.div>
                    </motion.div>
                  )}

                  {view === "playing" && encounter && day && (
                    <motion.div
                      key={`play-${encounter.id}`}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={springSoft}
                      className="relative mx-auto w-full max-w-full space-y-5 pb-40 sm:space-y-6 sm:pb-44"
                    >
                      <header className="flex flex-col gap-3 border-b-2 border-purple-500/30 pb-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4 sm:pb-4">
                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-sm font-bold uppercase tracking-widest text-violet-300 sm:text-base">
                            Day {save.dayIndex + 1} / {DAYS.length} · Booth 7
                          </p>
                          <div className="mt-1 overflow-hidden">
                            <PixelHeading
                              as="h2"
                              className="text-4xl font-bold text-white sm:text-5xl"
                            >
                              Visitor {save.encounterIndex + 1} of {day.length}
                            </PixelHeading>
                          </div>
                        </div>
                        <motion.p
                          key={save.score}
                          initial={{ scale: 1.06, opacity: 0.85 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={springSnappy}
                          className="shrink-0 font-mono text-lg font-bold tabular-nums text-amber-200 sm:text-xl"
                        >
                          Score {save.score}
                        </motion.p>
                      </header>

                      <motion.div
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={springSoft}
                        className="overflow-hidden rounded-xl border-2 border-purple-500/35 bg-black/45 shadow-xl backdrop-blur-[2px]"
                      >
                        <motion.div
                          layout
                          className="flex items-center gap-2.5 border-b-2 border-purple-500/25 bg-purple-950/60 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3"
                        >
                          <motion.span
                            className="h-3.5 w-3.5 rounded-full bg-red-400/90 sm:h-4 sm:w-4"
                            animate={{ opacity: [1, 0.75, 1] }}
                            transition={{
                              duration: 2.2,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                          />
                          <span className="h-3.5 w-3.5 rounded-full bg-amber-300/90 sm:h-4 sm:w-4" />
                          <span className="h-3.5 w-3.5 rounded-full bg-emerald-400/90 sm:h-4 sm:w-4" />
                          <span className="ml-1 font-mono text-sm font-semibold text-zinc-300 sm:text-base">
                            SimulatedBrowser
                          </span>
                        </motion.div>
                        <div className="space-y-2 px-4 py-4 sm:px-5 sm:py-5">
                          <p className="font-mono text-sm font-bold uppercase tracking-wide text-zinc-400 sm:text-base">
                            Address
                          </p>
                          <p className="break-all font-mono text-base font-medium leading-snug text-emerald-300/95 sm:text-lg">
                            {encounter.url}
                          </p>
                          <p className="font-mono text-sm font-medium text-zinc-400 sm:text-base">
                            host: {encounter.hostLabel}
                          </p>
                        </div>
                      </motion.div>

                      <motion.div
                        key={encounter.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={springSoft}
                        className="rounded-xl border-2 border-purple-400/30 bg-purple-950/50 p-4 sm:p-5"
                      >
                        <div className="overflow-hidden">
                          <PixelHeading
                            as="h3"
                            className="text-3xl font-bold text-violet-100 sm:text-4xl"
                          >
                            {encounter.npcName}
                          </PixelHeading>
                        </div>
                        <p className="mb-3 mt-2 text-base font-semibold text-violet-300/90 sm:text-lg">
                          {encounter.npcTitle}
                        </p>
                        <div className="space-y-3 text-base font-medium leading-relaxed text-zinc-100 sm:text-lg">
                          {encounter.pitch.map((line, i) => (
                            <motion.p
                              key={i}
                              initial={{ opacity: 0, x: -6 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                ...springSoft,
                                delay: i * 0.05,
                              }}
                            >
                              {line}
                            </motion.p>
                          ))}
                        </div>
                      </motion.div>

                      <AnimatePresence mode="wait">
                        {feedback && (
                          <motion.div
                            key={feedback}
                            role="status"
                            initial={{ opacity: 0, scale: 0.92, y: 6 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: -4 }}
                            transition={springSnappy}
                            className="rounded-lg border-2 border-amber-400/45 bg-amber-950/40 px-4 py-3 text-center sm:px-5 sm:py-4"
                          >
                            <p className="text-base font-bold text-amber-100 sm:text-lg">
                              {feedback}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                        <motion.button
                          type="button"
                          {...btnMotion}
                          className="min-h-[3.75rem] rounded-xl border-[3px] border-emerald-400/70 bg-emerald-950/55 py-4 text-emerald-100 sm:min-h-[4.25rem] sm:py-5"
                          onClick={() => resolveDecision("open")}
                        >
                          <PixelHeading
                            as="span"
                            className="text-2xl font-bold text-emerald-100 sm:text-3xl"
                          >
                            Open link
                          </PixelHeading>
                        </motion.button>
                        <motion.button
                          type="button"
                          {...btnMotion}
                          className="min-h-[3.75rem] rounded-xl border-[3px] border-rose-400/65 bg-rose-950/50 py-4 text-rose-100 sm:min-h-[4.25rem] sm:py-5"
                          onClick={() => resolveDecision("reject")}
                        >
                          <PixelHeading
                            as="span"
                            className="text-2xl font-bold text-rose-100 sm:text-3xl"
                          >
                            Reject
                          </PixelHeading>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {view === "report" && day && (
                    <motion.div
                      key="report"
                      {...screenTransition}
                      className="relative mx-auto w-full max-w-full space-y-5 sm:space-y-6"
                    >
                      <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        animate="show"
                        className="text-center"
                      >
                        <motion.div variants={staggerItem}>
                          <Image
                            src="/logo.png"
                            alt=""
                            width={611}
                            height={689}
                            className="mx-auto mb-4 h-auto max-h-24 w-auto opacity-90 sm:max-h-28"
                          />
                        </motion.div>
                        <motion.div
                          variants={staggerItem}
                          className="flex justify-center overflow-hidden px-1"
                        >
                          <PixelHeading
                            as="h2"
                            className="text-4xl font-bold text-white sm:text-5xl"
                          >
                            End of day {save.dayIndex + 1} report
                          </PixelHeading>
                        </motion.div>
                        <motion.p
                          variants={staggerItem}
                          className="mt-3 font-mono text-base font-semibold text-zinc-300 sm:text-lg"
                        >
                          Score running total:{" "}
                          <span className="tabular-nums text-xl text-amber-200 sm:text-2xl">
                            {save.score}
                          </span>
                        </motion.p>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ ...springSoft, delay: 0.08 }}
                        className="overflow-hidden rounded-xl border-2 border-purple-500/35 bg-black/40"
                      >
                        <table className="w-full text-left text-base sm:text-lg">
                          <thead className="bg-purple-950/65 font-mono text-sm font-bold uppercase tracking-wide text-violet-200 sm:text-base">
                            <tr>
                              <th className="px-3 py-3 sm:px-4 sm:py-3.5">
                                Visitor
                              </th>
                              <th className="px-3 py-3 sm:px-4 sm:py-3.5">
                                Call
                              </th>
                              <th className="px-3 py-3 sm:px-4 sm:py-3.5">
                                Result
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y-2 divide-purple-500/20 text-zinc-100">
                            {dayReportRows.map((row, i) => {
                              const enc = day.find((e) => e.id === row.encounterId);
                              return (
                                <motion.tr
                                  key={row.encounterId}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{
                                    ...springSoft,
                                    delay: 0.04 + i * 0.06,
                                  }}
                                >
                                  <td className="max-w-[10rem] px-3 py-3 text-sm font-bold sm:max-w-none sm:px-4 sm:py-3.5 sm:text-base sm:whitespace-normal">
                                    {enc?.npcName ?? row.encounterId}
                                  </td>
                                  <td className="px-3 py-3 font-mono text-sm font-bold uppercase text-zinc-300 sm:px-4 sm:py-3.5 sm:text-base">
                                    {row.action}
                                  </td>
                                  <td className="px-3 py-3 text-base font-bold sm:px-4 sm:py-3.5 sm:text-lg">
                                    {row.correct ? (
                                      <span className="text-emerald-300">
                                        Correct
                                      </span>
                                    ) : (
                                      <span className="text-amber-300">
                                        Error
                                      </span>
                                    )}
                                  </td>
                                </motion.tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </motion.div>

                      <motion.button
                        type="button"
                        {...btnMotion}
                        className="min-h-14 w-full rounded-xl bg-violet-500 py-4 text-white sm:min-h-16 sm:py-5"
                        onClick={continueNextDay}
                      >
                        <PixelHeading as="span" className="text-xl font-bold text-white sm:text-2xl">
                          {save.dayIndex >= DAYS.length - 1
                            ? "Close file & clock out"
                            : "Next day →"}
                        </PixelHeading>
                      </motion.button>
                    </motion.div>
                  )}

                  {view === "gameover" && (
                    <motion.div
                      key="gameover"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={springSoft}
                      className="relative mx-auto w-full max-w-full space-y-6 text-center"
                    >
                      <motion.div
                        animate={{
                          x: [0, -3, 3, -2, 2, 0],
                        }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="rounded-xl border-[3px] border-red-500 bg-red-950/60 px-5 py-10 shadow-[0_0_40px_rgba(239,68,68,0.28)] sm:px-8 sm:py-12"
                      >
                        <div className="flex justify-center overflow-hidden px-1">
                          <PixelHeading
                            as="h2"
                            className="text-4xl font-bold tracking-wide text-red-200 sm:text-5xl"
                          >
                            Link opened
                          </PixelHeading>
                        </div>
                        <p className="mt-5 text-lg font-semibold leading-relaxed text-red-100/95 sm:text-xl">
                          That URL was flagged. Your machine is considered
                          compromised — shift terminated, save cleared.
                        </p>
                      </motion.div>
                      <motion.button
                        type="button"
                        {...btnMotion}
                        className="min-h-14 rounded-xl border-2 border-purple-400/50 bg-black/40 px-6 py-4 text-violet-100 sm:min-h-16 sm:px-8 sm:py-5"
                        onClick={backMenuFromGameOver}
                      >
                        <PixelHeading
                          as="span"
                          className="text-xl font-bold text-violet-100 sm:text-2xl"
                        >
                          Return to menu
                        </PixelHeading>
                      </motion.button>
                    </motion.div>
                  )}

                  {view === "complete" && (
                    <motion.div
                      key="complete"
                      {...screenTransition}
                      className="relative mx-auto w-full max-w-full space-y-5 text-center sm:space-y-6"
                    >
                      <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        animate="show"
                        className="flex flex-col items-center gap-4 sm:gap-5"
                      >
                        <motion.div variants={staggerItem}>
                          <motion.div
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            transition={springSnappy}
                          >
                            <Image
                              src="/logo.png"
                              alt=""
                              width={611}
                              height={689}
                              className="mx-auto h-auto max-h-28 w-auto sm:max-h-32"
                            />
                          </motion.div>
                        </motion.div>
                        <motion.div
                          variants={staggerItem}
                          className="flex justify-center overflow-hidden px-1"
                        >
                          <PixelHeading
                            as="h2"
                            className="text-4xl font-bold text-white sm:text-5xl"
                          >
                            Rotation complete
                          </PixelHeading>
                        </motion.div>
                        <motion.p
                          variants={staggerItem}
                          className="text-lg font-semibold text-zinc-200 sm:text-xl"
                        >
                          Final score:{" "}
                          <span className="font-mono text-2xl font-bold tabular-nums text-amber-200 sm:text-3xl">
                            {save.score}
                          </span>
                        </motion.p>
                        <motion.p
                          variants={staggerItem}
                          className="max-w-lg px-2 text-base font-medium leading-relaxed text-zinc-400 sm:text-lg"
                        >
                          Nice work keeping the booth honest. Your save will
                          clear when you clock out.
                        </motion.p>
                        <motion.div variants={staggerItem} className="w-full pt-2">
                          <motion.button
                            type="button"
                            {...btnMotion}
                            className="min-h-14 w-full rounded-xl bg-violet-500 px-6 py-4 text-white sm:min-h-16 sm:py-5"
                            onClick={exitComplete}
                          >
                            <PixelHeading
                              as="span"
                              className="text-xl font-bold text-white sm:text-2xl"
                            >
                              Clock out
                            </PixelHeading>
                          </motion.button>
                        </motion.div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
          <div className="crt-overlay crt-flicker" aria-hidden />
          <div className="crt-phosphor" aria-hidden />
          <div className="crt-rgb" aria-hidden />
        </div>
      </div>
    </div>
  );
}
