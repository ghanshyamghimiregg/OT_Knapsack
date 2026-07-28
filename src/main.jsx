import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const palette = ['#1F4D3D', '#33506B', '#9C4B34', '#B8862F', '#526D5C', '#8F6B36'];

const coreItems = [
  { name: 'A', w: 2, v: 3 },
  { name: 'B', w: 3, v: 4 },
  { name: 'C', w: 4, v: 5 },
  { name: 'D', w: 5, v: 6 }
];

const demoItems = [
  { name: 'Laptop', w: 3, v: 8 },
  { name: 'Camera', w: 2, v: 6 },
  { name: 'Books', w: 4, v: 3 },
  { name: 'Water', w: 2, v: 5 }
];

function snapshot(table) {
  return table.map((row) => row.slice());
}

function computeDP(items, capacity) {
  const table = Array.from({ length: items.length + 1 }, () => Array(capacity + 1).fill(0));
  const steps = [{ type: 'base', i: 0, w: 0, table: snapshot(table) }];

  for (let i = 1; i <= items.length; i += 1) {
    for (let w = 0; w <= capacity; w += 1) {
      const item = items[i - 1];
      const exclude = table[i - 1][w];
      let include = null;
      let decision = 'forced-exclude';

      if (item.w <= w) {
        include = item.v + table[i - 1][w - item.w];
        decision = include > exclude ? 'include' : 'exclude';
      }

      table[i][w] = decision === 'include' ? include : exclude;
      steps.push({ type: 'cell', i, w, item, exclude, include, decision, chosen: table[i][w], table: snapshot(table) });
    }
  }

  return { table, steps };
}

function traceSolution(table, items, capacity) {
  let w = capacity;
  const selected = [];
  const path = [{ i: items.length, w }];

  for (let i = items.length; i >= 1; i -= 1) {
    if (table[i][w] !== table[i - 1][w]) {
      selected.push(i - 1);
      w -= items[i - 1].w;
    }
    path.push({ i: i - 1, w });
  }

  return { selected: selected.reverse(), path };
}

function pct(value, total) {
  return total <= 0 ? 0 : Math.max(0, Math.min(100, (value / total) * 100));
}

function Section({ id, number, eyebrow, title, children }) {
  return (
    <section id={id}>
      <div className="wrap">
        <div className="eyebrow"><span>{number}</span>{eyebrow}</div>
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
}

function BagSvg({ items, selected, capacity, compact = false }) {
  const selectedItems = selected.map((idx) => items[idx]).filter(Boolean);
  const usedW = selectedItems.reduce((sum, item) => sum + item.w, 0);
  const usedV = selectedItems.reduce((sum, item) => sum + item.v, 0);
  const fill = pct(usedW, capacity);

  return (
    <svg viewBox={compact ? '0 0 160 190' : '0 0 260 230'} role="img" aria-label="Knapsack capacity visualization">
      <defs>
        <clipPath id={compact ? 'bagClipSmall' : 'bagClipLarge'}>
          <path d={compact ? 'M31 72 L25 166 Q25 177 37 177 L123 177 Q135 177 135 166 L129 72 Z' : 'M58 72 L44 176 Q44 194 62 194 L198 194 Q216 194 216 176 L202 72 Z'} />
        </clipPath>
      </defs>
      <path d={compact ? 'M31 72 L25 166 Q25 177 37 177 L123 177 Q135 177 135 166 L129 72 Z' : 'M58 72 L44 176 Q44 194 62 194 L198 194 Q216 194 216 176 L202 72 Z'} fill="var(--paper-alt)" stroke="var(--green-deep)" strokeWidth="2.4" />
      <path d={compact ? 'M54 72 L54 51 Q54 30 80 30 Q106 30 106 51 L106 72' : 'M90 72 L90 43 Q90 18 130 18 Q170 18 170 43 L170 72'} fill="none" stroke="var(--green-deep)" strokeWidth="6" strokeLinecap="round" />
      <rect x={compact ? 31 : 58} y={compact ? 70 : 69} width={compact ? 98 : 144} height={compact ? 12 : 15} fill="var(--green-deep)" />
      <g clipPath={`url(#${compact ? 'bagClipSmall' : 'bagClipLarge'})`}>
        <rect x={compact ? 24 : 44} y={(compact ? 177 : 194) - fill * (compact ? 1.05 : 1.22)} width={compact ? 112 : 172} height={fill * (compact ? 1.05 : 1.22)} fill={usedW > capacity ? 'var(--rust-soft)' : 'var(--amber-soft)'} />
        {selectedItems.map((item, pos) => {
          const x = (compact ? 45 : 76) + (pos % 3) * (compact ? 28 : 36);
          const h = Math.min(compact ? 64 : 78, 18 + item.w * 8);
          const y = (compact ? 150 : 174) - h - Math.floor(pos / 3) * 17;
          const index = items.indexOf(item);
          return (
            <g key={`${item.name}-${pos}`}>
              <rect x={x} y={Math.max(compact ? 64 : 58, y)} width={compact ? 24 : 30} height={h} rx="3" fill={palette[index % palette.length]} opacity=".92" />
              <text x={x + (compact ? 12 : 15)} y={Math.max(compact ? 77 : 72, y + 15)} textAnchor="middle" fontFamily="JetBrains Mono" fontSize={compact ? 8 : 10} fill="white">{index + 1}</text>
            </g>
          );
        })}
      </g>
      <line x1={compact ? 20 : 36} y1={compact ? 114 : 122} x2={compact ? 140 : 224} y2={compact ? 114 : 122} stroke={usedW > capacity ? 'var(--rust)' : 'var(--green-deep)'} strokeWidth="1.4" strokeDasharray="4 4" />
      <text x={compact ? 80 : 130} y={compact ? 18 : 214} textAnchor="middle" fontFamily="JetBrains Mono" fontSize={compact ? 10 : 11} fill="var(--green-deep)">w={usedW}/{capacity} · v={usedV}</text>
    </svg>
  );
}

function Hero() {
  return (
    <header className="hero">
      <div className="wrap hero-grid">
        <div>
          <div className="eyebrow">Optimization Theory · Case Study</div>
          <h1>Knapsack Problem in Optimization Theory</h1>
          <p className="subtitle">Mathematical + Visual Understanding</p>
          <p className="lead">A rigorous visual explanation of how optimal choices are made when value must be maximized under a hard capacity constraint.</p>
          <div className="tagpills">
            <span>Combinatorial Optimization</span>
            <span>Dynamic Programming</span>
            <span>0/1 Decisions</span>
          </div>
          <div className="author">
            <b>Ghanshyam Ghimire</b>
            <span>B.Tech AI · 4th Semester · School of Engineering, Kathmandu University</span>
          </div>
        </div>
        <div className="hero-visual panel">
          <BagSvg items={demoItems} selected={[0, 1, 3]} capacity={6} />
          <p>Capacity W creates the boundary. Optimization decides which whole items deserve that limited space.</p>
        </div>
      </div>
    </header>
  );
}

function DefinitionDemo() {
  const [selected, setSelected] = useState([0, 1]);
  const capacity = 6;
  const usedW = selected.reduce((sum, idx) => sum + demoItems[idx].w, 0);
  const usedV = selected.reduce((sum, idx) => sum + demoItems[idx].v, 0);

  function toggle(index) {
    setSelected((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index]);
  }

  return (
    <div className="definition-grid">
      <div>
        <p>Imagine you have a bag with limited capacity <b>W</b>. Each item has two numbers: a <b>weight</b> wᵢ and a <b>value</b> vᵢ.</p>
        <p>For every item, we make one simple decision: <b>take it</b> or <b>leave it</b>. In 0/1 Knapsack, taking half of an item is not allowed.</p>
        <div className="note">Goal: get the highest total value without crossing the weight limit.</div>
      </div>
      <div className="panel demo-card">
        <div className="demo-columns">
          <div>
            {demoItems.map((item, idx) => (
              <button key={item.name} className={`item-toggle ${selected.includes(idx) ? 'on' : ''}`} onClick={() => toggle(idx)}>
                <span>{selected.includes(idx) ? 'x=1' : 'x=0'}</span>
                <b>{item.name}</b>
                <small>w:{item.w} · v:{item.v}</small>
              </button>
            ))}
          </div>
          <BagSvg items={demoItems} selected={selected} capacity={capacity} compact />
        </div>
        <div className="capacity-line">
          <span style={{ width: `${pct(usedW, capacity)}%` }} className={usedW > capacity ? 'over' : ''} />
        </div>
        <div className="mono-row"><span>weight {usedW}/{capacity}</span><span>value {usedV}</span></div>
      </div>
    </div>
  );
}

function Formulation() {
  const [active, setActive] = useState('V');
  const rows = [
    ['V', 'V[i][w] means best value using first i items with capacity w'],
    ['not', 'V[i-1][w]: leave item i, keep the previous best value'],
    ['take', 'vᵢ + V[i-1][w-wᵢ]: take item i and add the best remaining value'],
    ['base', 'base cases: V[0][w] = 0 and V[i][0] = 0'],
    ['limit', 'if wᵢ > w, item i cannot fit, so only the not-take option is allowed']
  ];

  return (
    <div className="formula-grid">
      <div className="formula-card">
        <span>Dynamic programming state</span>
        <p className="max-line"><button onMouseEnter={() => setActive('V')} onClick={() => setActive('V')}>V[i][w] = best value from first i items within capacity w</button></p>
        <span>Base condition</span>
        <p className="max-line"><button onMouseEnter={() => setActive('base')} onClick={() => setActive('base')}>V[0][w] = 0, &nbsp; V[i][0] = 0</button></p>
        <span>Recurrence relation</span>
        <p className="dp-recurrence">
          <button onMouseEnter={() => setActive('V')} onClick={() => setActive('V')}>V[i][w]</button> = max(<br />
          <button onMouseEnter={() => setActive('not')} onClick={() => setActive('not')}>V[i-1][w]</button>,<br />
          <button onMouseEnter={() => setActive('take')} onClick={() => setActive('take')}>vᵢ + V[i-1][w-wᵢ]</button><br />
          )
        </p>
        <span>When item does not fit</span>
        <p className="max-line"><button onMouseEnter={() => setActive('limit')} onClick={() => setActive('limit')}>if wᵢ &gt; w, then V[i][w] = V[i-1][w]</button></p>
      </div>
      <div className="panel variable-card">
        {rows.map(([key, text]) => (
          <div key={key} className={active === key ? 'active' : ''}>
            <b>{key}</b>
            <span>{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Intuition() {
  const items = [
    { name: 'Tent', w: 4, v: 9 },
    { name: 'Stove', w: 3, v: 6 },
    { name: 'Food', w: 2, v: 5 },
    { name: 'Rope', w: 2, v: 3 },
    { name: 'Torch', w: 1, v: 2 }
  ];
  const [selected, setSelected] = useState([0, 2]);
  const capacity = 10;
  const usedW = selected.reduce((sum, idx) => sum + items[idx].w, 0);
  const usedV = selected.reduce((sum, idx) => sum + items[idx].v, 0);

  return (
    <div className="panel intuition">
      <div className="item-list">
        {items.map((item, idx) => (
          <button key={item.name} className={selected.includes(idx) ? 'on' : ''} onClick={() => setSelected((current) => current.includes(idx) ? current.filter((v) => v !== idx) : [...current, idx])}>
            <b>{item.name}</b><span>w:{item.w}</span><span>v:{item.v}</span>
          </button>
        ))}
      </div>
      <div className="vertical-meter">
        <div><span style={{ height: `${pct(usedW, capacity)}%` }} className={usedW > capacity ? 'over' : ''} /></div>
        <p><b>{usedW}/{capacity}</b> capacity used</p>
        <p>Total value <b>{usedV}</b></p>
        <small>{usedW > capacity ? 'Constraint violated: infeasible selection.' : 'Feasible: the decision vector satisfies the constraint.'}</small>
      </div>
    </div>
  );
}

function Algorithms() {
  const frac = [
    { name: 'Item 1', w: 10, v: 60 },
    { name: 'Item 2', w: 20, v: 100 },
    { name: 'Item 3', w: 30, v: 120 }
  ].sort((a, b) => b.v / b.w - a.v / a.w);
  let remaining = 50;

  return (
    <div className="algo-grid">
      <div className="panel algo">
        <h3>Fractional Knapsack <span>Greedy</span></h3>
        <p>Sort by value density vᵢ/wᵢ and take as much as possible. This is optimal only when partial items are allowed.</p>
        {frac.map((item) => {
          const fraction = Math.min(1, Math.max(0, remaining / item.w));
          remaining -= item.w * fraction;
          return (
            <div className="ratio-row" key={item.name}>
              <b>{item.name}</b>
              <div><span style={{ width: `${fraction * 100}%` }} /></div>
              <small>{Math.round(fraction * 100)}%</small>
            </div>
          );
        })}
      </div>
      <div className="panel algo">
        <h3>0/1 Knapsack <span>DP</span></h3>
        <p>Whole-item decisions require comparing subproblems. The V table stores the best value using the first i items and capacity w.</p>
        <pre>V[i][w] = max(
  V[i-1][w],
  vᵢ + V[i-1][w-wᵢ]
)</pre>
      </div>
    </div>
  );
}

function DPTable({ table, items, capacity, step, path = [] }) {
  const pathSet = new Set(path.map((cell) => `${cell.i}:${cell.w}`));
  const srcA = step?.type === 'cell' ? `${step.i - 1}:${step.w}` : '';
  const srcB = step?.type === 'cell' && step.item.w <= step.w ? `${step.i - 1}:${step.w - step.item.w}` : '';

  return (
    <table className="dp-table">
      <tbody>
        <tr><th></th>{Array.from({ length: capacity + 1 }, (_, w) => <th key={w}>{w}</th>)}</tr>
        {table.map((row, i) => (
          <tr key={i}>
            <td className="rowhead">{i === 0 ? '∅' : items[i - 1].name}</td>
            {row.map((value, w) => {
              const current = step?.type === 'cell' && step.i === i && step.w === w;
              const sourceA = srcA === `${i}:${w}`;
              const sourceB = srcB === `${i}:${w}`;
              const traced = pathSet.has(`${i}:${w}`);
              const known = !step || i < step.i || (i === step.i && w <= step.w);
              return <td key={w} className={[current && 'current', sourceA && 'source-a', sourceB && 'source-b', traced && 'path', !known && 'unknown'].filter(Boolean).join(' ')}>{known ? value : '·'}</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function DPWalkthrough() {
  const capacity = 5;
  const { steps } = useMemo(() => computeDP(coreItems, capacity), []);
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const table = step.table;

  return (
    <div className="panel stepper">
      <div className="step-head">
        <div className="legend"><span className="a" />exclude source <span className="b" />include source <span className="c" />current cell</div>
        <div className="controls">
          <button onClick={() => setIndex(0)} disabled={index === 0}>First</button>
          <button onClick={() => setIndex((v) => Math.max(0, v - 1))} disabled={index === 0}>←</button>
          <b>Step {index}/{steps.length - 1}</b>
          <button onClick={() => setIndex((v) => Math.min(steps.length - 1, v + 1))} disabled={index === steps.length - 1}>→</button>
          <button onClick={() => setIndex(steps.length - 1)} disabled={index === steps.length - 1}>Last</button>
        </div>
      </div>
      <div className="step-body">
        <div className="table-wrap"><DPTable table={table} items={coreItems} capacity={capacity} step={step} /></div>
        <FormulaExplanation step={step} />
      </div>
    </div>
  );
}

function FormulaExplanation({ step }) {
  if (step.type === 'base') {
    return (
      <aside className="explain">
        <h3>Base condition</h3>
        <pre>V[0][w] = 0 and V[i][0] = 0</pre>
        <p>With no items or no capacity, the best possible value is zero.</p>
      </aside>
    );
  }

  const includeWins = step.decision === 'include';
  return (
    <aside className="explain">
      <h3>Recurrence, live</h3>
      <pre>V[{step.i}][{step.w}] = max(
  <mark className={!includeWins ? 'win' : ''}>V[{step.i - 1}][{step.w}] = {step.exclude}</mark>,
  <mark className={includeWins ? 'win' : ''}>{step.include === null ? 'unavailable' : `${step.item.v} + V[${step.i - 1}][${step.w - step.item.w}] = ${step.include}`}</mark>
) = {step.chosen}</pre>
      <p>{step.decision === 'forced-exclude'
        ? `Item ${step.item.name} weighs ${step.item.w}, so it cannot fit when w = ${step.w}.`
        : includeWins
          ? `Including item ${step.item.name} gives the larger value, so this cell records ${step.chosen}.`
          : `Excluding item ${step.item.name} is at least as good here, so the previous best is copied forward.`}</p>
    </aside>
  );
}

function InteractiveSolver() {
  const [count, setCount] = useState(4);
  const [capacity, setCapacity] = useState(10);
  const [items, setItems] = useState([
    { name: 'Item 1', w: 2, v: 3 },
    { name: 'Item 2', w: 3, v: 5 },
    { name: 'Item 3', w: 4, v: 7 },
    { name: 'Item 4', w: 5, v: 8 }
  ]);
  const [result, setResult] = useState(null);

  function resize(nextCount) {
    const n = Math.max(1, Math.min(8, Number(nextCount) || 1));
    setCount(n);
    setItems((current) => Array.from({ length: n }, (_, idx) => current[idx] || { name: `Item ${idx + 1}`, w: idx + 2, v: idx * 2 + 3 }));
    setResult(null);
  }

  function solve() {
    const cleanItems = items.map((item, idx) => ({ name: `Item ${idx + 1}`, w: Math.max(1, Number(item.w) || 1), v: Math.max(0, Number(item.v) || 0) }));
    const cleanCapacity = Math.max(1, Math.min(60, Number(capacity) || 1));
    const dp = computeDP(cleanItems, cleanCapacity);
    const traced = traceSolution(dp.table, cleanItems, cleanCapacity);
    setCapacity(cleanCapacity);
    setItems(cleanItems);
    setResult({ ...dp, ...traced, items: cleanItems, capacity: cleanCapacity });
  }

  return (
    <div className="panel solver">
      <div className="solver-form">
        <label>Number of items <input type="number" min="1" max="8" value={count} onChange={(event) => resize(event.target.value)} /></label>
        <label>Capacity W <input type="number" min="1" max="60" value={capacity} onChange={(event) => setCapacity(event.target.value)} /></label>
        <button onClick={solve}>Solve instance</button>
      </div>
      <div className="editor">
        {items.map((item, idx) => (
          <div key={idx}>
            <span>#{idx + 1}</span>
            <label>weight <input type="number" min="1" value={item.w} onChange={(event) => setItems((current) => current.map((row, rowIdx) => rowIdx === idx ? { ...row, w: event.target.value } : row))} /></label>
            <label>value <input type="number" min="0" value={item.v} onChange={(event) => setItems((current) => current.map((row, rowIdx) => rowIdx === idx ? { ...row, v: event.target.value } : row))} /></label>
          </div>
        ))}
      </div>
      {result && <SolverResult result={result} />}
    </div>
  );
}

function SolverResult({ result }) {
  const selectedItems = result.selected.map((idx) => result.items[idx]);
  const maxValue = result.table[result.items.length][result.capacity];
  const usedWeight = selectedItems.reduce((sum, item) => sum + item.w, 0);

  return (
    <div className="result">
      <div className="result-stats">
        <div><b>{maxValue}</b><span>Maximum value</span></div>
        <div><b>{usedWeight}/{result.capacity}</b><span>Weight used</span></div>
      </div>
      <div className="selected-tags">
        {selectedItems.length ? selectedItems.map((item) => <span key={item.name}>{item.name} · w:{item.w} v:{item.v}</span>) : <span>No item selected</span>}
      </div>
      <div className="result-grid">
        <BagSvg items={result.items} selected={result.selected} capacity={result.capacity} />
        <div className="table-wrap"><DPTable table={result.table} items={result.items} capacity={result.capacity} path={result.path} /></div>
      </div>
      <details>
        <summary>Step-by-step breakdown</summary>
        {result.steps.filter((step) => step.type === 'cell').map((step) => <p key={`${step.i}-${step.w}`}>V[{step.i}][{step.w}] → {step.decision} → {step.chosen}</p>)}
      </details>
    </div>
  );
}

function InsightAndGreedy() {
  const greedyItems = [
    { name: 'Item 1', w: 10, v: 60 },
    { name: 'Item 2', w: 20, v: 100 },
    { name: 'Item 3', w: 30, v: 120 }
  ];
  const optimal = computeDP(greedyItems, 50);
  const traced = traceSolution(optimal.table, greedyItems, 50);

  return (
    <div className="insight-grid">
      <div className="panel">
        <h3>Optimal substructure</h3>
        <p>The best value at V[i][w] is built from smaller optimal answers: either do not take item i, or take it and use the best remaining-capacity solution.</p>
        <svg viewBox="0 0 360 170" className="mini-tree">
          <path d="M180 28 L95 85 M180 28 L265 85 M95 85 L55 140 M95 85 L135 140 M265 85 L225 140 M265 85 L305 140" />
          {[[180,28,'(3,5)'],[95,85,'(2,5)'],[265,85,'(2,2)'],[55,140,'(1,2)'],[135,140,'(1,5)'],[225,140,'(1,2)'],[305,140,'(1,0)']].map(([x,y,label], idx) => <g key={label + idx}><circle cx={x} cy={y} r="22" className={label === '(1,2)' ? 'repeat' : ''} /><text x={x} y={y + 4}>{label}</text></g>)}
        </svg>
      </div>
      <div className="panel">
        <h3>Why greedy fails</h3>
        <p>By ratio, greedy takes items 1 and 2 for value 160. DP skips item 1 and takes items 2 and 3 for value 220.</p>
        <div className="compare">
          <div><b>Greedy</b><span>1 + 2</span><strong>160</strong></div>
          <div><b>DP optimal</b><span>{traced.selected.map((idx) => idx + 1).join(' + ')}</span><strong>{optimal.table[3][50]}</strong></div>
        </div>
      </div>
    </div>
  );
}

function AISignificance() {
  return (
    <div className="ai-grid">
      {[
        ['Feature selection', 'Choose the most useful subset of features under limits on dimensionality, latency, or interpretability.'],
        ['Budgeted learning', 'Spend limited annotation or data-acquisition budget where the expected value is highest.'],
        ['Resource constraints', 'Allocate memory, compute, or energy across competing model components and requests.']
      ].map(([title, text]) => (
        <div className="panel ai-card" key={title}>
          <div className="icon" />
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}

function App() {
  return (
    <>
      <nav>
        <div className="navwrap">
          <a href="#" className="brand">Knapsack<span>.</span></a>
          <div>
            <a href="#formulation">Formulation</a>
            <a href="#walkthrough">DP</a>
            <a href="#try">Solver</a>
            <a href="#insight">Insight</a>
          </div>
        </div>
      </nav>
      <Hero />
      <Section id="define" number="01" eyebrow="Definition" title="What are we choosing?"><DefinitionDemo /></Section>
      <Section id="formulation" number="02" eyebrow="Mathematical Formulation" title="The whole problem in one simple idea"><Formulation /></Section>
      <Section id="intuition" number="03" eyebrow="Visual Intuition" title="Value grows; capacity pushes back"><Intuition /></Section>
      <Section id="algorithms" number="04" eyebrow="Algorithms" title="Greedy for fractional, DP for 0/1"><Algorithms /></Section>
      <Section id="walkthrough" number="05" eyebrow="Core Interactive Solver" title="Build the V table step by step"><DPWalkthrough /></Section>
      <Section id="try" number="06" eyebrow="Input Solver" title="Solve your own knapsack instance"><InteractiveSolver /></Section>
      <Section id="insight" number="07" eyebrow="Mathematical Insight" title="Why the table is not just bookkeeping"><InsightAndGreedy /></Section>
      <Section id="ai" number="08" eyebrow="AI Significance" title="The same constrained-choice pattern appears in AI"><AISignificance /></Section>
      <footer>Prepared by Ghanshyam Ghimire · B.Tech AI, 4th Semester · Kathmandu University · Optimization Theory</footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
