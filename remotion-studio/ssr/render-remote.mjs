#!/usr/bin/env node
import { parseArgs } from 'node:util';
import {requireReview} from './review.mjs';

const { values } = parseArgs({
  options: {
    endpoint: { type: 'string', default: process.env.REMOTION_REMOTE_URL ?? 'http://localhost:8080' },
    composition: { type: 'string', default: 'ShowcaseShort' },
    props: { type: 'string', default: '{}' },
  },
});

requireReview(values.composition, values.props);
const res = await fetch(`${values.endpoint.replace(/\/$/, '')}/render`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    composition: values.composition,
    inputProps: JSON.parse(values.props),
  }),
});

if (!res.ok) {
  console.error(`Remote render failed (${res.status}): ${await res.text()}`);
  process.exit(1);
}

const data = await res.json();
console.log('Remote render queued:', data);
