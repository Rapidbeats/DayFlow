import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Theme } from '../lib/themes';

type FocusProgressVisualProps = {
  theme: Theme;
  progressPercent: number;
  paused: boolean;
};

const STAGE_NAMES: Record<string, readonly string[]> = {
  emerald: ['Seed', 'Sprout', 'Sapling', 'Growing tree', 'Mature tree'],
  amber: ['Dormant core', 'Igniting', 'Charging', 'Energized', 'Fully charged'],
  sunset: ['First light', 'Dawn', 'Sunrise', 'Daybreak', 'Full daylight'],
  rose: ['Bud', 'Petals unfurl', 'Opening', 'Blooming', 'Full bloom'],
  violet: ['Cosmic dust', 'Forming core', 'First orbit', 'New planet', 'Stable orbit'],
  cyan: ['First star', 'Connecting', 'Pattern forming', 'Constellation', 'Stars aligned'],
  blossom: ['Bud', 'Petals forming', 'Bloom opening', 'Petals floating', 'Bloom in motion'],
  gold: ['At the horizon', 'Rising', 'Golden glow', 'Radiant halo', 'Full golden sun'],
};

function getLayerProgress(stage: number, layer: number) {
  return Math.min(1, Math.max(0, stage - layer));
}

function getLayerStyle(stage: number, layer: number): CSSProperties {
  const visibility = getLayerProgress(stage, layer);
  return {
    opacity: visibility,
    transform: `scale(${0.84 + visibility * 0.16})`,
  };
}

function getSeedStyle(stage: number): CSSProperties {
  return { opacity: 1 - getLayerProgress(stage, 0) };
}

export default function FocusProgressVisual({ theme, progressPercent, paused }: FocusProgressVisualProps) {
  const progress = Math.min(1, Math.max(0, progressPercent / 100));
  const stage = progress * 4;
  const stageNumber = Math.min(5, Math.floor(stage) + 1);
  const stageName = STAGE_NAMES[theme.id]?.[stageNumber - 1] || `Stage ${stageNumber}`;
  const previousProgress = useRef(progress);
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    if (previousProgress.current < 1 && progress >= 1) setCelebrating(true);
    if (previousProgress.current >= 1 && progress < 1) setCelebrating(false);
    previousProgress.current = progress;
  }, [progress]);

  return (
    <div
      className={`focus-progress-visual ${paused ? 'is-paused' : ''} ${celebrating ? 'is-celebrating' : ''}`}
      data-theme={theme.id}
      role="img"
      aria-label={`${theme.name} ${stageName}, ${Math.round(progress * 100)} percent complete, stage ${stageNumber} of 5`}
    >
      <svg className="focus-progress-visual__art" viewBox="0 0 220 132" aria-hidden="true">
        <ellipse cx="110" cy="76" rx="72" ry="43" fill={`rgba(${theme.rgb}, 0.055)`} />
        {renderScene(theme, progress, stage)}
        <g className="focus-progress-visual__celebration">
          <path d="M53 39l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={theme.accentSoft} />
          <path d="M167 35l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5z" fill={theme.accent} />
          <circle cx="72" cy="62" r="2" fill={theme.accentSoft} />
          <circle cx="150" cy="68" r="2.5" fill={theme.accentStrong} />
        </g>
      </svg>
      <div className="focus-progress-visual__caption" aria-hidden="true">
        <span>{theme.name} · {stageName}</span>
        <span>{Math.round(progress * 100)}%</span>
      </div>
    </div>
  );
}

function renderScene(theme: Theme, progress: number, stage: number) {
  switch (theme.id) {
    case 'amber':
      return <EnergyCore theme={theme} stage={stage} progress={progress} />;
    case 'sunset':
      return <MountainSunrise theme={theme} progress={progress} />;
    case 'rose':
      return <BloomingFlower theme={theme} stage={stage} />;
    case 'violet':
      return <PlanetFormation theme={theme} stage={stage} />;
    case 'cyan':
      return <Constellation theme={theme} stage={stage} />;
    case 'blossom':
      return <FloatingBloom theme={theme} stage={stage} />;
    case 'gold':
      return <GoldenSun theme={theme} stage={stage} progress={progress} />;
    case 'emerald':
    default:
      return <GrowingTree theme={theme} stage={stage} />;
  }
}

function GrowingTree({ theme, stage }: { theme: Theme; stage: number }) {
  return (
    <>
      <path d="M48 109h124" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" strokeLinecap="round" />
      <ellipse cx="110" cy="103" rx="6" ry="3.5" fill="#9d805f" style={getSeedStyle(stage)} />
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 0)}>
        <path d="M110 100c-1-8 1-13 0-20" fill="none" stroke={theme.accentStrong} strokeWidth="3" strokeLinecap="round" />
        <path d="M110 86c-5-7-11-6-12-2 2 5 7 6 12 4m0-4c5-7 11-6 12-2-2 5-7 6-12 4" fill={theme.accent} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 1)}>
        <path d="M110 102V61m0 22L94 70m16 21 17-15m-17-1 12-14" fill="none" stroke={theme.accentStrong} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 2)}>
        <circle cx="94" cy="66" r="12" fill={theme.accentSoft} />
        <circle cx="125" cy="72" r="13" fill={theme.accent} />
        <circle cx="121" cy="55" r="10" fill={theme.accentSoft} />
        <circle cx="105" cy="54" r="12" fill={theme.accent} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 3)}>
        <g className="focus-progress-visual__canopy">
          <circle cx="91" cy="59" r="12" fill={theme.accent} />
          <circle cx="106" cy="46" r="14" fill={theme.accentSoft} />
          <circle cx="122" cy="56" r="14" fill={theme.accent} />
          <circle cx="132" cy="69" r="11" fill={theme.accentSoft} />
          <circle cx="100" cy="70" r="12" fill={theme.accentStrong} />
          <circle cx="113" cy="64" r="15" fill={theme.accent} />
        </g>
      </g>
    </>
  );
}

function EnergyCore({ theme, stage, progress }: { theme: Theme; stage: number; progress: number }) {
  const radius = 9 + progress * 9;
  return (
    <>
      <circle cx="110" cy="68" r="38" fill={`rgba(${theme.rgb}, ${0.035 + progress * 0.055})`} />
      <circle cx="110" cy="68" r="26" fill="none" stroke={`rgba(${theme.rgb}, 0.18)`} strokeWidth="1" strokeDasharray="2 5" />
      <g className="focus-progress-visual__energy-core">
        <circle cx="110" cy="68" r={radius} fill={`rgba(${theme.rgb}, ${0.2 + progress * 0.28})`} stroke={theme.accentSoft} strokeWidth="1.5" />
        <circle cx="110" cy="68" r={radius * 0.42} fill={theme.accentSoft} opacity={0.45 + progress * 0.45} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 0)}>
        <circle cx="110" cy="68" r="31" fill="none" stroke={theme.accent} strokeWidth="2" />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 1)}>
        <g className="focus-progress-visual__energy-orbit">
          <circle cx="110" cy="68" r="43" fill="none" stroke={theme.accentSoft} strokeWidth="1.5" strokeDasharray="45 18" />
        </g>
        <circle cx="67" cy="68" r="3" fill={theme.accentSoft} />
        <circle cx="153" cy="68" r="3" fill={theme.accent} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 2)} stroke={theme.accentSoft} strokeWidth="2" strokeLinecap="round">
        <path d="M110 10v12M110 114v12M52 68h12m92 0h12M69 27l9 9m64 64 9 9m0-82-9 9m-64 64-9 9" />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 3)}>
        <circle cx="110" cy="68" r="53" fill="none" stroke={theme.accent} strokeWidth="1" strokeDasharray="1 7" />
        <path d="m105 68 4 4 8-10" fill="none" stroke={theme.accentSoft} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
}

function MountainSunrise({ theme, progress }: { theme: Theme; progress: number }) {
  const stage = progress * 4;
  return (
    <>
      <path d="M35 104h150" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
      <g
        className="focus-progress-visual__rising-sun"
        style={{ transform: `translateY(${-progress * 60}px)` }}
      >
        <circle className="focus-progress-visual__sunrise-glow" cx="110" cy="108" r="18" fill={theme.accentSoft} opacity={0.22 + progress * 0.55} />
        <circle cx="110" cy="108" r="11" fill={theme.accent} opacity={0.4 + progress * 0.5} />
      </g>
      <path d="m35 104 36-39 21 22 17-18 25 27 19-17 32 25z" fill={`rgba(${theme.rgb}, 0.12)`} />
      <path d="m57 104 41-47 27 31 16-14 32 30z" fill={`rgba(${theme.rgb}, 0.2)`} />
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 0)} stroke={theme.accentSoft} strokeWidth="1.5" strokeLinecap="round">
        <path d="M92 44l-5-6m23-1V29m16 9 5-6" />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 1)} stroke={theme.accent} strokeWidth="2" strokeLinecap="round">
        <path d="M78 52 68 45m74 7 10-7" />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 2)}>
        <path d="m57 104 41-47 12 14-9-3-7 8-7-2-12 14-7-1zM125 88l16-14 32 30h-12l-13-12-8 3z" fill="rgba(255,255,255,0.28)" />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 3)} stroke={theme.accentSoft} strokeWidth="1.5" strokeLinecap="round">
        <path d="M53 112h114m-101 5h88" opacity="0.55" />
      </g>
    </>
  );
}

function BloomingFlower({ theme, stage }: { theme: Theme; stage: number }) {
  return (
    <>
      <path d="M110 103V65m0 28c-10-12-18-8-20-5 5 9 11 11 20 9m0-9c9-11 17-7 19-4-4 8-10 10-19 8" fill="none" stroke={theme.accentStrong} strokeWidth="3" strokeLinecap="round" />
      <circle cx="110" cy="56" r="5" fill={theme.accent} />
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 0)}>
        <ellipse cx="110" cy="48" rx="9" ry="13" fill={theme.accentSoft} />
        <ellipse cx="110" cy="48" rx="4" ry="8" fill={theme.accent} opacity="0.7" />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 1)}>
        <ellipse cx="110" cy="38" rx="7" ry="16" fill={theme.accentSoft} />
        <ellipse cx="96" cy="49" rx="8" ry="15" transform="rotate(-48 96 49)" fill={theme.accent} />
        <ellipse cx="124" cy="49" rx="8" ry="15" transform="rotate(48 124 49)" fill={theme.accent} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 2)}>
        <ellipse cx="100" cy="38" rx="7" ry="14" transform="rotate(-62 100 38)" fill={theme.accentSoft} />
        <ellipse cx="120" cy="38" rx="7" ry="14" transform="rotate(62 120 38)" fill={theme.accentSoft} />
        <ellipse cx="91" cy="56" rx="7" ry="13" transform="rotate(-70 91 56)" fill={theme.accent} />
        <ellipse cx="129" cy="56" rx="7" ry="13" transform="rotate(70 129 56)" fill={theme.accent} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 3)}>
        <g className="focus-progress-visual__bloom-petals">
          <ellipse cx="110" cy="31" rx="6" ry="14" fill={theme.accent} />
          <ellipse cx="87" cy="44" rx="6" ry="14" transform="rotate(-54 87 44)" fill={theme.accentSoft} />
          <ellipse cx="133" cy="44" rx="6" ry="14" transform="rotate(54 133 44)" fill={theme.accentSoft} />
          <circle cx="110" cy="50" r="5" fill={theme.accentStrong} />
          <circle cx="108" cy="48" r="1.3" fill="#fff" opacity="0.8" />
        </g>
      </g>
    </>
  );
}

function PlanetFormation({ theme, stage }: { theme: Theme; stage: number }) {
  return (
    <>
      <circle cx="110" cy="67" r="15" fill={`rgba(${theme.rgb}, 0.12)`} />
      <circle cx="110" cy="67" r="8" fill={theme.accentStrong} />
      <circle cx="107" cy="64" r="2" fill={theme.accentSoft} />
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 0)}>
        <g className="focus-progress-visual__celestial-orbit">
          <ellipse cx="110" cy="67" rx="29" ry="10" transform="rotate(-18 110 67)" fill="none" stroke={theme.accent} strokeWidth="2" strokeDasharray="60 16" />
        </g>
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 1)}>
        <g className="focus-progress-visual__celestial-orbit focus-progress-visual__celestial-orbit--slow">
          <ellipse cx="110" cy="67" rx="43" ry="16" transform="rotate(22 110 67)" fill="none" stroke={theme.accentSoft} strokeWidth="1.5" strokeDasharray="70 22" />
        </g>
        <circle cx="69" cy="73" r="3" fill={theme.accent} />
        <circle cx="150" cy="59" r="2.5" fill={theme.accentSoft} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 2)}>
        <circle cx="110" cy="33" r="5" fill={theme.accentSoft} />
        <circle cx="145" cy="88" r="4" fill={theme.accent} />
        <circle cx="77" cy="46" r="3" fill={theme.accentSoft} />
        <path d="M70 97c21 10 54 11 78 0" fill="none" stroke={`rgba(${theme.rgb}, 0.45)`} strokeWidth="1" strokeDasharray="2 5" />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 3)}>
        <ellipse cx="110" cy="67" rx="58" ry="22" transform="rotate(-18 110 67)" fill="none" stroke={theme.accent} strokeWidth="1.5" />
        <circle cx="52" cy="85" r="2" fill={theme.accentSoft} />
        <circle cx="166" cy="49" r="2" fill={theme.accent} />
        <circle cx="133" cy="35" r="1.5" fill="#fff" />
      </g>
    </>
  );
}

function Constellation({ theme, stage }: { theme: Theme; stage: number }) {
  const points = [
    { x: 60, y: 82 },
    { x: 86, y: 48 },
    { x: 119, y: 62 },
    { x: 151, y: 39 },
    { x: 168, y: 83 },
  ];
  return (
    <>
      <circle cx="60" cy="82" r="3.5" fill={theme.accentSoft} />
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 0)}>
        <path d="M60 82 86 48" stroke={theme.accent} strokeWidth="1.4" />
        <circle cx="86" cy="48" r="3.5" fill={theme.accentSoft} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 1)}>
        <path d="m86 48 33 14" stroke={theme.accent} strokeWidth="1.4" />
        <circle cx="119" cy="62" r="3.5" fill={theme.accent} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 2)}>
        <path d="m119 62 32-23" stroke={theme.accent} strokeWidth="1.4" />
        <circle cx="151" cy="39" r="4" fill={theme.accentSoft} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 3)}>
        <path d="m151 39 17 44-49-21" fill="none" stroke={theme.accent} strokeWidth="1.4" />
        <circle cx="168" cy="83" r="4" fill={theme.accentSoft} />
      </g>
      {points.map((point, index) => (
        <circle
          key={index}
          cx={point.x}
          cy={point.y}
          r={index === 0 ? 1 : 1.5}
          fill="#fff"
          opacity={getLayerProgress(stage, Math.max(0, index - 1)) * 0.8}
          className="focus-progress-visual__constellation-star"
        />
      ))}
    </>
  );
}

function FloatingBloom({ theme, stage }: { theme: Theme; stage: number }) {
  return (
    <>
      <path d="M110 105V65m0 31c-11-11-18-7-20-4 4 7 11 9 20 7m0-9c9-10 16-6 18-3-4 7-10 9-18 7" fill="none" stroke={theme.accentStrong} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="110" cy="55" rx="7" ry="10" fill={theme.accent} />
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 0)}>
        <ellipse cx="110" cy="44" rx="7" ry="14" fill={theme.accentSoft} />
        <ellipse cx="99" cy="55" rx="7" ry="13" transform="rotate(-44 99 55)" fill={theme.accent} />
        <ellipse cx="121" cy="55" rx="7" ry="13" transform="rotate(44 121 55)" fill={theme.accent} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 1)}>
        <ellipse cx="97" cy="42" rx="7" ry="13" transform="rotate(-56 97 42)" fill={theme.accentSoft} />
        <ellipse cx="123" cy="42" rx="7" ry="13" transform="rotate(56 123 42)" fill={theme.accent} />
        <ellipse cx="91" cy="61" rx="6" ry="12" transform="rotate(-70 91 61)" fill={theme.accent} />
        <ellipse cx="129" cy="61" rx="6" ry="12" transform="rotate(70 129 61)" fill={theme.accentSoft} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 2)}>
        <ellipse cx="110" cy="34" rx="6" ry="13" fill={theme.accent} />
        <ellipse cx="89" cy="43" rx="6" ry="12" transform="rotate(-50 89 43)" fill={theme.accentSoft} />
        <ellipse cx="131" cy="43" rx="6" ry="12" transform="rotate(50 131 43)" fill={theme.accentSoft} />
        <circle cx="110" cy="53" r="5" fill={theme.accentStrong} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 3)}>
        <ellipse className="focus-progress-visual__floating-petal" cx="73" cy="53" rx="4" ry="8" transform="rotate(-32 73 53)" fill={theme.accentSoft} />
        <ellipse className="focus-progress-visual__floating-petal" cx="149" cy="47" rx="3.5" ry="7" transform="rotate(42 149 47)" fill={theme.accent} />
        <ellipse className="focus-progress-visual__floating-petal" cx="157" cy="76" rx="3" ry="6" transform="rotate(68 157 76)" fill={theme.accentSoft} />
      </g>
    </>
  );
}

function GoldenSun({ theme, stage, progress }: { theme: Theme; stage: number; progress: number }) {
  return (
    <>
      <path d="M39 105h142" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M55 105c17-9 42-11 55-11s38 2 55 11" fill="none" stroke={`rgba(${theme.rgb}, 0.2)`} strokeWidth="1" />
      <g
        className="focus-progress-visual__rising-sun"
        style={{ transform: `translateY(${-progress * 65}px)` }}
      >
        <circle className="focus-progress-visual__golden-halo" cx="110" cy="109" r={25 + progress * 18} fill="none" stroke={theme.accentSoft} strokeWidth="1" opacity={0.12 + progress * 0.18} />
        <circle cx="110" cy="109" r="22" fill={`rgba(${theme.rgb}, ${0.04 + progress * 0.09})`} />
        <circle cx="110" cy="109" r="13" fill={theme.accent} opacity={0.35 + progress * 0.58} />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 0)} stroke={theme.accentSoft} strokeWidth="1.5" strokeLinecap="round">
        <path d="M110 28V18m-14 15-6-8m34 8 6-8" />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 1)} stroke={theme.accent} strokeWidth="2" strokeLinecap="round">
        <path d="M82 47 73 42m55 5 9-5" />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 2)} stroke={theme.accentSoft} strokeWidth="1.5" strokeLinecap="round">
        <path d="M68 64 57 62m85 2 11-2M78 33l-7-7m71 7 7-7" />
      </g>
      <g className="focus-progress-visual__layer" style={getLayerStyle(stage, 3)}>
        <path d="M85 105a25 25 0 0 1 50 0" fill="none" stroke={theme.accentSoft} strokeWidth="1.5" />
        <path d="M75 112h70" stroke={`rgba(${theme.rgb}, 0.55)`} strokeWidth="1" strokeDasharray="2 5" />
      </g>
    </>
  );
}
