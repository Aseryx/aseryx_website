import ClipFrame from '../product/ClipFrame.jsx';

// Each How it works step's product clip, by step id: the flow in the app that
// the step's words describe.
const CLIPS = { list: 'list-dataset', query: 'ask-license', paid: 'grant-access' };

/** A How it works step's clip, centred in the step's column. */
const StepScreen = ({ step }) => <ClipFrame name={CLIPS[step.id]} className="mx-auto" />;

export default StepScreen;
