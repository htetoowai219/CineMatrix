import { useEffect, useState, type ReactNode } from "react";
import { Eraser, PaintBucket, MousePointerClick, Minus, Plus } from "lucide-react";
import type { SeatCellType } from "../../types/cinema.type";
import {
  applyPaint,
  makeGrid,
  normalizeDoublePairs,
  resizeGrid,
} from "../../utils/seatLayout";

const paintLabel = (row: number): string =>
  String.fromCharCode(65 + Math.min(row, 25));

const CELL_STYLES: Record<SeatCellType, string> = {
  seat: "bg-red-600/80 border border-red-500/60",
  double: "bg-rose-600/80 border border-rose-400/60",
  walkway: "bg-slate-700/40 border border-slate-700/60",
  stairs: "bg-amber-500/60 border border-amber-400/50",
  empty: "border border-dashed border-slate-800",
};

interface SeatLayoutBuilderProps {
  rows: number;
  cols: number;
  grid: SeatCellType[][];
  onChangeGrid: (grid: SeatCellType[][]) => void;
  onChangeRows: (rows: number) => void;
  onChangeCols: (cols: number) => void;
  disabled?: boolean;
}

const PAINT_OPTIONS: { type: SeatCellType; label: string; swatch: string }[] = [
  { type: "seat", label: "Seat", swatch: "bg-red-600/80" },
  { type: "double", label: "Double", swatch: "bg-rose-600/80" },
  { type: "walkway", label: "Walkway", swatch: "bg-slate-500/40" },
  { type: "stairs", label: "Stairs", swatch: "bg-amber-500/60" },
  { type: "empty", label: "Empty", swatch: "border border-dashed border-slate-500" },
];

const SeatLayoutBuilder = ({
  rows,
  cols,
  grid,
  onChangeGrid,
  onChangeRows,
  onChangeCols,
  disabled = false,
}: SeatLayoutBuilderProps) => {
  const [paint, setPaint] = useState<SeatCellType>("seat");

  useEffect(() => {
    if (!grid.length) onChangeGrid(makeGrid(rows, cols));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setCell = (r: number, c: number) => {
    if (disabled) return;
    onChangeGrid(applyPaint(grid, r, c, paint));
  };

  const paintAll = () => {
    if (disabled) return;
    const filled = makeGrid(rows, cols).map((rowArr) =>
      rowArr.map(() => paint),
    );
    // Painting "double" across an odd column count leaves the final cell as
    // a normal seat instead of an orphaned half-pair.
    onChangeGrid(normalizeDoublePairs(filled));
  };

  const resizeRows = (delta: number) => {
    const nextRows = Math.max(1, Math.min(30, rows + delta));
    if (nextRows === rows) return;
    onChangeGrid(resizeGrid(grid, nextRows, cols));
    onChangeRows(nextRows);
  };

  const resizeCols = (delta: number) => {
    const nextCols = Math.max(1, Math.min(30, cols + delta));
    if (nextCols === cols) return;
    onChangeGrid(resizeGrid(grid, rows, nextCols));
    onChangeCols(nextCols);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
          <MousePointerClick className="w-3.5 h-3.5" />
          Paint
        </span>
        {PAINT_OPTIONS.map((option) => (
          <button
            key={option.type}
            type="button"
            onClick={() => setPaint(option.type)}
            disabled={disabled}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors disabled:opacity-50 ${
              paint === option.type
                ? "bg-red-600/20 text-red-400 border border-red-600/50"
                : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
            }`}
          >
            <span className={`w-3 h-3 rounded-sm ${option.swatch}`} />
            {option.label}
          </button>
        ))}
        <button
          type="button"
          onClick={paintAll}
          disabled={disabled}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-400 bg-slate-900 border border-slate-800 hover:text-white transition-colors disabled:opacity-50"
        >
          <PaintBucket className="w-3.5 h-3.5" />
          Fill
        </button>
        <button
          type="button"
          onClick={() => !disabled && onChangeGrid(makeGrid(rows, cols))}
          disabled={disabled}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-400 bg-slate-900 border border-slate-800 hover:text-red-400 transition-colors disabled:opacity-50"
        >
          <Eraser className="w-3.5 h-3.5" />
          Clear
        </button>
        {paint === "double" && cols < 2 && (
          <span className="text-[10px] font-semibold text-amber-500/80">
            Double seats need at least 2 columns.
          </span>
        )}
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Rows
          </span>
          <button
            type="button"
            onClick={() => resizeRows(-1)}
            disabled={disabled || rows <= 1}
            className="p-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-40"
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="w-8 text-center text-xs font-bold text-white">
            {rows}
          </span>
          <button
            type="button"
            onClick={() => resizeRows(1)}
            disabled={disabled || rows >= 30}
            className="p-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-40"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Columns
          </span>
          <button
            type="button"
            onClick={() => resizeCols(-1)}
            disabled={disabled || cols <= 1}
            className="p-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-40"
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="w-8 text-center text-xs font-bold text-white">
            {cols}
          </span>
          <button
            type="button"
            onClick={() => resizeCols(1)}
            disabled={disabled || cols >= 30}
            className="p-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-40"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div
          className="inline-block p-4 rounded-xl bg-slate-950 border border-slate-800"
          style={{ minWidth: "100%" }}
        >
          <div className="flex items-center justify-center mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">
              Screen
            </span>
            <span className="w-full max-w-md mx-3 h-1 rounded-full bg-slate-800" />
          </div>
          <div className="flex flex-col items-start gap-1">
            {grid.map((rowArr, r) => {
              const items: Array<{ col: number; cell: SeatCellType; isDoublePair: boolean }> = [];

              for (let c = 0; c < rowArr.length; c += 1) {
                const cell = rowArr[c];
                if (cell === "double" && rowArr[c + 1] === "double") {
                  items.push({ col: c, cell, isDoublePair: true });
                  c += 1;
                } else {
                  items.push({ col: c, cell, isDoublePair: false });
                }
              }

              // A pair is rendered as one merged control spanning exactly
              // two grid columns, so every row keeps the same column pitch.
              const cells: ReactNode[] = items.map(({ col, cell, isDoublePair }) =>
                isDoublePair ? (
                  <button
                    key={`double-${r}-${col}`}
                    type="button"
                    onClick={() => setCell(r, col)}
                    disabled={disabled}
                    title={`${paintLabel(r)}${col + 1}-${col + 2} (double)`}
                    className={`col-span-2 flex h-6 w-[calc(4rem_+_0.375rem)] items-center justify-center rounded-sm transition-colors disabled:cursor-default ${CELL_STYLES.double}`}
                  >
                    <span className="flex items-center justify-center gap-0.5">
                      <span className="h-3 w-2 rounded-[2px] bg-rose-200/70" />
                      <span className="h-3 w-px bg-rose-950/70" />
                      <span className="h-3 w-2 rounded-[2px] bg-rose-200/70" />
                    </span>
                  </button>
                ) : (
                  <button
                    key={`cell-${r}-${col}`}
                    type="button"
                    onClick={() => setCell(r, col)}
                    disabled={disabled}
                    title={`${paintLabel(r)}${col + 1} (${cell})`}
                    className={`h-6 w-8 rounded-sm transition-colors disabled:cursor-default ${CELL_STYLES[cell]}`}
                  />
                ),
              );

              return (
                <div key={r} className="flex items-center gap-1.5">
                  <span className="w-5 text-right text-[10px] font-bold text-slate-600 pr-1">
                    {paintLabel(r)}
                  </span>
                  <div
                    className="inline-grid gap-1.5"
                    style={{
                      gridTemplateColumns: `repeat(${cols}, 2rem)`,
                    }}
                  >
                    {cells}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatLayoutBuilder;
