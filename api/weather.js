import { feedHandler } from '../feed-handler.mjs';
import { weather } from '../feeds.mjs';

export default feedHandler(weather);
