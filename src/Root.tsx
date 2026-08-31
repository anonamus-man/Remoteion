import React from 'react';
import {Composition} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Poppins';
import {FPS, LAYOUT} from './theme';
import {Reel} from './Reel';
import {ClaudeMoney, CLAUDE_MONEY_DURATION} from './ClaudeMoney';
import {
  SceneChapter,
  SceneChecklist,
  SceneCompare,
  SceneHook,
  SceneNicheDown,
  SceneOutro,
  SceneSearchMock,
  SceneStat,
} from './scenes/Scenes';

loadFont();

const base = {
  width: LAYOUT.width,
  height: LAYOUT.height,
  fps: FPS,
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="ClaudeMoney"
      component={ClaudeMoney}
      durationInFrames={CLAUDE_MONEY_DURATION}
      {...base}
    />

    <Composition id="Reel" component={Reel} durationInFrames={1170} {...base} />

    <Composition
      id="Hook"
      component={SceneHook}
      durationInFrames={120}
      {...base}
      defaultProps={{
        kicker: 'Decoding YouTube',
        line: 'Choose a niche that ACTUALLY grows',
        highlight: ['ACTUALLY'],
        sub: 'A clear step-by-step framework',
      }}
    />
    <Composition
      id="Chapter"
      component={SceneChapter}
      durationInFrames={90}
      {...base}
      defaultProps={{n: '01', title: 'Identify your interests'}}
    />
    <Composition
      id="Checklist"
      component={SceneChecklist}
      durationInFrames={150}
      {...base}
      defaultProps={{
        title: 'Ask yourself 4 questions',
        items: [
          'What content do you already consume?',
          'What could you talk about for 10 minutes?',
          'What do people come to you for?',
          'What are you currently learning?',
        ],
      }}
    />
    <Composition
      id="NicheDown"
      component={SceneNicheDown}
      durationInFrames={150}
      {...base}
      defaultProps={{
        label: 'Niching down',
        steps: ['Art', 'Pencil Sketches', 'Portrait Pencil Sketches'],
      }}
    />
    <Composition
      id="Compare"
      component={SceneCompare}
      durationInFrames={140}
      {...base}
      defaultProps={{
        heading: 'Which title grabs you first?',
        bad: 'How To Find A Good Niche For Your New YouTube Channel In 2026 Guide',
        good: 'Pick a YouTube Niche That ACTUALLY Grows',
        badNote: '69 chars · cut off · no power word',
        goodNote: '41 chars · clear · power word',
      }}
    />
    <Composition
      id="Stat"
      component={SceneStat}
      durationInFrames={110}
      {...base}
      defaultProps={{
        value: 60,
        suffix: ' chars',
        caption: 'Keep your title under',
        detail: 'Anything longer gets truncated in search & suggested',
      }}
    />
    <Composition
      id="SearchMock"
      component={SceneSearchMock}
      durationInFrames={150}
      {...base}
      defaultProps={{
        query: 'title description tags',
        suggestions: [
          'title description tags kaise likhe',
          'title description tags for youtube',
          'title description tags generator',
        ],
      }}
    />
    <Composition id="Outro" component={SceneOutro} durationInFrames={120} {...base}
      defaultProps={{line: 'Strong content + strong packaging = growth', cta: 'Watch this next'}} />

    {/* 9:16 vertical variant for Shorts */}
    <Composition
      id="Short-Hook"
      component={SceneHook}
      durationInFrames={120}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{
        kicker: 'Decoding YouTube',
        line: 'Stop doing SEO wrong',
        highlight: ['wrong'],
        sub: 'Titles are for humans, not the algorithm',
      }}
    />
  </>
);
