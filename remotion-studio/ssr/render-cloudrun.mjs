#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { requireReview } from './review.mjs';

const { values } = parseArgs({
  options: {
    composition: { type: 'string', default: 'ShowcaseShort' },
    props: { type: 'string', default: '{}' },
    region: { type: 'string', default: process.env.GCP_REGION ?? 'us-central1' },
    serviceName: { type: 'string', default: process.env.REMOTION_CLOUDRUN_SERVICE ?? '' },
    serveUrl: { type: 'string', default: process.env.REMOTION_SERVE_URL ?? '' },
  },
});

if (!values.serviceName || !values.serveUrl) {
  console.error(
    'Set REMOTION_CLOUDRUN_SERVICE and REMOTION_SERVE_URL (or pass --serviceName and --serveUrl).'
  );
  process.exit(1);
}
requireReview(values.composition, values.props);

console.log('Google Cloud Run SSR render request:', {
  region: values.region,
  serviceName: values.serviceName,
  serveUrl: values.serveUrl,
  composition: values.composition,
  inputProps: JSON.parse(values.props),
});
console.log('Install @remotion/cloudrun and invoke renderMediaOnCloudrun() with these parameters.');
