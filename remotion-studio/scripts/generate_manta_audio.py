"""MANTA-09 audio planner. Only explicit --voice or --sfx requests generate audio.
Requires Node with the Studio dependencies, Python 3.11+, python-dotenv for
network commands and ffprobe for audio validation. No implicit retries.
"""
import argparse
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
FPS = 30
EXPORT = """
const {buildSync}=require('esbuild');
const code=buildSync({entryPoints:['src/episodes/MantaFilm/narrationPlan.ts'],
  bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text;
const m={exports:{}};
new Function('module','exports','require',code)(m,m.exports,require);
const {chapters,filmFrames,narrationCues,sfxCues}=m.exports;
process.stdout.write(JSON.stringify({chapters,filmFrames,narrationCues,sfxCues}));
"""


def plan():
    raw = subprocess.check_output(['node', '-e', EXPORT], cwd=ROOT)
    data = json.loads(raw)
    chapters = {c['id']: c for c in data['chapters']}
    cues = data['narrationCues']
    ids, covered, effects = set(), set(), {}
    end = 0
    for c in cues:
        start, length = c['globalFrame'], c['durationInFrames']
        cut = chapters[c['chapter']]
        if not re.fullmatch('[a-z0-9_]+', c['id']) or c['id'] in ids:
            raise ValueError('Invalid or duplicate cue ID')
        if start < end or length <= 0 or start != cut['from'] + c['localFrame'] or start + length > cut['from'] + cut['durationInFrames']:
            raise ValueError('Timing conflict: ' + c['id'])
        if c['chapter'] == 'MantaSupersonic' and start < 183 and start + length > 142:
            raise ValueError('Narration covers the boom')
        if any(not c['text'][lang].strip() for lang in ('vi', 'en')):
            raise ValueError('Missing translation: ' + c['id'])
        ids.add(c['id'])
        covered.add(c['chapter'])
        end = start + length
    if covered != set(chapters):
        raise ValueError('Incomplete chapter coverage')
    for s in data['sfxCues']:
        name = s['effect']
        if not re.fullmatch('[a-z-]+', name) or s['file'] != f'manta-09/sfx/{name}.mp3':
            raise ValueError('Invalid effect path')
        previous = effects.setdefault(name, s)
        if any(previous[k] != s[k] for k in ('prompt', 'seconds')):
            raise ValueError('Conflicting sound design: ' + name)
    if len(effects) != 10 or 'space-ambient-bed' not in effects:
        raise ValueError('Expected nine effects plus one ambient loop')
    return cues, effects, data['sfxCues']


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise RuntimeError('Unexpected redirect; no credentials forwarded')


def client():
    from dotenv import dotenv_values
    key = dotenv_values(ROOT.parent / '.env', interpolate=False).get('ELEVENLABS_API_KEY')
    if not key or not key.isascii() or not key.isprintable() or any(c.isspace() for c in key):
        raise RuntimeError('Missing or invalid ELEVENLABS_API_KEY in repository .env')
    opener = build_opener(NoRedirect)

    def call(endpoint, payload=None):
        headers = {'xi-api-key': key, 'Accept': 'audio/mpeg' if payload else 'application/json'}
        body = None
        if payload:
            headers['Content-Type'] = 'application/json'
            body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        req = Request('https://api.elevenlabs.io' + endpoint, data=body, headers=headers)
        try:
            with opener.open(req, timeout=90) as response:
                if payload and response.headers.get_content_type() not in ('audio/mpeg', 'audio/mp3', 'application/octet-stream'):
                    raise RuntimeError('Unexpected audio response')
                return response.read()
        except HTTPError as exc:
            raise RuntimeError(f'ElevenLabs HTTP {exc.code}; stopped without retry') from None
        except (URLError, TimeoutError, OSError):
            raise RuntimeError('Network failure; check account history before retrying') from None
    return call


def voices(call):
    params = {'page_size': 100}
    seen = set()
    while True:
        page = json.loads(call('/v2/voices?' + urlencode(params)))
        for v in page['voices']:
            print(json.dumps({k: v.get(k) for k in ('name', 'voice_id', 'labels')}, ensure_ascii=False))
        if not page.get('has_more'):
            return
        token = page.get('next_page_token')
        if not token or token in seen:
            raise RuntimeError('Invalid voice pagination token')
        seen.add(token)
        params['next_page_token'] = token


def measure(path):
    result = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries',
                             'stream=codec_name:format=duration', '-of', 'json', str(path)],
                            capture_output=True, check=True, timeout=20)
    data = json.loads(result.stdout)
    seconds = float(data['format']['duration'])
    if not math.isfinite(seconds) or seconds <= 0 or data['streams'][0]['codec_name'] != 'mp3':
        raise ValueError('Invalid MP3: ' + path.name)
    return seconds, math.ceil(seconds * FPS)


def save(path, audio):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, suffix='.part', delete=False) as f:
        temp = Path(f.name)
        try:
            f.write(audio)
            f.close()
            timing = measure(temp)
            os.replace(temp, path)
            return timing
        finally:
            f.close()
            temp.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group(required=True)
    for mode in ('dry-run', 'list-voices', 'sfx', 'voice', 'check'):
        modes.add_argument('--' + mode, action='store_true')
    parser.add_argument('--locale', choices=['vi', 'en'], default='vi')
    parser.add_argument('--engine', choices=['elevenlabs', 'vieneu'], default='elevenlabs',
                        help='TTS engine: elevenlabs (paid API) or vieneu (free local 48kHz ONNX/cloning)')
    parser.add_argument('--vieneu-voice', help='Preset or saved cloned voice name for --engine vieneu')
    parser.add_argument('--ref-audio', help='3-8s WAV/MP3 reference clip for instant --engine vieneu voice cloning')
    parser.add_argument('--vieneu-mode', choices=['turbo', 'v3nano'], default='turbo')
    parser.add_argument('--voice-id')
    parser.add_argument('--model', help='Default: eleven_v3 for vi, eleven_multilingual_v2 for en')
    parser.add_argument('--only', help='Comma-separated narration IDs; reject unknown IDs before generation')
    parser.add_argument('--force', action='store_true')
    args = parser.parse_args()
    if args.force and not (args.voice or args.sfx):
        parser.error('--force requires a generation mode')
    if args.only is not None and not (args.voice or args.check or args.dry_run):
        parser.error('--only requires --voice, --check or --dry-run')
    if args.list_voices:
        voices(client())
        return 0
    cues, effects, events = plan()
    if args.only is not None:
        ids = [s.strip() for s in args.only.split(',')]
        if len(ids) != len(set(ids)) or set(ids) - {c['id'] for c in cues}:
            parser.error('Unknown, empty or duplicate cue ID')
        cues = [c for c in cues if c['id'] in ids]
    locale = args.locale
    folder = PUBLIC / 'manta-09' / 'audio'
    if args.dry_run:
        print(f'OFFLINE | engine: {args.engine} | API calls: 0 | unique SFX: {len(effects)} | SFX events: {len(events)} | TTS cues per locale: {len(cues)}')
        print((PUBLIC / 'manta-09/sfx').as_posix() + '/<effect>.mp3')
        for lang in ('vi', 'en'):
            count = sum(len(c['text'][lang]) for c in cues)
            print(f'{lang}: {count} characters | {(folder / lang).as_posix()}/<cueId>.mp3')
        for c in cues:
            frame = c['globalFrame']
            print(f"{c['chapter']} | {c['id']} | {frame//1800:02}:{frame//30%60:02}.{frame%30:02} | "
                  f"{c['durationInFrames']/FPS:.2f} | {c['text'][locale]}")
        return 0
    if not shutil.which('ffprobe'):
        parser.error('Install ffprobe before checking or generating audio')
    model = args.model or ('eleven_v3' if locale == 'vi' else 'eleven_multilingual_v2')
    if args.voice and args.engine == 'elevenlabs' and not re.fullmatch('[a-zA-Z0-9_-]{1,128}', args.voice_id or ''):
        parser.error('--voice with --engine elevenlabs needs --voice-id')
    if args.voice and args.engine == 'elevenlabs' and locale == 'vi' and model == 'eleven_multilingual_v2':
        parser.error('Select a Vietnamese-capable model such as eleven_v3')
    call = None
    if args.sfx:
        for name, spec in effects.items():
            path = PUBLIC / spec['file']
            if path.exists() and not args.force:
                print('SKIP', name)
                continue
            call = call or client()
            payload = {'text': spec['prompt'], 'duration_seconds': spec['seconds']}
            if name == 'space-ambient-bed':
                payload['loop'] = True
            audio = call('/v1/sound-generation?output_format=mp3_44100_128', payload)
            print('SAVED', name, save(path, audio))
        return 0
    print('CUE | SECONDS | ACTUAL FRAMES | BUDGET | STATUS')
    errors = 0
    for c in cues:
        path = folder / locale / (c['id'] + '.mp3')
        if args.check and not path.exists():
            print(c['id'], '| - | - |', c['durationInFrames'], '| MISSING')
            errors += 1
            continue
        if args.check or (path.exists() and not args.force):
            seconds, frames = measure(path)
        elif args.engine == 'vieneu':
            vieneu_py = Path(r'D:\AI-Tools\vendors\VieNeu-TTS\.venv\Scripts\python.exe')
            vieneu_worker = Path(r'D:\AI-Tools\plugins\vieneu-tts\server\worker.py')
            if not vieneu_py.is_file() or not vieneu_worker.is_file():
                raise RuntimeError('VieNeu-TTS venv/worker missing in D:\\AI-Tools')
            path.parent.mkdir(parents=True, exist_ok=True)
            with tempfile.NamedTemporaryFile(dir=path.parent, suffix='.wav', delete=False) as tf:
                tmp_wav = Path(tf.name)
            try:
                payload = {'action': 'speak', 'mode': args.vieneu_mode, 'text': c['text'][locale], 'out_path': str(tmp_wav)}
                if args.vieneu_voice:
                    payload['voice'] = args.vieneu_voice
                if args.ref_audio:
                    payload['ref_audio'] = str(Path(args.ref_audio).resolve())
                res = subprocess.run([str(vieneu_py), '-B', str(vieneu_worker)],
                                     input=json.dumps(payload, ensure_ascii=False),
                                     capture_output=True, text=True, encoding='utf-8', check=True, timeout=300)
                worker_out = json.loads(res.stdout.strip().splitlines()[-1])
                if not worker_out.get('ok'):
                    raise RuntimeError(worker_out.get('error', 'VieNeu worker failed'))
                ff = shutil.which('ffmpeg')
                if not ff:
                    raise RuntimeError('ffmpeg required to convert/normalize VieNeu WAV to MP3')
                af = 'highpass=f=65:poles=2,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.8414:attack=5:release=50:level=false:latency=true'
                subprocess.run([ff, '-y', '-hide_banner', '-v', 'error', '-i', str(tmp_wav),
                                '-af', af, '-ar', '48000', '-c:a', 'libmp3lame', '-b:a', '192k', str(path)], check=True)
                seconds, frames = measure(path)
            finally:
                tmp_wav.unlink(missing_ok=True)
        else:
            call = call or client()
            audio = call(f'/v1/text-to-speech/{args.voice_id}?output_format=mp3_44100_128',
                         {'text': c['text'][locale], 'model_id': model, 'language_code': locale})
            seconds, frames = save(path, audio)
        budget = c['durationInFrames']
        status = 'FIT' if frames <= budget else 'OVERFLOW'
        print(f"{c['id']} | {seconds:.3f} | {frames} | {budget} | {status}", flush=True)
        errors += frames > budget
    return 1 if errors else 0


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    try:
        sys.exit(main())
    except (RuntimeError, ValueError, OSError, subprocess.SubprocessError, ImportError, KeyError, IndexError) as exc:
        print(str(exc) if isinstance(exc, RuntimeError) else f'Audio pipeline stopped: {type(exc).__name__}', file=sys.stderr)
        sys.exit(2)
