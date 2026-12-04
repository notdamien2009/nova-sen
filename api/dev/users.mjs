import {handler} from '../../lib/dev-access.mjs';
export {handler};
export default {fetch:request => handler(request)};
