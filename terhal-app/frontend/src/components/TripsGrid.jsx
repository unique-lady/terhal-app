import { useEffect, useState } from "react";
import { getDestinations, getFilterOptions } from "../api/client.js";
import DestinationCard from "./DestinationCard.jsx";
import FilterBar from "./FilterBar.jsx";

export default function TripsGrid() {
  const [destinations, setDestinations] = useState([]);
  const [options, setOptions] = useState({});
  const [filters, setFilters] = useState({ climate: "", vibe: "", budget: "" });
  const [status, setStatus] = useState("loading"); // loading | ready | error

  useEffect(() => {
    getFilterOptions()
      .then(setOptions)
      .catch(() => {});
  }, []);

  useEffect(() => {
    setStatus("loading");
    getDestinations(filters)
      .then((data) => {
        setDestinations(data.destinations);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [filters]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleReset = () => setFilters({ climate: "", vibe: "", budget: "" });

  return (
    <section id="trips" className="mx-auto max-w-6xl px-6 py-20">
      <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.3em] text-teal">Now Boarding</p>
          <h2 className="font-display text-3xl font-semibold text-paper">Recommended Trips</h2>
        </div>
        <FilterBar options={options} activeFilters={filters} onChange={handleFilterChange} onReset={handleReset} />
      </div>

      {status === "loading" && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl border border-dusk-light bg-dusk-deep/60" />
          ))}
        </div>
      )}

      {status === "error" && (
        <p className="rounded-xl border border-stamp/40 bg-stamp/10 px-4 py-3 text-sm text-stamp">
          Couldn't reach the Terhal API. Make sure the backend server is running on the configured port.
        </p>
      )}

      {status === "ready" && destinations.length === 0 && (
        <p className="text-paper/60">No destinations match those filters yet - try clearing one.</p>
      )}

      {status === "ready" && destinations.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((d) => (
            <DestinationCard key={d.id} destination={d} />
          ))}
        </div>
      )}
    </section>
  );
}
