import Button from './Button.jsx';
import { CTA } from '../../config/ctas.js';

/**
 * A Button whose label and destination come from the shared CTA list. `label` words the action for one place; the
 * destination stays the list's.
 */
const CtaButton = ({ action, label, ...props }) => {
  const { label: listed, to, href } = CTA[action];
  return (
    <Button to={to} href={href} {...props}>
      {label ?? listed}
    </Button>
  );
};

export default CtaButton;
