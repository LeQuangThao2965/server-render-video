import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';

const cli = fileURLToPath(new URL('../../review.py', import.meta.url));

// Run before credentials, network or render operations. The CLI fails closed.
export function requireReview(composition, props, offline = false) {
  const args = [cli, 'release', composition, ...(offline ? ['--offline-ci'] : [])];
  try {
    const report = JSON.parse(execFileSync(process.env.PYTHON || 'python', args, {encoding:'utf8'}));
    if (!['READY', 'EXEMPT'].includes(report.status)) throw Error('Review incomplete');
    if (report.status === 'READY' && !isDeepStrictEqual(JSON.parse(props), report.props)) {
      throw Error('Composition props differ from the reviewed settings.');
    }
  } catch (error) {
    throw Error(error.stdout || error.message);
  }
}
