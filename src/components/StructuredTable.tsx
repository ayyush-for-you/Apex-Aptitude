import type { DataTable } from '../types/exam';

function isNumericLikeCell(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed === '\u2014' || trimmed === '-') return true;
  return /^[₹$+\-\u2212]?\d[\d,.]*(?:\s*%|\s*:\s*\d+)?$/.test(trimmed);
}

export function StructuredTable({ table }: { table: DataTable }) {
  const numericCols = table.headers.map((_, colIdx) => {
    if (colIdx === 0) return false;
    return table.rows.every((row) => isNumericLikeCell(row[colIdx] ?? ''));
  });

  return (
    <div className="liquid-glass overflow-hidden rounded-2xl">
      {table.title && (
        <div className="border-b border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium tracking-wide text-white/90">
          {table.title}
        </div>
      )}
      <div className="max-h-80 overflow-x-auto overflow-y-auto">
        <table className="w-full min-w-[460px] border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-slate-900/90 backdrop-blur-md">
            <tr>
              {table.headers.map((header, idx) => (
                <th
                  key={idx}
                  scope="col"
                  className={`border-b border-white/15 px-3.5 py-2.5 text-xs font-medium text-white ${
                    numericCols[idx] ? 'text-right' : 'text-left'
                  }`}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className={rIdx % 2 === 0 ? 'bg-white/[0.02]' : 'bg-white/[0.06]'}
              >
                {row.map((cell, cIdx) => {
                  const isNumeric = numericCols[cIdx];
                  return (
                    <td
                      key={cIdx}
                      className={`border-b border-white/10 px-3.5 py-2.5 text-white/90 ${
                        isNumeric
                          ? 'text-right font-mono tabular-nums whitespace-nowrap'
                          : 'text-left font-medium'
                      }`}
                    >
                      {cell}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.notes && table.notes.length > 0 && (
        <div className="border-t border-white/15 bg-white/5 px-4 py-3 text-xs leading-relaxed text-white/80">
          <div className="mb-1 font-medium text-white">Notes</div>
          <ul className="space-y-1">
            {table.notes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
