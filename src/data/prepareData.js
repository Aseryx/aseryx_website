/**
 * How owners prepare a dataset before they list it, for the guide on the
 * Score preview page. The table and text lines follow what the Aseryx
 * engine reads and scores (appraisal 0.14: CSV, JSON and JSONL files read as
 * tables, a header row, 100 rows to show a score, 400 to drop the
 * low-confidence mark) and the app's upload limits (about 8 GB a file; JSON
 * over 256 MB as JSONL). Text kept as records in those files is a table to
 * the score; document files are not read.
 * The lines for other data name the formats each field already ships in.
 */

/** Groundwork every dataset needs, whatever it holds. */
export const EVERY_DATASET = [
  {
    title: 'Write down how it was made',
    body: 'Who made it, how and when it was collected, what it covers and what it leaves out. A short README or datasheet is enough to start.',
  },
  {
    title: 'Confirm the rights',
    body: 'You made it and own it, or your license lets you license it onward. Keep the releases or consent of people who appear, speak or perform in it.',
  },
  {
    title: 'List every file',
    body: 'One folder per dataset, with a manifest that names each file, its size and its SHA-256 checksum, so a team can check exactly what it received.',
  },
  {
    title: 'Split large collections',
    body: 'Package big collections as numbered archives (tar or zip) of a few gigabytes each, every one listed in the manifest.',
  },
];

/**
 * One entry per kind of data: whether it can get a readiness score today,
 * the formats to ship it in, how to lay it out, and what to fix first.
 * `scored` marks the kinds the readiness score reads today, and `status` says
 * so on the kind's chip.
 */
export const KINDS = [
  {
    id: 'tables',
    title: 'Tables',
    scored: true,
    status: 'Readiness score today',
    formats: [
      'CSV, JSON or JSONL, up to about 8 GB a file.',
      'A JSON file over 256 MB must be JSONL: one record per line.',
      'Export spreadsheets and Parquet tables to CSV or JSONL first.',
    ],
    structure: [
      'One table per file and one record per row (or per JSON line).',
      'One header row, with a unique, non-blank name for every column.',
      'The same number of fields in every row. Quote any field that holds a comma or a line break.',
      'Save as UTF-8.',
      'One format per column: one date format, one decimal style (1,234.5 or 1.234,5, not both), and no stray text in number columns.',
      'Keep JSON records flat where you can: nested fields become columns.',
    ],
    fixFirst: [
      'Remove repeated rows.',
      'Leave a missing value blank or mark it NA: honest blanks cost only their share of the cells. Replace placeholders posing as values, such as -9999, with a blank, since those count as errors. Start with the worst column.',
      'If a column holds the label a model learns from, make identical rows agree on it.',
      'Aim for at least 400 distinct rows. Under 400 the score is marked low confidence; under 100 it is not shown.',
    ],
  },
  {
    id: 'text',
    title: 'Text',
    scored: true,
    status: 'Readiness score for text kept as records',
    formats: [
      'JSONL, one record per line, in UTF-8: the common way to ship text for training. Text kept as records in CSV, JSON or JSONL is scored as a table, one record per row.',
      'Plain text or Markdown files for long documents, listed in a manifest. Document files are not scored.',
    ],
    structure: [
      'One record per document, conversation or example, with an ID, the text, and its source, language and date.',
      'For question and answer or instruction data, one field for the prompt and one for the response, with the same field names on every line.',
      'Keep the original document IDs, so records can be traced back.',
    ],
    fixFirst: [
      'Remove exact and near-duplicate documents.',
      'Remove or mask personal data you have no consent to share.',
      'Note the languages, and how the text was written and checked: by experts, by translators or by a model.',
    ],
  },
  {
    id: 'images',
    title: 'Images',
    scored: false,
    status: 'Profile now, certificate to follow',
    formats: [
      'JPEG or PNG. TIFF or camera RAW files as masters, if you keep them.',
      'Annotations in a standard format: COCO JSON, Pascal VOC XML or YOLO text files.',
    ],
    structure: [
      'Stable, unique file names that never change between deliveries.',
      'A manifest (CSV or JSONL) with one row per image: file name, caption or labels, capture date, place and camera.',
      'The resolution, and whether EXIF metadata is kept or stripped.',
    ],
    fixFirst: [
      'Remove near-duplicate shots, unless the series is the point.',
      'Collect model and property releases for identifiable people and private places.',
    ],
  },
  {
    id: 'video',
    title: 'Video',
    scored: false,
    status: 'Profile now, certificate to follow',
    formats: [
      'MP4 (H.264 or H.265) to deliver. ProRes or the camera’s own files as masters.',
      'State the resolution, frame rate, codec and whether there is audio.',
    ],
    structure: [
      'One file per clip, with a stable clip ID.',
      'A manifest, or a JSON sidecar beside each clip: duration, date, place, a description and keywords.',
      'For multi-camera footage, sync every angle by timecode and record where each camera sits.',
    ],
    fixFirst: [
      'Count total hours and clips, and say how they split (city and rural, indoor and outdoor).',
      'Include camera calibration where you have it.',
      'Say how faces and number plates are handled: consent, blurring or neither.',
    ],
  },
  {
    id: 'audio',
    title: 'Audio, speech and music',
    scored: false,
    status: 'Profile now, certificate to follow',
    formats: [
      'WAV or FLAC, lossless, at a stated sample rate and bit depth. MP3 only for previews.',
      'Music stems as separate files, aligned to the same start.',
    ],
    structure: [
      'A manifest (CSV or JSONL) with one row per file: path, duration, speaker or performer ID and language.',
      'For speech, a transcript for each file. For music, tempo, key, genre and instruments.',
    ],
    fixFirst: [
      'Keep each speaker’s consent, and note the uses it covers.',
      'Confirm who holds the rights to both the composition and the recording.',
      'Count the total hours, per speaker or per language where it matters.',
    ],
  },
  {
    id: '3d-motion',
    title: '3D and motion',
    scored: false,
    status: 'Profile now, certificate to follow',
    formats: [
      '3D models in glTF or GLB, USD, FBX or OBJ, with their texture and material maps.',
      'Motion capture in BVH, FBX or C3D.',
    ],
    structure: [
      'State the units, scale and up axis.',
      'One folder per asset, holding its textures.',
      'For motion, include the skeleton or marker set and the frame rate.',
      'A manifest with polygon counts, capture dates and performer IDs.',
    ],
    fixFirst: [
      'Keep performer consent for motion capture and body scans.',
      'Note the cleanup done, such as retargeting or gap filling.',
    ],
  },
];
