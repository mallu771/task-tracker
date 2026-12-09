const W = 150, H = 48, GX = 120, GY = 44, PAD = 24, TOP = 48;
const short = (s, n = 18) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export default function WorkflowDiagram({ states, layouts, currentId }) {
  if (!states.length) {
    return <p className="text-center text-sm text-muted-foreground">Add states to see the workflow diagram.</p>;
  }

  const edges = layouts.filter((l) => l.from_state_id && l.end_state_id);

  // column of each state = steps from the initial state
  const level = new Map();
  const queue = [];
  const starts = states.filter((s) => s.is_initial);
  (starts.length ? starts : [states[0]]).forEach((s) => { level.set(s.id, 0); queue.push(s.id); });
  while (queue.length) {
    const cur = queue.shift();
    for (const e of edges) {
      if (e.from_state_id === cur && !level.has(e.end_state_id)) {
        level.set(e.end_state_id, level.get(cur) + 1);
        queue.push(e.end_state_id);
      }
    }
  }
  const lonely = Math.max(...level.values()) + 1; // states nothing leads to
  states.forEach((s) => { if (!level.has(s.id)) level.set(s.id, lonely); });

  const cols = [];
  states.forEach((s) => { const l = level.get(s.id); (cols[l] = cols[l] || []).push(s); });

  const pos = new Map();
  cols.forEach((col, ci) =>
    col.forEach((s, ri) => pos.set(s.id, { x: PAD + ci * (W + GX), y: TOP + ri * (H + GY) })),
  );

  const maxRows = Math.max(...cols.map((c) => c.length));
  let backCount = 0;

  const drawn = edges.map((e) => {
    const a = pos.get(e.from_state_id);
    const b = pos.get(e.end_state_id);
    if (!a || !b) return null;

    // loop on the same state
    if (e.from_state_id === e.end_state_id) {
      const x1 = a.x + W * 0.35, x2 = a.x + W * 0.65;
      return { id: e.id, title: e.title, dashed: false,
        d: `M ${x1} ${a.y} C ${x1} ${a.y - 36}, ${x2} ${a.y - 36}, ${x2} ${a.y}`,
        lx: a.x + W / 2, ly: a.y - 30 };
    }

    // forward: right side of one state to left side of the next column
    if (level.get(e.end_state_id) > level.get(e.from_state_id)) {
      const x1 = a.x + W, y1 = a.y + H / 2, x2 = b.x, y2 = b.y + H / 2, dx = (x2 - x1) / 2;
      return { id: e.id, title: e.title, dashed: false,
        d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`,
        lx: (x1 + x2) / 2, ly: (y1 + y2) / 2 - 6 };
    }

    // backward: route below the states (dashed)
    const depth = 50 + backCount * 22;
    backCount += 1;
    const x1 = a.x + W / 2, y1 = a.y + H, x2 = b.x + W / 2, y2 = b.y + H;
    return { id: e.id, title: e.title, dashed: true,
      d: `M ${x1} ${y1} C ${x1} ${y1 + depth}, ${x2} ${y2 + depth}, ${x2} ${y2}`,
      lx: (x1 + x2) / 2, ly: (y1 + y2) / 2 + depth * 0.75 + 12 };
  }).filter(Boolean);

  const width = PAD * 2 + cols.length * W + (cols.length - 1) * GX;
  const baseBottom = TOP + maxRows * H + (maxRows - 1) * GY;
  const height = baseBottom + (backCount ? 50 + (backCount - 1) * 22 + 30 : 0) + PAD;

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-md border bg-background p-2">
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="mx-auto text-slate-500">
          <defs>
            <marker id="wf-arrow" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
            </marker>
          </defs>

          {drawn.map((e) => (
            <g key={e.id}>
              <path d={e.d} fill="none" stroke="currentColor" strokeWidth="1.5"
                strokeDasharray={e.dashed ? "5 4" : undefined} markerEnd="url(#wf-arrow)" />
              <text x={e.lx} y={e.ly} textAnchor="middle" fontSize="11"
                className="fill-foreground stroke-background" strokeWidth="4" paintOrder="stroke">
                {short(e.title, 22)}
              </text>
            </g>
          ))}

          {states.map((s) => {
            const p = pos.get(s.id);
            const border = s.is_initial ? "stroke-blue-600" : s.is_final ? "stroke-green-600" : "stroke-slate-400";
            return (
              <g key={s.id}>
              <rect
  x={p.x} y={p.y} width={W} height={H} rx="10"
  strokeWidth={s.id === currentId ? 3 : 2}
  className={`${s.id === currentId ? "fill-blue-100 dark:fill-blue-900" : "fill-background"} ${border}`}
/>
                <text x={p.x + W / 2} y={p.y + H / 2 + 4} textAnchor="middle" fontSize="13" className="fill-foreground">
                  {short(s.name)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
        <span><span className="mr-1 inline-block h-3 w-3 rounded-sm border-2 border-blue-600 align-middle" />Initial state</span>
        <span><span className="mr-1 inline-block h-3 w-3 rounded-sm border-2 border-green-600 align-middle" />Final state</span>
        <span><span className="mr-1 inline-block h-3 w-3 rounded-sm border-2 border-slate-400 align-middle" />Other state</span>
        <span>Arrows are transitions (layout forms). Dashed arrows go back.</span>
      </div>
    </div>
  );
}