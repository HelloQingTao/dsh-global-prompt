/**
 * HTTP implementation of the editor IO boundary: talks to the host half's
 * `/api/global-prompt` route. Untested wiring — the editor tests inject a fake
 * api; the real route is verified by the install/run check (seam 3).
 */
import type { GlobalPromptApi } from './GlobalPromptEditor';
export declare function createHttpApi(): GlobalPromptApi;
