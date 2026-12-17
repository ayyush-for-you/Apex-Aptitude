import type { FlattenedQuestion } from '../types/exam';

interface QuestionPaletteProps {
  items: FlattenedQuestion[];
  currentIndex: number;
  answers: Record<number, number>;
  markedIds: Set<number>;
  visitedIds: Set<number>;
  onSelectIndex: (index: number) => void;
}

export function QuestionPalette({
  items,
  currentIndex,
  answers,
  markedIds,
  visitedIds,
  onSelectIndex,
}: QuestionPaletteProps) {
  const sectionA = items.slice(0, 40);
  const sectionB = items.slice(40);

  const renderGridButton = (item: FlattenedQuestion) => {
    const qId = item.question.id;
    const isAnswered = answers[qId] !== undefined;
    const isMarked = markedIds.has(qId);
    const isVisited = visitedIds.has(qId);
    const isCurrent = item.index === currentIndex;

    let colorCls = 'bg-white/5 text-white/80 border-white/15 hover:bg-white/15';
    if (isMarked) {
      colorCls = 'bg-[#F59E0B]/25 text-[#FCD34D] border-[#F59E0B]/70 hover:bg-[#F59E0B]/35';
    } else if (isAnswered) {
      colorCls = 'bg-[#22C55E]/25 text-[#86EFAC] border-[#22C55E]/70 hover:bg-[#22C55E]/35';
    } else if (isVisited) {
      colorCls = 'bg-[#F43F5E]/25 text-[#FDA4AF] border-[#F43F5E]/70 hover:bg-[#F43F5E]/35';
    }

    return (
      <button
        key={qId}
        type="button"
        onClick={() => onSelectIndex(item.index)}
        className={`h-8 rounded-xl border font-mono text-xs font-medium transition-colors ${colorCls} ${
          isCurrent ? 'ring-2 ring-white' : ''
        }`}
        aria-label={`Jump to question ${qId}`}
      >
        {qId}
      </button>
    );
  };

  return (
    <div className="liquid-glass-panel rounded-[28px] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
        <h3 className="text-sm font-medium text-white">Spatial Question Map (Q1-Q80)</h3>
        <span className="liquid-glass rounded-full px-3 py-1 text-xs font-medium text-white/90">
          No negative marking.
        </span>
      </div>

      <div className="mb-4 flex flex-wrap gap-3 text-xs text-white/75">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full bg-[#22C55E]" />
          Answered
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full bg-[#F59E0B]" />
          Marked
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full bg-[#F43F5E]" />
          Skipped
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full border border-white/25 bg-white/10" />
          Unvisited
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="liquid-glass rounded-2xl p-3.5">
          <div className="mb-2 text-xs font-medium text-white/75">
            Section A: Standalone (Q1-Q40)
          </div>
          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10">
            {sectionA.map(renderGridButton)}
          </div>
        </div>

        <div className="liquid-glass rounded-2xl p-3.5">
          <div className="mb-2 text-xs font-medium text-white/75">
            Section B: Caselets (Q41-Q80)
          </div>
          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10">
            {sectionB.map(renderGridButton)}
          </div>
        </div>
      </div>
    </div>
  );
}
