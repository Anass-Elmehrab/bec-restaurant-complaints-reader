"use client";

import { useMemo, useState } from "react";
import { Check, GripVertical, X } from "lucide-react";
import { seededShuffle } from "@/lib/shuffle";
import ActivityActionBar from "./ActivityActionBar";

const GROUP_STYLES = [
  { border: "border-boston-navy/25", header: "bg-boston-navy text-white", hover: "hover:border-boston-navy" },
  { border: "border-teal-200", header: "bg-boston-teal text-white", hover: "hover:border-boston-teal" },
  { border: "border-amber-200", header: "bg-amber-600 text-white", hover: "hover:border-amber-500" },
  { border: "border-red-200", header: "bg-boston-crimson text-white", hover: "hover:border-boston-crimson" },
];

export default function GroupSortActivity({
  slide,
  savedAnswer,
  result,
  onSaveAnswer,
  onSaveResult,
  onReset,
}) {
  const { groups = [], items = [] } = slide.groupSort || {};
  const shuffledItems = useMemo(() => seededShuffle(items, `${slide.id}-bank`), [items, slide.id]);

  // placements: { [itemId]: groupName }
  const placements = savedAnswer && typeof savedAnswer === "object" ? savedAnswer : {};
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [draggedId, setDraggedId] = useState(null);

  const isChecked = Boolean(result?.checked);
  const isRevealed = Boolean(result?.revealed);

  const bankItems = shuffledItems.filter((item) => !placements[item.id]);

  const placeItemInGroup = (itemId, groupName) => {
    if (isRevealed || !itemId) return;
    onSaveAnswer({
      ...placements,
      [itemId]: groupName,
    });
    setSelectedItemId(null);
    setDraggedId(null);
    if (isChecked) onSaveResult({ checked: false, revealed: false });
  };

  const removeItemFromGroup = (itemId) => {
    if (isRevealed) return;
    const next = { ...placements };
    delete next[itemId];
    onSaveAnswer(next);
    if (isChecked) onSaveResult({ checked: false, revealed: false });
  };

  const handleCheck = () => {
    let score = 0;
    items.forEach((item) => {
      if (placements[item.id] === item.group) score += 1;
    });
    onSaveResult({
      checked: true,
      revealed: false,
      score,
      total: items.length,
    });
  };

  const handleShowAnswers = () => {
    const solved = {};
    items.forEach((item) => {
      solved[item.id] = item.group;
    });
    onSaveAnswer(solved);
    onSaveResult({
      checked: true,
      revealed: true,
      score: items.length,
      total: items.length,
    });
    setSelectedItemId(null);
  };

  const handleReset = () => {
    setSelectedItemId(null);
    onReset();
  };

  const placedCount = Object.keys(placements).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-600">
        <p>
          Drag or tap a sentence, then choose one of the four groups to sort it.
        </p>
        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold text-xs tabular-nums">
          {placedCount}/{items.length} sorted
        </span>
      </div>

      {/* Sentence Bank */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Sentence Bank ({bankItems.length})
        </h3>
        {bankItems.length === 0 ? (
          <p className="text-xs sm:text-sm text-slate-500 italic py-1">
            All sentences have been placed! Click &ldquo;Check Answers&rdquo; below.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {bankItems.map((item) => {
              const isSelected = selectedItemId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  draggable
                  onDragStart={() => {
                    setDraggedId(item.id);
                    setSelectedItemId(item.id);
                  }}
                  onDragEnd={() => setDraggedId(null)}
                  onClick={() => setSelectedItemId((prev) => (prev === item.id ? null : item.id))}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-left text-xs sm:text-sm font-medium transition-all ${
                    isSelected
                      ? "bg-boston-navy border-boston-navy text-white shadow-md scale-[1.01]"
                      : "bg-white border-slate-300 text-slate-800 hover:border-boston-navy/60 shadow-sm"
                  }`}
                >
                  <GripVertical
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isSelected ? "text-white/70" : "text-slate-400"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.text}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 4 Target Group Buckets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {groups.map((groupName, gIdx) => {
          const style = GROUP_STYLES[gIdx % GROUP_STYLES.length];
          const groupItems = shuffledItems.filter((item) => placements[item.id] === groupName);

          return (
            <div
              key={groupName}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (draggedId) placeItemInGroup(draggedId, groupName);
              }}
              onClick={() => {
                if (selectedItemId) placeItemInGroup(selectedItemId, groupName);
              }}
              className={`rounded-2xl border-2 bg-white overflow-hidden transition-all min-h-[148px] flex flex-col ${
                selectedItemId
                  ? `${style.border} ${style.hover} ring-2 ring-transparent hover:ring-boston-navy/15 cursor-pointer`
                  : "border-slate-200"
              }`}
            >
              <div className={`${style.header} px-4 py-2.5 flex items-center justify-between gap-2`}>
                <h4 className="text-sm font-bold leading-snug">{groupName}</h4>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/20 tabular-nums">
                  {groupItems.length}
                </span>
              </div>

              <div className="p-3 flex-1 space-y-2">
                {groupItems.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4 text-center">
                    {selectedItemId ? "Tap here to place selected sentence" : "Drop sentences here"}
                  </p>
                ) : (
                  groupItems.map((item) => {
                    const isCorrect = isChecked && item.group === groupName;
                    const isWrong = isChecked && !isRevealed && item.group !== groupName;

                    return (
                      <div
                        key={item.id}
                        onClick={(e) => e.stopPropagation()}
                        className={`rounded-xl border px-3 py-2 text-xs sm:text-sm flex items-start justify-between gap-2 ${
                          isCorrect
                            ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                            : isWrong
                              ? "bg-red-50 border-red-300 text-red-900"
                              : "bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-medium leading-snug">{item.text}</p>
                          {isWrong && (
                            <p className="text-[11px] font-semibold text-boston-crimson mt-1">
                              Belongs in: {item.group}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0 pt-0.5">
                          {isCorrect && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                          {!isRevealed && (
                            <button
                              type="button"
                              onClick={() => removeItemFromGroup(item.id)}
                              aria-label={`Remove "${item.text}" from ${groupName}`}
                              className="p-0.5 rounded text-slate-400 hover:text-boston-crimson"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ActivityActionBar
        onCheck={handleCheck}
        onShowAnswers={handleShowAnswers}
        onReset={handleReset}
        checkDisabled={placedCount === 0}
        result={result}
      />
    </div>
  );
}
