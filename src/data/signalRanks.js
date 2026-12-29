// Written by scripts/build-signal-ranks.mjs from aseryx_benchmarks
// benchmarks/reports/runs/2026-12-29-rank-by-version.json. Run it again after the record changes; do not edit by hand.

/** Each version, the reading it is drawn by, and how often that reading put two datasets in the trained models' order (%, 95% interval). */
export const RANK_VERSIONS = [
  { version: '0.6', reading: 'readiness', share: 57.8, low: 45.4, high: 69.3 },
  { version: '0.7', reading: 'readiness', share: 39.4, low: 29.3, high: 50.6 },
  { version: '0.8', reading: 'readiness', share: 44.6, low: 33.2, high: 57.3 },
  { version: '0.9', reading: 'readiness', share: 44.6, low: 33.2, high: 57.3 },
  { version: '0.10', reading: 'readiness', share: 45, low: 33.3, high: 57.7 },
  { version: '0.11', reading: 'readiness', share: 45.4, low: 34.3, high: 57.7 },
  { version: '0.12', reading: 'readiness', share: 45.4, low: 34.3, high: 57.3 },
  { version: '0.13', reading: 'signal', share: 88.4, low: 78.7, high: 95.3 },
  { version: '0.14', reading: 'signal', share: 88.4, low: 78.7, high: 95.3 },
];

/** The datasets behind the shares, and predictive signal's share (0.14) on those the chart leaves out. */
export const RANK_POOL = { datasets: 29, pairs: 406, middle: { datasets: 13, share: 65.4, low: 45.2, high: 84.9 } };

/** The datasets shown, strongest model first: [board key, the model it trains, its reading in each version (readiness, or the signal's AUC in millionths), the model's AUC]. */
export const RANK_ROWS = [
  ["3_kr-vs-kp","strong",[20,99,99,99,99,99,99,991832,990726],0.9999433447515449],
  ["1462_banknote-authentication","strong",[38,93,93,93,93,96,97,996032,997257],0.9998568258286206],
  ["pol","strong",[41,99,99,99,99,99,99,992921,993300],0.9991683001848665],
  ["4534_PhishingWebsites","strong",[0,100,100,100,100,100,100,987339,983188],0.9962044508206429],
  ["twonorm","strong",[47,100,100,100,100,100,100,993250,992177],0.9939810031499092],
  ["50_tic-tac-toe","strong",[19,100,100,100,100,100,100,894376,893825],0.9936702127659575],
  ["44_spambase","strong",[0,50,50,50,50,84,85,971441,970799],0.9929062126642773],
  ["40983_wilt","strong",[46,99,99,99,99,99,99,983007,982861],0.9865076699137835],
  ["diabetes_indicators","weak",[0,100,94,94,95,97,92,806275,803730],0.8011667080524351],
  ["37_diabetes","weak",[26,100,100,100,100,100,100,822597,810756],0.7962139917695472],
  ["31_credit-g","weak",[9,100,100,100,100,100,100,772834,759601],0.7836507936507937],
  ["1464_blood-transfusion-service-center","weak",[0,100,81,81,79,90,91,738580,717994],0.7251461988304094],
  ["1480_ilpd","weak",[16,90,94,94,92,96,96,725643,729188],0.71808],
  ["diabetes_readmission","weak",[35,100,100,100,100,100,100,663828,664693],0.6704639918150919],
  ["hill","weak",[12,100,100,100,100,100,100,542854,531519],0.6150779267850671],
  ["lung_cancer","weak",[21,100,100,100,100,100,100,531057,498219],0.5537770095073467],
];
