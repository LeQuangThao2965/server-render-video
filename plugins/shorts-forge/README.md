# Shorts Forge

End-to-end YouTube Shorts production plugin: 100% free Antigravity-native stack (`tube-pulse`, built-in `search_web`, `edge_tts` neural voiceovers + 30fps word captions, CC0 audio, deterministic 30fps Remotion compositions, and free GitHub Actions SSR).

## Previewing Locally (Potato-Laptop Safe)

Use Remotion Studio for interactive preview and single-frame `still` checks without running heavy local video encodes:

```bash
cd remotion-studio
npx remotion studio
```

## Rendering Options

Local full-video renders (`remotion render` / `npm run render:local`) are blocked by default to protect low-spec machines. Choose a remote/CI render path:

| Option | Cost | Best For |
| :--- | :--- | :--- |
| **GitHub Actions SSR** | Free tier | Scheduled or on-demand `gh workflow run` renders |
| **Remotion Lambda** | Pay-per-render (AWS) | Fast distributed renders |
| **Cloud Run** | Pay-per-render (GCP) | Containerized serverless renders |
| **Remote Docker SSR** | Self-hosted | Dedicated VPS/homelab `ssr/` worker |

To override the local render guard intentionally, pass `--allow-local-render`.
