import core from './core.js';
import listing from './listing.js';
import project from './project.js';
import tools from './tools.js';
import content from './content.js';
import enquiry from './enquiry.js';

// One dictionary per site area so the areas can be translated independently. Keys are the exact English text.
export const AREAS={core,listing,project,enquiry,tools,content};
export default Object.assign({},...Object.values(AREAS));
