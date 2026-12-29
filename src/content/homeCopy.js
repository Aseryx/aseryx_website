import { STEPS } from '../data/steps.js';

/**
 * Homepage copy, from Website copy v2 (Aseryx Messaging, Website v2 tab).
 * Each fact is said once, where the reader needs it.
 */
export const HOME_COPY = {
  hero: {
    title: 'Secure data licensing for AI',
    lede: 'Aseryx is where owners license their data to AI companies. Every table or database gets an Aseryx Dataset Assessment that teams review before anything is shared.',
    // Second door, for AI companies (a key in src/config/ctas.js)
    secondaryAction: 'exploreDatasets',
  },
  // Earn, approve, assessment. Non-exclusive is answered in the questions.
  // Earn's heading is its figure, rolling into place: "You keep 80%" of every license.
  proof: [
    {
      label: 'Earn',
      figure: { value: 80, prefix: 'You keep ', suffix: '%' },
      line: 'of every license. Aseryx earns only when a team pays.',
    },
    { label: 'You approve', line: 'Nothing is shared until you approve a request.' },
    {
      label: 'Dataset Assessment',
      line: 'Worked out in a secure enclave. AI companies review it before they pay, without seeing the data.',
    },
  ],
  howTitle: 'Three steps to a paid license',
  steps: STEPS,
  datasets: {
    title: 'What you can license',
    lede: 'Tabular data and databases, and text kept as records in CSV, JSON or JSONL, each with an assessment. Documents, footage, audio and 3D can show a profile now; assessments follow.',
  },
  benchmarks: {
    title: 'How we assess a dataset',
    lede: 'Readiness shows how clean and complete a table is, from 0 to 100. If the table has an answer column, predictive signal shows how well the other columns predict it.',
  },
  // photo is a file in public/ and linkedin a full address; each shows once it is set.
  founders: {
    title: 'Who builds Aseryx',
    people: [
      {
        name: 'Talabiou Diallo',
        role: 'Co-founder and CEO',
        line: 'Previously at EY, working on enterprise data and AI systems.',
        photo: '/images/team/talabiou-diallo-portrait.jpg',
        linkedin: 'https://www.linkedin.com/in/thd-link',
      },
      {
        name: 'Austin Faulkner-Pearce',
        role: 'Co-founder and CTO',
        line: 'Leads product and engineering. Chainlink hackathon prize winner, building in blockchain and AI since 2023.',
        photo: '/images/team/austin-faulkner-pearce-portrait.jpg',
        linkedin: 'https://www.linkedin.com/in/austin-faulkner-pearce',
      },
    ],
  },
  // Under the founders' cards: where the people building Aseryx studied or
  // worked and the programs they went through, from the founders' LinkedIn
  // profiles. A place shows its logo once the file is in
  // public/images/built-by/ (ratio is the file's width over its height, and
  // height in px balances the marks by eye), and its name until then. named
  // sets the name beside a logo that is only a symbol. The line stays hidden
  // while the list is empty.
  builtBy: {
    title: 'Built by alumni of',
    places: [
      { name: 'EY', logo: '/images/built-by/ey-logo-2019.svg', ratio: 68.67 / 69.32, height: 28 },
      { name: 'George Washington University', logo: '/images/built-by/gwu-wordmark.svg', ratio: 182 / 138.99, height: 48 },
      { name: 'Macquarie University', logo: '/images/built-by/macquarie-logotype.png', ratio: 417 / 120, height: 36 },
      { name: 'Founder Institute', logo: '/images/built-by/founder-institute-mark.png', ratio: 74 / 120, height: 34, named: true },
      { name: 'Founder University', logo: '/images/built-by/founder-university-logo.png', ratio: 404 / 120, height: 34 },
    ],
  },
  // The first four answer what owners ask first; the rest follow.
  faqs: [
    {
      question: 'Who is it for?',
      answer:
        'Anyone who owns a dataset AI companies need. Assessments work today for companies, labs and founders with tabular data, databases or text kept as records; for documents, and for makers, studios and robotics teams with footage, audio or 3D, assessments follow.',
    },
    { question: 'What does it cost?', answer: 'Nothing to list. Aseryx keeps 20% of each license, only when a team pays.' },
    {
      question: "How do teams know it’s good?",
      answer:
        'Every table or database gets an assessment: what it contains and how clean and well-structured it is, worked out from that exact data. For a table with an answer column, the one a model learns to predict, the assessment also shows predictive signal: how well its other columns predict it. Teams can also run a threshold check before they pay: roughly what share of the data meets their conditions, and whether it passes.',
    },
    {
      question: 'Who sees my data?',
      answer: 'Teams see the assessment and their threshold check results. Nothing else is shared until you approve a request.',
    },
    {
      question: 'How long does a license run?',
      answer:
        "3, 6, 9 or 12 months, as set in the request you approve. It’s non-exclusive, so you can license it anywhere else too.",
    },
    {
      question: 'Do teams get a sample?',
      answer: 'No. They read the assessment and run a threshold check instead, so nothing is shared before you approve.',
    },
    {
      question: 'Can I list footage, audio or 3D?',
      answer:
        'You can show a profile now. Assessments and full listings follow; they start with tabular data and databases.',
    },
    { question: 'Is a team asking for my data?', answer: "If no team is asking for your kind of data yet, we’ll tell you." },
    {
      question: 'Where does my data sit?',
      answer:
        "When you lock a dataset, Aseryx stores a locked copy of it. Only a team whose request you approve can open it, and Aseryx can’t. Its assessment is worked out in a secure enclave and attested. The proof covers readiness, not predictive signal.",
    },
    { question: 'When can I start?', answer: 'Aseryx opens in beta soon. List your dataset now and get its profile ready.' },
  ],
  close: {
    title: 'Start with one dataset.',
    lede: 'Nothing is shared until you approve.',
    secondaryAction: 'previewScore',
  },
};
