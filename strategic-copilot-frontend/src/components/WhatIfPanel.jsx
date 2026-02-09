import { useState } from "react";

export default function WhatIfPanel({ onSimulate, disabled = false, loading = false }) {
  const [allocation, setAllocation] = useState(20);

  return (
    <div className="rounded-xl border p-4 bg-white w-full max-w-none">
      <h3 className="text-sm font-semibold mb-3 text-gray-700">
        Simulation What-If
      </h3>

      <label className="text-sm text-gray-600">
        Réallocation talent (%)
      </label>

      <input
        type="range"
        min="0"
        max="50"
        value={allocation}
        onChange={(e) => setAllocation(Number(e.target.value))}
        disabled={disabled}
        className="w-full mt-2 disabled:opacity-60"
      />

      <div className="flex justify-between text-sm mt-1">
        <span>0%</span>
        <span>{allocation}%</span>
        <span>50%</span>
      </div>

      <p className="mt-2 text-xs text-gray-500">
        Simulation uniquement. Aucune décision n’est appliquée.
      </p>

      <button
        type="button"
        onClick={() => onSimulate(allocation)}
        disabled={disabled || loading}
        className="mt-4 w-full px-4 py-2 rounded-lg
                   bg-indigo-600 text-white text-sm font-medium
                   hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed
                   active:scale-[0.98] transition"
      >
        {loading ? "Simulation…" : "Simuler"}
      </button>
    </div>
  );
}
