import {cameraShake} from '../../lib/stickman/cameraShake';
import {panels, set} from '../VengeanceFourPathsEp01/choreography';
import {JUDGMENT_STAGE1_IMPACTS, judgmentStage1Motion} from './motion';

export function judgmentStage1CameraAt(f: number, state = judgmentStage1Motion(f)) {
  const w = panels.width; // 1074
  const sky = panels.floorOffsets[1] - set.panelGround; // -328
  const h = (panels.rowHeights[1] - 6) / ((1080 - 6) / panels.width); // 358
  const {name, u} = state.scene;

  let z = 1.0, x = w / 2, y = -sky + h / 2;
  if (name === 'alleyAmbush' || name === 'evidenceBoard' || name === 'warehouseBreak' || name === 'rooftopFight' || name === 'courtGavel' || name === 'prisonBars') {
    z = 1.0 + 0.02 * u;
    x = 537;
    y = 507;
  } else if (name === 'curbDrop' || name === 'cuffBooking' || name === 'rooftopDangle' || name === 'precinctWalk') {
    z = 1.0;
    x = 537;
    y = 507;
  }

  const cue = JUDGMENT_STAGE1_IMPACTS.find((k) => f >= k && f - k < 8);
  const kick = cue === undefined ? {x: 0, y: 0} : cameraShake(f, cue, 11, 8, 'path1');
  if (cue !== undefined) z += 0.06 * (1 - (f - cue) / 8);

  const bound = (v: number, minV: number, maxV: number) => Math.max(minV, Math.min(maxV, v));
  x = bound(x + kick.x, w / (2 * z), w - w / (2 * z));
  y = bound(y + kick.y, -sky + h / (2 * z), -sky + h - h / (2 * z));
  return {z, x, y, sky, h, w};
}
