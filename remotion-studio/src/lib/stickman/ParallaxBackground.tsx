import React from 'react';

export interface ParallaxLayer {
  factor: number;
  render: (offsetX: number) => React.ReactNode;
}

export const ParallaxBackground: React.FC<{
  cameraX: number;
  width: number;
  height: number;
  skyTop?: string;
  skyBottom?: string;
  groundY?: number;
  groundColor?: string;
  layers?: ParallaxLayer[];
}> = ({
  cameraX,
  width,
  height,
  skyTop = '#0f172a',
  skyBottom = '#1e293b',
  groundY = 1480,
  groundColor = '#090d16',
  layers = [],
}) => {
  return (
    <g>
      <defs>
        <linearGradient id="stickmanSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={width} height={height} fill="url(#stickmanSkyGrad)" />
      {layers.map((layer, idx) => (
        <g key={idx} transform={`translate(${-cameraX * layer.factor}, 0)`}>
          {layer.render(-cameraX * layer.factor)}
        </g>
      ))}
      <rect x={0} y={groundY} width={width} height={height - groundY} fill={groundColor} />
    </g>
  );
};
