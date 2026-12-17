import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = new URL('.', import.meta.url);
const request = JSON.parse(await readFile(new URL('./audio_request.json', root), 'utf8'));
const output = new URL('./assets/voice-elevenlabs/', root);
await mkdir(output, { recursive: true });

const voiceId = 'JBFqnCBsd6RMkjVDRZzb'; // George, voz predefinida suportada pela conta.
for (const [index, line] of request.lines.entries()) {
  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`, {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({
    text: line.text,
    model_id: 'eleven_v4', language_code: 'pt', output_format: 'mp3_44100_128',
    previous_text: request.lines[index - 1]?.text, next_text: request.lines[index + 1]?.text,
    voice_settings: { stability: 0.7, similarity_boost: 0.5 },
  }) });
  if (!response.ok) throw new Error(`ElevenLabs ${response.status}: ${await response.text()}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  await writeFile(new URL(`./${line.id}.mp3`, output), bytes);
}
