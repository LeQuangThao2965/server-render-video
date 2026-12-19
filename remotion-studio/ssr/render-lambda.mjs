#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { requireReview } from './review.mjs';

const { values } = parseArgs({
  options: {
    composition: { type: 'string', default: 'ShowcaseShort' },
    props: { type: 'string', default: '{}' },
    region: { type: 'string', default: process.env.AWS_REGION ?? 'us-east-1' },
    functionName: { type: 'string', default: process.env.REMOTION_LAMBDA_FUNCTION ?? '' },
    serveUrl: { type: 'string', default: process.env.REMOTION_SERVE_URL ?? '' },
  },
});

if (!values.functionName || !values.serveUrl) {
  console.error(
    'Set REMOTION_LAMBDA_FUNCTION and REMOTION_SERVE_URL (or pass --functionName and --serveUrl).'
  );
  process.exit(1);
}
requireReview(values.composition, values.props);

console.log('AWS Lambda SSR render request:', {
  region: values.region,
  functionName: values.functionName,
  serveUrl: values.serveUrl,
  composition: values.composition,
  inputProps: JSON.parse(values.props),
});
console.log('Install @remotion/lambda and invoke renderMediaOnLambda() with these parameters.');
