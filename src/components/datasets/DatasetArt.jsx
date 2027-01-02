/**
 * A quiet pattern of the data a dataset holds, for its card and profile until the owner shares sample media: nine
 * camera angles as a grid, one voice line as a waveform. Each is drawn in the ink, two softer tones (--art-line and
 * --art-fill, index.css) and one coral mark. It illustrates and is not a sample, so it is hidden from screen readers:
 * the caption beside it says what the sample will be.
 *
 *   <DatasetArt kind="gong" className="absolute inset-0" />
 */

const INK = 'var(--ink)';
const SOFT = 'var(--art-line)';
const FILL = 'var(--art-fill)';
const CORAL = 'var(--brand)';

// Every pattern sits in this frame of the 320 x 180 drawing
const LEFT = 60;
const RIGHT = 260;
const TOP = 45;
const BOTTOM = 135;
const MID_X = 160;
const MID_Y = 90;

const range = (n) => Array.from({ length: n }, (_, i) => i);
const round = (n) => Math.round(n * 10) / 10;

/** The same "random" numbers on every render, so the prerendered drawing matches the browser's. */
const seeded = (start) => {
  let seed = start;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  // The first few numbers of a small seed are all close to 0
  range(5).forEach(next);
  return next;
};

const Line = ({ d, stroke = INK, width = 1.25 }) => <path d={d} fill="none" stroke={stroke} strokeWidth={width} />;

const Box = ({ x, y, w, h, fill = 'none', stroke = INK, r = 2, width }) => (
  <rect x={round(x)} y={round(y)} width={round(w)} height={round(h)} rx={r} fill={fill} stroke={stroke} strokeWidth={width} />
);

const Dot = ({ x, y, r, fill = 'none', stroke = INK }) => <circle cx={round(x)} cy={round(y)} r={r} fill={fill} stroke={stroke} />;

/** f maps 0 to 1 across the frame to a height. */
const Curve = ({ f, ...line }) => (
  <Line d={`M${range(61).map((i) => `${round(LEFT + ((RIGHT - LEFT) * i) / 60)} ${round(f(i / 60))}`).join('L')}`} {...line} />
);

/** A waveform of n bars, quietest at its ends; `coral` is the one bar to mark. */
const Wave = ({ random, x, y, w, h, n, coral, stroke = INK }) =>
  range(n).map((i) => {
    const t = i / (n - 1);
    const reach = (h / 2) * (0.12 + 0.88 * Math.abs(Math.sin(t * Math.PI)) * (0.35 + 0.65 * random()));
    return <Line key={i} d={`M${round(x + t * w)} ${round(y - reach)}V${round(y + reach)}`} stroke={i === coral ? CORAL : stroke} width={1.75} />;
  });

/** Lines of text of the given widths, every second one softer. */
const TextLines = ({ widths, y, gap }) =>
  widths.map((w, i) => <Line key={i} d={`M${LEFT} ${y + i * gap}H${LEFT + w}`} stroke={i % 2 ? SOFT : INK} width={2} />);

// A cell filled or marked in coral when it is the marked one, else in the given fill
const cell = (marked, fill = FILL) => (marked ? { fill: CORAL, stroke: CORAL } : { fill });

const ART = {
  // One moment from nine cameras
  driving: () => range(9).map((i) => <Box key={i} x={88 + (i % 3) * 50} y={48 + Math.floor(i / 3) * 30} w={44} h={24} {...cell(i === 4)} />),

  // An answer, with the passage it rests on
  law: () => (
    <>
      <TextLines widths={[150, 200, 176, 200, 128]} y={54} gap={18} />
      <Line d="M100 90H190" stroke={CORAL} width={2.5} />
    </>
  ),

  // The windows of a facade
  facades: () =>
    range(18).map((i) => <Box key={i} x={63 + (i % 6) * 33} y={TOP + Math.floor(i / 6) * 31} w={28} h={26} {...cell(i === 9, (i * 7) % 3 ? FILL : 'none')} />),

  // A modelled sphere and the light on it
  render: () => (
    <>
      <Dot x={MID_X} y={MID_Y} r={45} />
      {[15, 32].map((r) => (
        <g key={r} fill="none" stroke={SOFT}>
          <ellipse cx={MID_X} cy={MID_Y} rx={r} ry="45" />
          <ellipse cx={MID_X} cy={MID_Y} rx="45" ry={r} />
        </g>
      ))}
      <Line d="M115 90H205M160 45V135" stroke={SOFT} />
      <Dot x={174} y={75} r={3.5} {...cell(true)} />
    </>
  ),

  // Four joints tracked over one take, read at one frame
  motion: () => {
    const joint = (k) => (t) => 57 + k * 22 + 9 * Math.sin(t * 9 + k * 1.3) * Math.cos(t * 4 + k);
    return (
      <>
        {range(4).map((k) => (
          <Curve key={k} f={joint(k)} stroke={k % 2 ? SOFT : INK} />
        ))}
        <Line d={`M182 ${TOP}V${BOTTOM}`} stroke={CORAL} />
        {range(4).map((k) => (
          <Dot key={k} x={182} y={joint(k)(0.61)} r={2.6} {...cell(true)} />
        ))}
      </>
    );
  },

  // Contour lines of the ground
  landscape: () =>
    range(7).map((k) => (
      <Curve
        key={k}
        f={(t) => 52 + k * 13 + (7 - k) * 1.9 * Math.sin(t * 5.2 + k * 0.35) - 3 * Math.sin(t * 12 + k)}
        stroke={k === 3 ? CORAL : k % 2 ? SOFT : INK}
      />
    )),

  // A product's barcode
  retail: () => {
    const random = seeded(11);
    const bars = [];
    for (let x = 62; x < 256; ) {
      const w = [1.5, 3, 5][Math.floor(random() * 3)];
      bars.push(<rect key={x} x={x} y="48" width={w} height="84" fill={bars.length === 12 ? CORAL : INK} stroke="none" />);
      x += w + [3, 4.5, 6][Math.floor(random() * 3)];
    }
    return bars;
  },

  // The ring of cameras round a scan
  scan: () => (
    <>
      <Dot x={MID_X} y={MID_Y} r={16} fill={FILL} />
      {range(24).map((i) => {
        const [x, y] = [Math.cos((i * Math.PI) / 12), Math.sin((i * Math.PI) / 12)];
        const marked = i === 20;
        const d = `M${round(MID_X + 38 * x)} ${round(MID_Y + 38 * y)}L${round(MID_X + 45 * x)} ${round(MID_Y + 45 * y)}`;
        return <Line key={i} d={d} stroke={marked ? CORAL : INK} width={marked ? 2.5 : 1.25} />;
      })}
      <Line d="M160 90L184 48.4" stroke={CORAL} width={1} />
    </>
  ),

  // Three shifts of recording, cut into clips
  pov: () => {
    const random = seeded(5);
    return range(3).flatMap((row) => {
      const clips = [];
      for (let x = LEFT; x < 258; ) {
        const w = Math.min(RIGHT - x, 14 + random() * 42);
        const marked = row === 1 && x <= MID_X && x + w > MID_X;
        clips.push(<Box key={`${row}-${x}`} x={x} y={50 + row * 30} w={Math.max(4, w - 4)} h={20} {...cell(marked, !marked && random() > 0.5 ? FILL : 'none')} />);
        x += w;
      }
      return clips;
    });
  },

  // One spoken sentence
  voice: () => <Wave random={seeded(3)} x={62} y={MID_Y} w={196} h={88} n={45} coral={22} />,

  // One strike, ringing outward
  gong: () => [8, 18, 28, 37, 45].map((r, i) => <Dot key={r} x={MID_X} y={MID_Y} r={r} {...(i === 0 ? cell(true) : { stroke: i > 2 ? SOFT : INK })} />),

  // A track's notes on a piano roll
  music: () => {
    const random = seeded(8);
    return (
      <>
        {range(6).map((i) => (
          <Line key={i} d={`M${LEFT} ${50 + i * 16}H${RIGHT}`} stroke={SOFT} width={1} />
        ))}
        {range(15).map((i) => {
          const w = 8 + random() * 16;
          return <Box key={i} x={62 + i * 13} y={46 + Math.floor(random() * 6) * 16} w={w} h={8} {...cell(i === 7, INK)} />;
        })}
      </>
    );
  },

  // Spines on a shelf
  books: () => {
    const random = seeded(21);
    const spines = [];
    for (let x = 62; x < 250; ) {
      const w = 6 + random() * 9;
      const h = 52 + random() * 36;
      const marked = spines.length === 8;
      spines.push(<Box key={x} x={x} y={134 - h} w={w} h={h} r={1} {...cell(marked, !marked && random() > 0.6 ? FILL : 'none')} />);
      x += w + 3;
    }
    return spines;
  },

  // Four photographs, each with its subject boxed
  animals: () =>
    range(4).map((i) => (
      <g key={i}>
        <Box x={62 + i * 50} y={58} w={44} h={64} fill={FILL} r={3} />
        <Box x={72 + i * 50} y={76} w={24} h={28} stroke={i === 1 ? CORAL : SOFT} r={1} />
      </g>
    )),

  // One sentence in nine speaking styles
  styles: () => {
    const random = seeded(4);
    return range(9).map((i) => (
      <Wave key={i} random={random} x={62 + (i % 3) * 70} y={58 + Math.floor(i / 3) * 32} w={54} h={22} n={13} stroke={i === 4 ? CORAL : INK} />
    ));
  },

  // A strip of film
  trades: () => (
    <>
      <Line d="M60 58H260M60 122H260" />
      {range(7).map((i) => (
        <Box key={i} x={63 + i * 28.2} y={66} w={24} h={48} {...cell(i === 3)} />
      ))}
    </>
  ),

  // Three stems and the mix they add up to
  stems: () => {
    const random = seeded(9);
    return (
      <>
        {range(3).map((k) => (
          <Wave key={k} random={random} x={62} y={58 + k * 32} w={120} h={24} n={28} stroke={k % 2 ? SOFT : INK} />
        ))}
        <Line d="M192 58H204V122H192M204 90H214" stroke={SOFT} />
        <Wave random={random} x={222} y={MID_Y} w={36} h={66} n={9} stroke={CORAL} />
      </>
    );
  },

  // A person's joints mapped to a robot's
  robotics: () => {
    const target = [1, 0, 3, 2, 5, 4];
    const at = (row) => 50 + row * 16;
    return (
      <>
        {target.map((to, i) => (
          <Line key={i} d={`M94 ${at(i)}C150 ${at(i)} 170 ${at(to)} 226 ${at(to)}`} stroke={i === 2 ? CORAL : SOFT} />
        ))}
        {target.map((_, i) => (
          <g key={i}>
            <Dot x={90} y={at(i)} r={4} {...cell(i === 2)} />
            <Box x={226} y={at(i) - 4} w={8} h={8} r={1} {...cell(i === target[2])} />
          </g>
        ))}
      </>
    );
  },

  // A script and the voice that reads it
  tts: () => (
    <>
      <TextLines widths={[70, 84, 58, 76]} y={66} gap={16} />
      <Line d="M158 90H172M167 85L172 90L167 95" stroke={SOFT} />
      <Wave random={seeded(6)} x={186} y={MID_Y} w={72} h={64} n={18} stroke={CORAL} />
    </>
  ),

  // Two people tracked through one exchange
  grappling: () =>
    [INK, CORAL].map((stroke, k) => {
      const path = (t) => MID_Y + (k ? -1 : 1) * 30 * Math.cos(t * 9.4);
      return (
        <g key={stroke}>
          <Curve f={path} stroke={stroke} width={1.5} />
          {range(9).map((i) => (
            <Dot key={i} x={LEFT + i * 25} y={path(i / 8)} r={2.8} {...cell(k === 1)} />
          ))}
        </g>
      );
    }),

  // The frames of a loop, back to the first
  loops: () =>
    range(12).map((i) => {
      const angle = (i * Math.PI) / 6 - Math.PI / 2;
      return <Box key={i} x={154 + 38 * Math.cos(angle)} y={84 + 38 * Math.sin(angle)} w={12} h={12} {...cell(i === 0, i < 7 ? FILL : 'none')} />;
    }),

  // A sheet with one cell picked
  spreadsheet: () => (
    <>
      <rect x="60" y="45" width="200" height="18" fill={FILL} stroke="none" />
      <Box x={LEFT} y={TOP} w={200} h={90} r={3} />
      <Line d="M60 63H260M60 81H260M60 99H260M60 117H260M100 45V135M140 45V135M180 45V135M220 45V135" stroke={SOFT} width={1} />
      <Box x={140} y={81} w={40} h={18} stroke={CORAL} r={0} width={2} />
    </>
  ),

  // A room from one camera
  interior: () => (
    <>
      <Box x={LEFT} y={TOP} w={200} h={90} r={0} />
      <Box x={115} y={66} w={90} h={44} fill={FILL} r={0} />
      <Line d="M60 45L115 66M260 45L205 66M60 135L115 110M260 135L205 110" stroke={SOFT} />
      <Box x={147} y={76} w={26} h={20} stroke={CORAL} r={0} />
    </>
  ),

  // A recorded screen
  screen: () => (
    <>
      <Box x={LEFT} y={TOP} w={200} h={90} r={4} />
      <Line d="M60 59H260" />
      {range(3).map((i) => (
        <Dot key={i} x={68 + i * 7} y={52} r={1.6} fill={SOFT} stroke={SOFT} />
      ))}
      {[24, 38, 30, 52, 44, 60].map((h, i) => (
        <Box key={i} x={82 + i * 28} y={128 - h} w={16} h={h} r={1} {...cell(i === 3)} />
      ))}
    </>
  ),
};

// Lines keep their weight however large the drawing is scaled (card or profile banner)
const LINES = '[&_*]:[vector-effect:non-scaling-stroke]';

// The wrapper takes the caller's position: an absolute <svg> would keep its own height instead of stretching between
// `top` and `bottom`. The view is the patterns' frame with room for their strokes.
const DatasetArt = ({ kind, className = '' }) => {
  const draw = ART[kind];
  if (!draw) return null;
  return (
    <div className={className} aria-hidden="true">
      <svg viewBox="58 43 204 94" className={`h-full w-full ${LINES}`} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        {draw()}
      </svg>
    </div>
  );
};

export default DatasetArt;
