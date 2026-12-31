import { DevRoomScreen } from '../../dev/DevRoomScreen';
import { LostScreen } from '../../empty/LostScreen';

/**
 * Hidden test room for everyone's-phones games (DECISIONS #39). Development builds only:
 * a production build shows the not-found page here, and the dev screen is never reached.
 */
export default function DevRoomRoute() {
  if (!__DEV__) return <LostScreen />;
  return <DevRoomScreen />;
}
