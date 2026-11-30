"use client";

import { examHref, historyHref, practiceHref } from "@/lib/routes";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, LayoutGrid, RotateCw, Send, Square, Trophy, X } from "lucide-react";
import QuestionCard from "./QuestionCard";
import Timer from "./Timer";
import Button3D from "./Button3D";
import { buildQuestions, isCorrect, type PreparedQuestion } from "@/lib/questions";
import { addXp, getWrongIds, recordWrong, removeWrong, saveAttempt } from "@/lib/storage";
import type { AttemptSummary, AnswerRecord, Mode } from "@/lib/types";
import { getSet } from "@/data/sets";
import { getCourse } from "@/data/courses";

interface Props {
  setKey: string;
  mode: Mode;
}

interface Config {
  count: number;
  examMinutes: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
}

type Phase = "setup" | "running" | "finished";

export default function Runner({ setKey, mode }: Props) {
  const set = getSet(setKey);
  const defaultCount = set?.defaultCount ?? 10;
  const defaultMin = set?.defaultExamMinutes ?? 10;
  // Full exam ("Mô phỏng thi"): skip setup, drop straight into the exam with a
  // blueprint-weighted smart shuffle across the whole course pool.
  const autoExam = mode === "exam" && set?.kind === "course-mock" && set?.mock === undefined;

  const [phase, setPhase] = useState<Phase>("setup");
  const [config, setConfig] = useState<Config>({
    count: defaultCount,
    examMinutes: defaultMin,
    // Các đề fixed-order mặc định giữ nguyên thứ tự gốc; còn lại thì trộn.
    shuffleQuestions: !set?.fixedOrder,
    shuffleOptions: !set?.fixedOrder,
  });
  const [prepared, setPrepared] = useState<PreparedQuestion[]>([]);
  const [selections, setSelections] = useState<number[][]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [startedAt, setStartedAt] = useState(0);
  const [finishedAt, setFinishedAt] = useState(0);
  const [showPalette, setShowPalette] = useState(false); // mobile palette drawer
  const [filter, setFilter] = useState<'all' | 'wrong' | 'correct'>('all');

  const available = useMemo(() => {
    if (!set) return 0;
    const built = buildQuestions({
      setKey,
      wrongIds: set.kind === "wrong-answers" ? getWrongIds() : undefined,
    });
    return built.length;
  }, [setKey, set]);

  const start = useCallback(() => {
    if (!set) return;
    const wrongIds = set.kind === "wrong-answers" ? getWrongIds() : undefined;
    const built = buildQuestions({
      setKey,
      shuffleQuestions: config.shuffleQuestions,
      blueprintExam: autoExam,
      shuffleOptions: config.shuffleOptions,
      limit: config.count,
      wrongIds,
    });
    if (built.length === 0) return;
    setPrepared(built);
    setSelections(built.map(() => []));
    setRevealed(built.map(() => false));
    setCurrentIdx(0);
    setStartedAt(Date.now());
    setPhase("running");
  }, [config, setKey, set, autoExam]);

  // Auto-start the exam for full mocks: no setup screen, go straight in.
  useEffect(() => {
    if (autoExam && phase === "setup") start();
  }, [autoExam, phase, start]);

  const finishAttempt = useCallback(() => {
    const endAt = Date.now();
    const answers: AnswerRecord[] = prepared.map((p, i) => {
      const sel = selections[i] ?? [];
      const correct = isCorrect(p.q, p.optionMap, sel);
      return {
        questionId: p.q.id,
        selected: sel.map((d) => p.optionMap[d]),
        correct,
      };
    });
    const correctCount = answers.filter((a) => a.correct).length;
    const total = prepared.length;
    const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    const attempt: AttemptSummary = {
      id: `att-${endAt}-${Math.random().toString(36).slice(2, 8)}`,
      courseId: set!.courseId,
      setKey,
      setLabel: set?.label ?? setKey,
      mode,
      startedAt,
      finishedAt: endAt,
      totalQuestions: total,
      correctCount,
      score,
      durationMs: endAt - startedAt,
      answers,
    };
    saveAttempt(attempt);

    const wrongQids = answers.filter((a) => !a.correct).map((a) => a.questionId);
    if (wrongQids.length) recordWrong(wrongQids);
    if (set?.kind === "wrong-answers") {
      answers.filter((a) => a.correct).forEach((a) => removeWrong(a.questionId));
    }
    // XP: +10 per correct, +50 bonus on completion
    addXp(correctCount * 10 + 50);

    setFinishedAt(endAt);
    setPhase("finished");
  }, [prepared, selections, setKey, set, mode, startedAt]);

  const onToggle = useCallback(
    (qIdx: number, displayedIdx: number) => {
      const q = prepared[qIdx].q;
      setSelections((prev) => {
        const next = prev.slice();
        const cur = next[qIdx] ?? [];
        if (q.type === "single") {
          next[qIdx] = [displayedIdx];
        } else {
          if (cur.includes(displayedIdx)) next[qIdx] = cur.filter((i) => i !== displayedIdx);
          else next[qIdx] = [...cur, displayedIdx].sort();
        }
        return next;
      });
    },
    [prepared]
  );

  const onCheck = useCallback(
    (qIdx: number) => {
      setRevealed((prev) => {
        const next = prev.slice();
        next[qIdx] = true;
        return next;
      });
      const p = prepared[qIdx];
      const correct = isCorrect(p.q, p.optionMap, selections[qIdx] ?? []);
      if (correct) {
        addXp(10);
        if (set?.kind === "wrong-answers") removeWrong(p.q.id);
      } else {
        recordWrong([p.q.id]);
      }
    },
    [prepared, selections, set]
  );

  if (!set) {
    return (
      <div className="card p-6 text-center">
        <p className="text-[var(--text-dim)]">Question set not found.</p>
      </div>
    );
  }

  // Auto-start exam: show a brief loader instead of the setup form.
  if (autoExam && phase === "setup") {
    return (
      <div className="card p-8 text-center max-w-xl mx-auto">
        <p className="text-[var(--text-dim)]">Loading exam…</p>
      </div>
    );
  }

  // -------- SETUP --------
  if (phase === "setup") {
    const isExam = mode === "exam";
    return (
      <div className="space-y-6 max-w-xl mx-auto">
        <Link
          href={isExam ? examHref(set.courseId) : practiceHref(set.courseId)}
          className="text-sm text-[var(--text-dim)] hover:text-[var(--text)] inline-flex items-center gap-1"
        >
          <ChevronLeft size={14} /> Back
        </Link>

        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-1">
            {isExam ? "Exam mode" : "Practice mode"}
          </div>
          <h1 className="text-2xl font-extrabold">{set.label}</h1>
          <p className="text-[var(--text-dim)] mt-1 text-sm">{set.description}</p>
          <p className="text-xs text-[var(--text-mute)] mt-2">{available} questions available in this set.</p>
        </div>

        <div className="card p-5 space-y-4">
          <Field label="Number of Questions">
            <input
              type="number" min={1} max={available || 1}
              value={config.count}
              onChange={(e) => setConfig({ ...config, count: Math.max(1, Math.min(available || 1, Number(e.target.value) || 1)) })}
              className="w-full px-3 py-2 rounded-lg surface-2 border border-[var(--border)] focus:outline-none focus:border-brand-500 font-medium"
            />
            <span className="text-xs text-[var(--text-mute)]">Max {available}</span>
          </Field>

          {isExam && (
            <Field label="Time (minutes)">
              <input
                type="number" min={1} max={300}
                value={config.examMinutes}
                onChange={(e) => setConfig({ ...config, examMinutes: Math.max(1, Number(e.target.value) || 1) })}
                className="w-full px-3 py-2 rounded-lg surface-2 border border-[var(--border)] focus:outline-none focus:border-brand-500 font-medium"
              />
            </Field>
          )}

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox" checked={config.shuffleQuestions}
              onChange={(e) => setConfig({ ...config, shuffleQuestions: e.target.checked })}
              className="w-4 h-4 accent-brand-500"
            />
            <span className="text-sm">Shuffle question order</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox" checked={config.shuffleOptions}
              onChange={(e) => setConfig({ ...config, shuffleOptions: e.target.checked })}
              className="w-4 h-4 accent-brand-500"
            />
            <span className="text-sm">Shuffle answer options</span>
          </label>
        </div>

        <Button3D variant="primary" onClick={start} disabled={available === 0} className="w-full">
          {available === 0 ? "No questions available" : `Start ${isExam ? "Exam" : "Practice"}`}
        </Button3D>
      </div>
    );
  }

  // -------- RUNNING --------
  if (phase === "running") {
    const p = prepared[currentIdx];
    const sel = selections[currentIdx] ?? [];
    const rev = revealed[currentIdx];
    const answeredCount = selections.filter((s) => (s ?? []).length > 0).length;
    const isExam = mode === "exam";

    const paletteGrid = (
      <div className="grid grid-cols-8 sm:grid-cols-10 lg:grid-cols-6 gap-1.5">
        {prepared.map((_, i) => {
          const answered = (selections[i] ?? []).length > 0;
          const isCur = i === currentIdx;
          return (
            <button
              key={i}
              onClick={() => {
                setCurrentIdx(i);
                setShowPalette(false);
              }}
              className={`aspect-square text-xs rounded-md border-2 font-semibold transition ${
                isCur
                  ? "border-brand-500 bg-brand-500/15 text-brand-600"
                  : answered
                  ? "border-success/40 bg-success/10 text-success"
                  : "border-[var(--border)] text-[var(--text-mute)] hover:border-[var(--border-strong)]"
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    );

    const palettePanel = (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-widest text-[var(--text-dim)]">Question Palette</div>
          <div className="text-xs text-[var(--text-mute)]">
            <span className="text-success font-semibold">{answeredCount}</span> / {prepared.length}
          </div>
        </div>
        {paletteGrid}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.7rem] text-[var(--text-mute)] pt-1">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded border-2 border-brand-500 bg-brand-500/15 inline-block" /> current</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded border-2 border-success/40 bg-success/10 inline-block" /> answered</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded border-2 border-[var(--border)] inline-block" /> unanswered</span>
        </div>
      </div>
    );

    const navButtons = (
      <div className="flex justify-between gap-3">
        <Button3D variant="secondary" size="sm" onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))} disabled={currentIdx === 0}>
          <ChevronLeft size={16} /> Previous
        </Button3D>
        {mode === "practice" ? (
          !rev ? (
            <Button3D variant="primary" size="sm" onClick={() => onCheck(currentIdx)} disabled={sel.length === 0}>
              Check
            </Button3D>
          ) : currentIdx < prepared.length - 1 ? (
            <Button3D variant="primary" size="sm" onClick={() => setCurrentIdx((i) => i + 1)}>
              Next <ChevronRight size={16} />
            </Button3D>
          ) : (
            <Button3D variant="primary" size="sm" onClick={finishAttempt}>
              Complete
            </Button3D>
          )
        ) : currentIdx < prepared.length - 1 ? (
          <Button3D variant="primary" size="sm" onClick={() => setCurrentIdx((i) => i + 1)}>
            Next <ChevronRight size={16} />
          </Button3D>
        ) : (
          <Button3D variant="primary" size="sm" onClick={finishAttempt}>
            <Send size={14} /> Submit
          </Button3D>
        )}
      </div>
    );

    return (
      <div className={isExam ? "max-w-6xl mx-auto space-y-4" : "max-w-3xl mx-auto space-y-4"}>
        {/* Top bar */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="text-xs uppercase tracking-widest text-[var(--text-dim)] font-bold truncate">
            {set.label}
          </div>
          <div className="flex items-center gap-2">
            {isExam && (
              <Timer startMs={startedAt} totalMs={config.examMinutes * 60_000} onExpire={finishAttempt} />
            )}
            <Button3D variant="secondary" size="sm" onClick={finishAttempt}>
              {isExam ? <><Send size={14} /> Submit</> : <><Square size={14} /> End</>}
            </Button3D>
          </div>
        </div>

        <div className="h-2 w-full bg-[var(--surface-2)] rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-500 transition-all"
            style={{ width: `${((currentIdx + 1) / prepared.length) * 100}%` }}
          />
        </div>

        <div className={isExam ? "flex flex-col lg:flex-row gap-4 items-start" : ""}>
          {/* Main column */}
          <div className="flex-1 min-w-0 w-full space-y-4">
            {isExam && (
              <button
                onClick={() => setShowPalette(true)}
                className="lg:hidden flex items-center gap-2 text-sm font-medium text-[var(--text-dim)] hover:text-[var(--text)]"
              >
                <LayoutGrid size={16} /> Question Palette ({answeredCount}/{prepared.length})
              </button>
            )}

            <QuestionCard
              question={p.q}
              optionMap={p.optionMap}
              selected={sel}
              revealed={rev}
              questionNumber={currentIdx + 1}
              totalQuestions={prepared.length}
              onToggle={(d) => onToggle(currentIdx, d)}
            />

            {navButtons}
          </div>

          {/* Desktop sidebar */}
          {isExam && (
            <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-4">
              <div className="card p-4">{palettePanel}</div>
            </aside>
          )}
        </div>

        {/* Mobile drawer */}
        {isExam && showPalette && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="absolute inset-0 bg-black/60" onClick={() => setShowPalette(false)} />
            <div className="relative ml-auto h-full w-72 max-w-[80%] bg-[var(--surface)] border-l border-[var(--border)] p-4 overflow-y-auto animate-fade-up">
              <button
                onClick={() => setShowPalette(false)}
                className="absolute top-3 right-3 text-[var(--text-mute)] hover:text-[var(--text)]"
              >
                <X size={18} />
              </button>
              <div className="mt-6">{palettePanel}</div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // -------- FINISHED --------
  const correctCount = prepared.reduce(
    (acc, p, i) => acc + (isCorrect(p.q, p.optionMap, selections[i] ?? []) ? 1 : 0),
    0
  );
  const score = prepared.length > 0 ? Math.round((correctCount / prepared.length) * 100) : 0;
  const durationMin = Math.floor((finishedAt - startedAt) / 60_000);
  const durationSec = Math.floor(((finishedAt - startedAt) % 60_000) / 1000);
  // Pass/fail against the course's real passing score (CLF 70, SAA/DVA 72...).
  const passingScore = getCourse(set.courseId)?.passingScore ?? 70;
  const passed = score >= passingScore;
  const scoreColor = passed ? "text-success" : score >= passingScore - 15 ? "text-warning" : "text-danger";

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="card p-8 text-center">
        <Trophy size={36} className="mx-auto text-brand-500 mb-3" />
        <div className="text-xs uppercase tracking-widest text-[var(--text-dim)]">
          {set.label} · {mode === "exam" ? "Exam" : "Practice"}
        </div>
        <div className={`text-6xl font-extrabold my-3 ${scoreColor}`}>{score}%</div>
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold mb-1 ${
            passed ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
          }`}
        >
          {passed ? "PASSED" : "FAILED"} · Passing Score {passingScore}%
        </div>
        <div className="text-lg font-semibold">
          {correctCount} / {prepared.length} correct
        </div>
        <div className="text-sm text-[var(--text-dim)] mt-1">
          Time: {durationMin}:{String(durationSec).padStart(2, "0")} · +{correctCount * 10 + 50} XP
        </div>
        <div className="flex gap-2 justify-center mt-5 flex-wrap">
          <Link href={mode === "exam" ? examHref(set.courseId) : practiceHref(set.courseId)} className="btn3d btn3d-secondary btn3d-sm">
            Another Set
          </Link>
          <Link href={historyHref(getCourse(set.courseId)?.track)} className="btn3d btn3d-secondary btn3d-sm">
            History
          </Link>
          <Button3D variant="primary" size="sm" onClick={() => setPhase("setup")}>
            <RotateCw size={14} /> Retry
          </Button3D>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex gap-2 mb-4">
          <Button3D
            variant={filter === 'all' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            All ({prepared.length})
          </Button3D>
          <Button3D
            variant={filter === 'wrong' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setFilter('wrong')}
          >
            Wrong ({prepared.length - correctCount})
          </Button3D>
          <Button3D
            variant={filter === 'correct' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setFilter('correct')}
          >
            Correct ({correctCount})
          </Button3D>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-4 text-sm">
          <div className="text-center">
            <div className="text-xs text-[var(--text-mute)]">Wrong</div>
            <div className="text-lg font-bold text-danger">{prepared.length - correctCount}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-[var(--text-mute)]">Correct</div>
            <div className="text-lg font-bold text-success">{correctCount}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-[var(--text-mute)]">Pass Rate</div>
            <div className="text-lg font-bold">{score}%</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-[var(--text-mute)]">Time</div>
            <div className="text-lg font-bold">{durationMin}:{String(durationSec).padStart(2, "0")}</div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-3">Question Details</h2>
        <div className="space-y-4">
          {prepared.map((p, i) => {
            const isAnsweredCorrectly = isCorrect(p.q, p.optionMap, selections[i] ?? []);
            if (filter === 'wrong' && isAnsweredCorrectly) return null;
            if (filter === 'correct' && !isAnsweredCorrectly) return null;
            return (
              <QuestionCard
                key={p.q.id}
                question={p.q}
                optionMap={p.optionMap}
                selected={selections[i] ?? []}
                revealed
                questionNumber={i + 1}
                totalQuestions={prepared.length}
                onToggle={() => {}}
                disabled
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-dim)] block mb-1.5">{label}</label>
      <div className="space-y-1">{children}</div>
    </div>
  );
}
