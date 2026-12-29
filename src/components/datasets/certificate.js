/**
 * Whether a dataset carries an assessment yet, and what its card and
 * profile say either way. Assessments start with tabular data and databases;
 * text, footage, audio and 3D can show a profile now, and theirs follow.
 */
export const CERTIFICATE = {
  // status is CertificateMark's: the closed seal, or the faint ring alone
  issued: {
    status: 'certified',
    label: 'Dataset Assessment',
    body: 'What this dataset contains and how clean and well-structured it is, worked out from this exact data.',
  },
  toFollow: {
    status: 'to-follow',
    label: 'Assessment to follow',
    body: 'Assessments start with tabular data and databases; for text, footage, audio and 3D they follow.',
  },
};

// The kinds of data assessments start with
const ASSESSED_KINDS = new Set(['Tabular', 'Spreadsheets']);

/** Whether a dataset's cards and lists say where its assessment stands: once it has one, or while a table waits for its own. */
export const showsCertificate = (dataset) => Boolean(dataset.certificate) || ASSESSED_KINDS.has(dataset.modality);

// A dataset says it carries an assessment only once one has been issued for
// it, marked by `certificate: true` on its entry in src/data/datasets.js. The
// kind of data isn't enough: a text dataset can still be waiting for its run,
// and its card would then claim an assessment nobody can see.
export const certificateFor = (dataset) => (dataset.certificate ? CERTIFICATE.issued : CERTIFICATE.toFollow);
