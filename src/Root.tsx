import React from 'react';
import { Composition } from 'remotion';
import { ProcessVisual1 } from './templates/infographic-animations/process-visual-1';
import type { ProcessVisual1Props } from './templates/infographic-animations/process-visual-1/props';
import previewData from './templates/infographic-animations/process-visual-1/preview.json';

const fps = 30;
const preview = previewData as ProcessVisual1Props;
const durationInFrames = Math.round(preview.duration * fps);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="process-visual-1"
        component={ProcessVisual1}
        width={1580}
        height={1080}
        fps={fps}
        durationInFrames={durationInFrames}
        defaultProps={preview}
      />
    </>
  );
};