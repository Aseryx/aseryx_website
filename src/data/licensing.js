/**
 * Who does what in a license, in the order the diagram shows them (owner,
 * Aseryx, your team), shared by dataset profiles and the For AI companies page.
 * `signs` marks the two parties to the license; Aseryx is not one of them.
 */
export const LICENSING_STEPS = [
  { title: 'Owner', signs: true, body: 'Owns the data and approves every request.' },
  { title: 'Aseryx', signs: false, body: 'Runs the Aseryx Dataset Assessment on tables and databases, and holds your payment until 7 days after the owner approves.' },
  { title: 'Your team', signs: true, body: 'Reads the assessment, runs a threshold check if the owner allows it, and asks for a license.' },
];
