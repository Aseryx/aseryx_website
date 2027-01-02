import { STEPS } from '../data/steps.js';

/**
 * Homepage copy, from Website copy v2 (Aseryx Messaging, Website v2 tab).
 * Each fact is said once, where the reader needs it.
 */
export const HOME_COPY = {
  hero: {
    title: 'Assess proprietary datasets before you license or train on them',
    lede: 'See how ready your dataset is for training, and what a model can learn from it, without handing over a single row.',
    // Leads to the datasets from under the buttons
    datasetsPrompt: 'Looking for data?',
  },
  // Assessment, approve, earn. Non-exclusive is answered in the questions.
  // Earn's heading is its figure, rolling into place: "You keep 80%" of every license.
  proof: [
    {
      label: 'Dataset Assessment',
      line: 'Made in a secure enclave. AI companies review it before they pay, without seeing the data.',
    },
    { label: 'You approve', line: 'You accept or decline each request.' },
    {
      label: 'Earn',
      figure: { value: 80, prefix: 'You keep ', suffix: '%' },
      line: 'of every license. Aseryx earns only when an AI company pays.',
    },
  ],
  howTitle: 'From assessment to paid license',
  steps: STEPS,
  datasets: {
    title: 'What you can license',
    lede: 'Assessments start with tabular data and databases, and text kept as records in CSV, JSON or JSONL. Documents, footage, audio and 3D can show a profile now; their assessments follow.',
  },
  benchmarks: {
    title: 'How we assess a dataset',
    lede: 'Enclave-verified readiness and predictive signal checks. Readiness shows how clean and complete a table is, from 0 to 100. If the table has an answer column, predictive signal shows how well the other columns predict it.',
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
    { question: 'What does it cost?', answer: 'Nothing to list. Aseryx keeps 20% of each license, only when an AI company pays.' },
    {
      question: "How do AI companies know it’s good?",
      answer:
        'Every table or database gets an assessment: what it contains and how clean and well-structured it is. For a table with an answer column, the one a model learns to predict, the assessment also shows predictive signal: how well its other columns predict it. If you allow it, AI companies can also run a threshold check on 100 rows or more before they pay: roughly what share of the data meets their conditions, and whether it passes.',
    },
    {
      question: 'Who sees my data?',
      answer: 'AI companies see your approved profile, the assessment, and any threshold check results you allow. Nothing else is shared until you approve a request.',
    },
    {
      question: 'How long does a license run?',
      answer:
        "3, 6, 9 or 12 months, as set in the request you approve. It’s non-exclusive, so you can license it anywhere else too.",
    },
    {
      question: 'Do AI companies get a sample?',
      answer:
        'Not through Aseryx. Some owners publish their own. For a table or database, AI companies read the assessment, and can run a threshold check if the owner allows it.',
    },
    {
      question: 'Can I list footage, audio or 3D?',
      answer:
        'You can show a profile now. Full listings start with tabular data and databases, and other kinds follow.',
    },
    { question: 'Is an AI company asking for my data?', answer: "If no AI company is asking for your kind of data yet, we’ll tell you." },
    {
      question: 'Where does my data sit?',
      answer:
        "Your dataset is encrypted on your device before it is uploaded. Aseryx stores only the encrypted copy and can’t open it. You can open it, and so can an AI company once you approve its request. A secure enclave, a sealed computer that Aseryx can’t see into, opens it only when you allow it to run an assessment or a threshold check.",
    },
    { question: 'When can I start?', answer: 'Aseryx opens in beta soon. List your dataset now and get its profile ready.' },
  ],
  close: {
    title: 'Start with one dataset.',
    secondaryAction: 'previewScore',
  },
};
