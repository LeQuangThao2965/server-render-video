#!/usr/bin/env node
import { parseArgs } from 'node:util';
import {requireReview} from './review.mjs';

const { values } = parseArgs({
  options: {
    composition: { type: 'string', default: 'ShowcaseShort' },
    props: { type: 'string', default: '{}' },
    repo: { type: 'string', default: process.env.GITHUB_REPOSITORY ?? '' },
    ref: { type: 'string', default: 'main' },
    workflow: { type: 'string', default: 'remotion-cloud-render.yml' },
  },
});

requireReview(values.composition, values.props);
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.error('Missing GITHUB_TOKEN environment variable.');
  process.exit(1);
}
if (!values.repo) {
  console.error('Missing --repo (owner/name) or GITHUB_REPOSITORY.');
  process.exit(1);
}

const url = `https://api.github.com/repos/${values.repo}/actions/workflows/${values.workflow}/dispatches`;
const res = await fetch(url, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    ref: values.ref,
    inputs: {
      composition: values.composition,
      props: values.props,
    },
  }),
});

if (!res.ok) {
  console.error(`GitHub dispatch failed (${res.status}): ${await res.text()}`);
  process.exit(1);
}

console.log(`Triggered ${values.workflow} for ${values.composition} on ${values.repo}@${values.ref}`);
