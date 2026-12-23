import { fileURLToPath } from "node:url";
import express from "express";
import { addTodaysVisits } from "./demo.js";
import { app } from "./index.js";

// Online, this server also sends the built website, so the site and API share one address.
if (process.env.NODE_ENV === "production") {
  app.use(express.static(fileURLToPath(new URL("../../client/dist", import.meta.url))));
}

// Checked at startup and every 10 minutes, so a new day gets its sample visits.
const refresh = () => addTodaysVisits().catch((err) => console.error("Could not add sample visits:", err));
await refresh();
setInterval(refresh, 1000 * 60 * 10);

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
