import { mkdir, writeFile } from "node:fs/promises";
import { getAllChecklists } from "../lib/build/checklists";

const checklists = await getAllChecklists();
await mkdir("generated", { recursive: true });
await writeFile("generated/checklists.json", `${JSON.stringify(checklists)}\n`);
console.log(`Validated and generated ${checklists.length} checklists for bundling.`);
