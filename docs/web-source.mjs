import { identityMapping } from "./web-core.mjs";

/** Commit a parsed, fingerprinted table only if it is still the latest choice. */
export async function replaceSource(state, workflow, index, read) {
  const current = state[workflow];
  const slot = workflow === "audit" ? 0 : index;
  const token = Symbol();
  current.tokens ??= [];
  current.tokens[slot] = token;
  const isCurrent = () => state[workflow] === current && current.tokens[slot] === token;

  try {
    const source = await read();
    if (!isCurrent()) return false;
    const mapping = identityMapping(source.table.headers);
    if (workflow === "audit") {
      current.source = source;
      current.mapping = mapping;
    } else {
      current.sources[index] = source;
      current.mappings[index] = mapping;
      current.decisions = [];
    }
    current.result = null;
    return true;
  } catch (error) {
    if (isCurrent()) throw error;
    return false;
  }
}

/** Capture the session before fetching the examples. Skip any slot the user touched. */
export async function loadInitialExamples(state, fetchExamples, loadSample) {
  const slots = [
    ["audit", state.audit, 0, "demo"],
    ["comparison", state.comparison, 0, "reviewer_a"],
    ["comparison", state.comparison, 1, "reviewer_b"],
  ];
  await fetchExamples();
  const pending = [];
  for (const [workflow, initial, index, key] of slots) {
    if (state[workflow] === initial && !initial.tokens?.[index]) {
      pending.push(loadSample(workflow, index, key));
    }
  }
  await Promise.all(pending);
}
