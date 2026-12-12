import { sweepNow, holdUntilDue } from "./queue.js";

export const SERVERLESS = Boolean(process.env.VERCEL);

const HOLD_MS = Number(process.env.HOLD_MS ?? 20000);

async function settle() {
  try {
    await sweepNow();
    if (HOLD_MS > 0) await holdUntilDue(HOLD_MS);
  } catch (err) {
    console.error("[runtime]", err.message);
  }
}

export async function afterResponse() {
  const work = settle();
  try {
    const { waitUntil } = await import("@vercel/functions");
    waitUntil(work);
  } catch {
    await work;
  }
}
