import path from "node:path";
import fs from "node:fs";
import { execSync } from "node:child_process";
import {
  installWhisperCpp,
  downloadWhisperModel,
  transcribe,
  toCaptions,
} from "@remotion/install-whisper-cpp";

const root = process.cwd();
const whisperPath = path.join(root, "whisper.cpp");
const model = "medium";
const version = "1.5.5";

await installWhisperCpp({ to: whisperPath, version });
await downloadWhisperModel({ model, folder: whisperPath });

const wav = path.join(root, "voiceover-16k.wav");
execSync(
  `ffmpeg -y -v error -i public/voiceover/voiceover.mp3 -ar 16000 -ac 1 ${wav}`,
);

const output = await transcribe({
  inputPath: wav,
  whisperPath,
  whisperCppVersion: version,
  model,
  language: "ar",
  tokenLevelTimestamps: true,
});
fs.rmSync(wav);

const { captions } = toCaptions({ whisperCppOutput: output });
fs.writeFileSync(
  path.join(root, "src/captions.json"),
  JSON.stringify(captions, null, 2),
);
console.log(captions.map((c) => `${(c.startMs / 1000).toFixed(2)} ${c.text}`).join("\n"));
