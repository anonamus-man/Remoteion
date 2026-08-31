import React from 'react';
import {AbsoluteFill, Sequence, Series} from 'remotion';
import {COLORS} from './theme';
import {
  SceneChapter,
  SceneChecklist,
  SceneCompare,
  SceneHook,
  SceneNicheDown,
  SceneOutro,
  SceneSearchMock,
  SceneStat,
  Wipe,
} from './scenes/Scenes';

/**
 * Full demo reel — the same beat structure both reference videos use:
 * hook -> chapter -> teach -> compare -> stat -> checklist -> mockup -> outro
 */
export const Reel: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COLORS.bg}}>
    <Series>
      <Series.Sequence durationInFrames={120}>
        <SceneHook
          kicker="Decoding YouTube"
          line="Choose a niche that ACTUALLY grows"
          highlight={['ACTUALLY']}
          sub="A clear step-by-step framework"
        />
      </Series.Sequence>

      <Series.Sequence durationInFrames={80}>
        <SceneChapter n="01" title="Identify your interests" />
      </Series.Sequence>

      <Series.Sequence durationInFrames={140}>
        <SceneChecklist />
      </Series.Sequence>

      <Series.Sequence durationInFrames={80}>
        <SceneChapter n="02" title="Find a sub-niche" />
      </Series.Sequence>

      <Series.Sequence durationInFrames={150}>
        <SceneNicheDown />
      </Series.Sequence>

      <Series.Sequence durationInFrames={80}>
        <SceneChapter n="03" title="Write a clickable title" />
      </Series.Sequence>

      <Series.Sequence durationInFrames={140}>
        <SceneCompare />
      </Series.Sequence>

      <Series.Sequence durationInFrames={110}>
        <SceneStat />
      </Series.Sequence>

      <Series.Sequence durationInFrames={150}>
        <SceneSearchMock />
      </Series.Sequence>

      <Series.Sequence durationInFrames={120}>
        <SceneOutro />
      </Series.Sequence>
    </Series>

    {/* accent wipes on the chapter boundaries */}
    {[120, 280, 440, 660].map((f) => (
      <Sequence key={f} from={f - 12} durationInFrames={26}>
        <Wipe at={0} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
