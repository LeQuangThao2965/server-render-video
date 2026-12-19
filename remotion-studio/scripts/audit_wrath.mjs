// Read only. Evaluate actual rig and strip camera from source, without rendering.
// Delegates to the generalized audit_episode.mjs for wrath scope.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const auditEpisode = fileURLToPath(new URL('./audit_episode.mjs', import.meta.url));
const passArgs = ['--scope', 'wrath', ...process.argv.slice(2)];
try {
  const out = execFileSync(process.execPath, [auditEpisode, ...passArgs], {encoding: 'utf8'});
  process.stdout.write(out);
} catch (err) {
  if (err.stdout) process.stdout.write(err.stdout);
  process.exitCode = err.status || 1;
}
