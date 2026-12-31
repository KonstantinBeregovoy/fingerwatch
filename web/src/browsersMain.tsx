// First: it brings the styles of the design system, and others go after them.
import { mountPage } from './mountPage';
import { BrowsersPage } from './browsers/BrowsersPage';
import { MEASUREMENTS } from './browsers/measurements';

mountPage(<BrowsersPage measurements={MEASUREMENTS} />);
