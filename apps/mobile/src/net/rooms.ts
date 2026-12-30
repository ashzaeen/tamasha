import type { AnyGameModule, GameRooms } from '@tamasha/core';
import { isOnline } from './config';
import { openGameRoom } from './host';
import { JoinQr, linkFor } from './JoinQr';

/** The joining services a game's root screen gets (GameScreenProps.rooms). */
export function gameRooms(game: AnyGameModule): GameRooms {
  return {
    online: isOnline(),
    open: () => openGameRoom(game),
    joinLink: (room) => linkFor(room),
    QrCode: JoinQr,
  };
}
