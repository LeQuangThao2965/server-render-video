import React from 'react';
import { Composition } from 'remotion';
import { episodes } from './episodes/registry';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {episodes.map((ep) => (
        <Composition
          key={ep.id}
          id={ep.id}
          component={ep.component as React.FC<Record<string, unknown>>}
          durationInFrames={ep.durationInFrames}
          fps={ep.fps}
          width={ep.width}
          height={ep.height}
          schema={ep.schema}
          defaultProps={ep.defaultProps as Record<string, unknown>}
        />
      ))}
    </>
  );
};
