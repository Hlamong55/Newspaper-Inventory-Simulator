
import { useState } from "react";

// ============================================
// 1. Fixed LCG Parameters

const LCG = {
  a: 1103515245,
  c: 12345,
  m: 2147483648,
};

// ============================================
// 2. Input Field Configuration

const fields = {
  orderSize: {
    label: "Order Quantity",
    unit: "Newspapers / Day",
    min: 0,
    max: 1000,
    step: 1,
    hint: "Total newspapers purchased each day.",
  },

  days: {
    label: "Simulation Duration",
    unit: "Days",
    min: 1,
    max: 10000,
    step: 1,
    hint: "Use 20 days for the lab report.",
  },

  seed: {
    label: "Initial Seed (X₀)",
    unit: "LCG Seed",
    min: 0,
    max: 4294967295,
    step: 1,
    hint: "The same seed generates the same random sequence.",
  },

  cost: {
    label: "Purchase Cost",
    unit: "$ / Newspaper",
    min: 0,
    max: 1000,
    step: 0.01,
    hint: "Cost of purchasing one newspaper.",
  },

  price: {
    label: "Selling Price",
    unit: "$ / Newspaper",
    min: 0,
    max: 1000,
    step: 0.01,
    hint: "Selling price of one newspaper.",
  },

  scrap: {
    label: "Unsold paper Value",
    unit: "$ / Newspaper",
    min: 0,
    max: 1000,
    step: 0.01,
    hint: "Scrap value received for each unsold paper.",
  },

  lostProfit: {
    label: "Lost Profit",
    unit: "$ / Unmet Demand",
    min: 0,
    max: 1000,
    step: 0.01,
    hint: "Lost profit for each newspaper demanded.",
  },
};

// ============================================
// 3. High Contrast Input Styling

const inputClass = `
  mt-2
  w-full
  rounded-lg
  border-2
  border-slate-300
  bg-white
  px-4
  py-3
  text-base
  font-semibold
  text-slate-950
  shadow-sm
  outline-none
  transition
  placeholder:text-slate-600
  focus:border-indigo-700
  focus:ring-2
  focus:ring-indigo-200
  disabled:bg-slate-100
  disabled:text-slate-600
`;

// ============================================
// 4. Default Form Values

function getInitialValues(defaults = {}) {
  return {
    orderSize: String(defaults.orderSize ?? 70),
    days: String(defaults.days ?? 20),
    seed: String(defaults.seed ?? 42),

    cost: String(defaults.cost ?? 0.33),
    price: String(defaults.price ?? 0.50),
    scrap: String(defaults.scrap ?? 0.05),
    lostProfit: String(defaults.lostProfit ?? 0.17),
  };
}

// ============================================
// 5. Reusable Input Component

function Field({
  name,
  value,
  onChange,
  disabled,
}) {
  const field = fields[name];

  return (
    <div className="min-w-0">

      <label
        htmlFor={`field-${name}`}
        className="flex flex-wrap items-center justify-between gap-2"
      >
        <span className="text-sm font-bold text-slate-950">
          {field.label}
        </span>

        <span className="text-xs font-semibold text-slate-800">
          {field.unit}
        </span>
      </label>

      <input
        id={`field-${name}`}
        name={name}
        type="number"
        inputMode={
          field.step === 1
            ? "numeric"
            : "decimal"
        }
        min={field.min}
        max={field.max}
        step={field.step}
        required={name !== "seed"}
        placeholder={
          name === "seed"
            ? "Leave blank for automatic seed"
            : undefined
        }
        value={value}
        onChange={onChange}
        disabled={disabled}
        aria-describedby={`hint-${name}`}
        className={inputClass}
      />

      <p
        id={`hint-${name}`}
        className="mt-2 text-xs font-medium leading-5 text-slate-700"
      >
        {field.hint}
      </p>

    </div>
  );
}

// ============================================
// 6. Section Header

function CardHeader({
  number,
  title,
  subtitle,
}) {
  return (
    <div className="mb-5 flex items-start gap-3 border-b-2 border-slate-200 pb-4">

      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-sm font-bold text-white">
        {number}
      </div>

      <div>
        <h3 className="text-base font-extrabold text-slate-950">
          {title}
        </h3>

        <p className="mt-1 text-sm font-medium leading-5 text-slate-700">
          {subtitle}
        </p>
      </div>

    </div>
  );
}



// ============================================
// 7. Main Input Form

export default function InputForm({
  defaults = {},
  loading = false,
  onRun,
  onCompare,
}) {
  const [values, setValues] = useState(() =>
    getInitialValues(defaults)
  );

  const [error, setError] = useState("");

  // ==========================================
  // 8. Handle Field Changes

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  // ==========================================
  // 9. Change LCG Seed

  function changeSeed(seed) {
    setValues((previous) => ({
      ...previous,
      seed,
    }));

    setError("");
  }

  // ==========================================
  // 10. Effective Seed Display

  const effectiveSeed =
    values.seed === ""
      ? "Auto-generated"
      : Number.isFinite(Number(values.seed))
        ? String(Number(values.seed) % LCG.m)
        : "Invalid Seed";

  // ==========================================
  // 11. Input Validation
  // ==========================================

  function getParams() {
    const params = {
      orderSize: Number(values.orderSize),
      days: Number(values.days),

      seed:
        values.seed === ""
          ? ""
          : Number(values.seed),

      cost: Number(values.cost),
      price: Number(values.price),
      scrap: Number(values.scrap),
      lostProfit: Number(values.lostProfit),
    };

    for (const [name, value] of Object.entries(params)) {
      if (name === "seed" && value === "") {
        continue;
      }

      const field = fields[name];

      if (
        values[name] === "" ||
        !Number.isFinite(value) ||
        value < field.min ||
        value > field.max
      ) {
        setError(
          `Please enter a valid value for ${field.label}.`
        );
        return null;
      }

      if (
        field.step === 1 &&
        !Number.isInteger(value)
      ) {
        setError(
          `${field.label} must be a whole number.`
        );
        return null;
      }
    }

    if (params.price < params.cost) {
      setError(
        "Selling Price must be equal to or greater than Purchase Cost."
      );
      return null;
    }

    if (params.scrap > params.cost) {
      setError(
        "Unsold Newspaper Value cannot exceed Purchase Cost."
      );
      return null;
    }

    setError("");

    return params;
  }

  // ==========================================
  // 12. Run Simulation
  // ==========================================

  function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    const params = getParams();

    if (params && typeof onRun === "function") {
      onRun(params);
    }
  }

  // ==========================================
  // 13. Compare Order Sizes
  // ==========================================

  function handleCompare(event) {
    if (loading) return;

    const form = event.currentTarget.form;

    if (form && !form.reportValidity()) {
      return;
    }

    const params = getParams();

    if (
      params &&
      typeof onCompare === "function"
    ) {
      onCompare(params);
    }
  }

  // ==========================================
  // 14. Reset Form
  // ==========================================

  function handleReset() {
    setValues(getInitialValues(defaults));
    setError("");
  }

  // ==========================================
  // 15. User Interface
  // ==========================================

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >

      {/* =====================================
          Simulation & LCG Settings
      ===================================== */}

      <div className="grid gap-6 xl:grid-cols-2">

        {/* Section 01 */}
        <section className="rounded-xl border-2 border-slate-200 bg-slate-50 p-5 shadow-sm">

          <CardHeader
            number="01"
            title="Simulation Settings"
            subtitle="Configure newspaper order quantity and simulation duration."
          />

          <div className="space-y-6">

            <Field
              name="orderSize"
              value={values.orderSize}
              onChange={handleChange}
              disabled={loading}
            />

            <Field
              name="days"
              value={values.days}
              onChange={handleChange}
              disabled={loading}
            />

          </div>
        </section>

        {/* Section 02 */}
        <section className="rounded-xl border-2 border-indigo-200 bg-indigo-50 p-5 shadow-sm">

          <CardHeader
            number="02"
            title="LCG Random Number Generator"
            subtitle="Generate reproducible random digits using the Linear Congruential Method."
          />

          {/* LCG Formula */}
          <div className="rounded-lg border-2 border-indigo-200 bg-white p-4">

            <p className="text-xs font-extrabold uppercase tracking-wide text-indigo-950">
              Linear Congruential Method
            </p>

            <p className="mt-2 break-words font-mono text-base font-bold text-slate-950">
              X(n+1) = (a × X(n) + c) mod m
            </p>

            <p className="mt-2 text-xs font-semibold text-slate-800">
              Two random digits (00–99) are generated per day.
            </p>

          </div>

          {/* Editable Seed */}
          <div className="mt-3">

            <Field
              name="seed"
              value={values.seed}
              onChange={handleChange}
              disabled={loading}
            />

            <div className="mt-2 flex flex-wrap gap-3">

              <button
                type="button"
                disabled={loading}
                onClick={() => changeSeed("42")}
                className="rounded-lg border-2 border-indigo-300 bg-white px-4 py-2 text-xs font-bold text-indigo-950 hover:bg-indigo-100 disabled:opacity-50"
              >
                Use Seed 42
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => changeSeed("")}
                className="rounded-lg border-2 border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-950 hover:bg-slate-100 disabled:opacity-50"
              >
                Auto Seed
              </button>

            </div>
          </div>

          {/* Fixed LCG Parameters */}
          <div className="mt-5 grid gap-4 sm:grid-cols-3">

            {[
              ["a", "Multiplier"],
              ["c", "Increment"],
              ["m", "Modulus"],
            ].map(([key, label]) => (
              <div
                key={key}
                className="min-w-0"
              >

                <label
                  htmlFor={`lcg-${key}`}
                  className="block text-xs font-extrabold text-slate-950"
                >
                  {label} ({key})
                </label>

                <input
                  id={`lcg-${key}`}
                  type="text"
                  value={String(LCG[key])}
                  readOnly
                  className="mt-2 w-full rounded-lg border-2 border-slate-300 bg-white px-3 py-3 font-mono text-sm font-bold text-slate-950 shadow-sm"
                />

              </div>
            ))}
          </div>

          {/* Seed Information */}
          <div className="mt-3 rounded-lg border-2 border-slate-200 bg-white p-3">

            <p className="text-sm font-bold text-slate-950">
              Effective Seed:
              <span className="ml-2 font-mono text-indigo-950">
                {effectiveSeed}
              </span>
            </p>

            <p className="mt-1 text-xs font-semibold leading-5 text-slate-800">
              Multiplier, Increment and Modulus are
              fixed by the backend.
              Only the seed is editable.
            </p>

          </div>
        </section>
      </div>

      {/* =====================================
          Section 03: Pricing Assumptions
      ===================================== */}

      <section className="rounded-xl border-2 border-slate-200 bg-white p-5 shadow-sm">

        <CardHeader
          number="03"
          title="Pricing Assumptions"
          subtitle="Configure the financial values used in the newspaper simulation."
        />

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">

          <Field
            name="cost"
            value={values.cost}
            onChange={handleChange}
            disabled={loading}
          />

          <Field
            name="price"
            value={values.price}
            onChange={handleChange}
            disabled={loading}
          />

          <Field
            name="scrap"
            value={values.scrap}
            onChange={handleChange}
            disabled={loading}
          />

          {/* Editable Lost Profit */}
          <Field
            name="lostProfit"
            value={values.lostProfit}
            onChange={handleChange}
            disabled={loading}
          />

        </div>

      </section>

      {/* =====================================
          Validation Error
      ===================================== */}

      {error && (
        <div
          role="alert"
          className="rounded-lg border-2 border-red-400 bg-red-50 px-4 py-3"
        >
          <p className="text-sm font-bold text-red-950">
            {error}
          </p>
        </div>
      )}

      {/* =====================================
          Section 04: Action Buttons
      ===================================== */}

      <div className="flex flex-col gap-5 rounded-xl border-2 border-slate-200 bg-slate-50 p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">

        <div>
          <h3 className="text-base font-extrabold text-slate-950">
            Ready to Simulate
          </h3>

          <p className="mt-1 text-sm font-semibold leading-5 text-slate-800">
            Run the simulation or compare newspaper
            order quantities using the LCG method.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            type="button"
            disabled={loading}
            onClick={handleReset}
            className="rounded-lg border-2 border-slate-400 bg-white px-5 py-3 text-sm font-bold text-slate-950 hover:bg-slate-200 disabled:opacity-50"
          >
            Reset
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={handleCompare}
            className="rounded-lg border-2 border-indigo-700 bg-white px-5 py-3 text-sm font-bold text-indigo-950 hover:bg-indigo-100 disabled:opacity-50"
          >
            {loading
              ? "Processing..."
              : "Compare Order Sizes"}
          </button>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-slate-950 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-slate-800 disabled:opacity-50"
          >
            {loading
              ? "Running..."
              : "Run Simulation"}
          </button>

        </div>
      </div>

    </form>
  );
}
