export default function FilterBar({ options, activeFilters, onChange, onReset }) {
  const { climates = [], vibes = [], budgets = [] } = options;
  const hasActiveFilters = Object.values(activeFilters).some(Boolean);

  const Select = ({ label, field, values }) => (
    <label className="flex flex-col gap-1">
      <span className="font-mono text-[10px] uppercase tracking-widest text-paper/40">{label}</span>
      <select
        value={activeFilters[field] || ""}
        onChange={(e) => onChange(field, e.target.value)}
        className="rounded-lg border border-dusk-light bg-dusk-deep px-3 py-2 font-body text-sm text-paper focus:border-amber"
      >
        <option value="">All</option>
        {values.map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="flex flex-wrap items-end gap-4">
      <Select label="Climate" field="climate" values={climates} />
      <Select label="Vibe" field="vibe" values={vibes} />
      <Select label="Budget" field="budget" values={budgets} />
      {hasActiveFilters && (
        <button
          onClick={onReset}
          className="rounded-lg border border-paper/20 px-3 py-2 font-body text-sm text-paper/60 transition hover:border-amber hover:text-amber"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
