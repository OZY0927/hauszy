import core from './core.js';
import listing from './listing.js';
import project from './project.js';
import tools from './tools.js';
import content from './content.js';
import enquiry from './enquiry.js';
import answers from './answers.js';
import pages from './pages.js';
import developers from './developers.js';
import map from './map.js';

// One dictionary per site area so the areas can be translated independently. Keys are the exact English text.
export const AREAS={core,listing,project,enquiry,tools,content,answers,pages,developers,map};
export default Object.assign({},...Object.values(AREAS));
