// Started by render.mjs: prints the samples of a sound file as 16-bit audio.
import { pathToFileURL } from "node:url";
const [file, seconds, rate] = process.argv.slice(2), n = Math.round(seconds * rate), out = Buffer.alloc(n * 2);
const sample = (await import(pathToFileURL(file).href)).default;
for (let i = 0; i < n; i++) out.writeInt16LE(Math.round(Math.tanh(sample(i / rate, i)) * 32000), i * 2);
process.stdout.write(out);
