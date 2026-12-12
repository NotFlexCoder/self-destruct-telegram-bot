import "dotenv/config";
import express from "express";
import { createContext } from "./core/context.js";
import { addGlobal, injectRouter } from "./core/global.js";
import { buildRouter, watchCommandFolder } from "./core/loader.js";
import { isValidUpdate, verifyTGRequest } from "./core/security.js";
import { genSuggest } from "./auto-generate/gen-suggest.js";
import { handleUpdate } from "./lib/engine/pipeline.js";
import { startSweeper, sweepNow } from "./lib/engine/queue.js";
import { SERVERLESS, afterResponse } from "./lib/engine/runtime.js";
import { ensureWebhook } from "./lib/engine/webhook.js";

const app = express();
app.use(express.json());

ensureWebhook().catch((err) => console.error("[webhook]", err.message));

if (!SERVERLESS) {
  await watchCommandFolder();
  try {
    genSuggest();
  } catch (err) {
    console.error("[suggest]", err.message);
  }
}

async function getRouter() {
  const router = await buildRouter();
  injectRouter(router);
  return router;
}

app.post("*", async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");

  try {
    if (!verifyTGRequest(req)) return res.status(403).send("Forbidden");

    const body = req.body;
    if (!isValidUpdate(body)) return res.status(200).send("OK");

    const flex = createContext(body, req.headers);
    addGlobal(flex);

    const router = await getRouter();
    await handleUpdate(flex, router);
  } catch (err) {
    console.error("[error]", err.message, err.stack);
  }

  res.status(200).send("OK");
  if (SERVERLESS) await afterResponse();
});

function authorizedCron(req) {
  const secret = process.env.WEBHOOK_SECRET;
  const cron = process.env.CRON_SECRET;
  const key = req.query.key ?? req.headers["x-sweep-key"];
  if (secret && key === secret) return true;
  return Boolean(cron) && req.headers.authorization === `Bearer ${cron}`;
}

app.get(["/sweep", "/api/sweep"], async (req, res) => {
  if (!authorizedCron(req)) return res.status(403).send("Forbidden");
  await sweepNow();
  res.status(200).send("OK");
});

app.get(["/", "/api"], (_req, res) => res.send("OK"));

if (!SERVERLESS) {
  startSweeper();
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export default app;
