/**
 * The product path, from Website copy v2: list, review, approve. Each id
 * picks the step's product clip on Home (StepScreen). The list and query
 * steps' loops (public/motion/loops) open List your dataset and For AI
 * companies, and come from the aseryx-motion folder.
 */
export const STEPS = [
  { id: 'list', chip: 'List', title: 'List your dataset', body: 'A table or database gets its assessment.' },
  { id: 'query', chip: 'Review', title: 'AI companies review it', body: 'They read the assessment, run a threshold check if you allow it, then ask for a license.' },
  { id: 'paid', chip: 'Approve', title: 'You approve', body: 'You get paid after the AI company’s 7-day check.' },
];
