/**
 * The drawn scene from the Home - Alive mock: Backgrounds (Sky, Wall), Cast
 * (Crow, StreetCat), Objects, Shelf and ShuttedShop, plus the ambient clock
 * and art helpers they share.
 */
export { scenePeriods, blinkOpacity, tailAngle, useLoop } from './ambient';
export { art, type ArtColor } from './art';
export { BlinkCircle, BlinkPath } from './Blink';
export { CAT_BOX, Crow, StreetCat, type CrowPose, type CrowProps, type StreetCatProps } from './Cast';
export { ArtFrame, SceneGroup, SceneText, type ArtFrameProps, type SceneTextProps } from './frame';
export {
  BrickPhone,
  Cassette,
  Clothesline,
  CLOTHESLINE_BOX,
  Kite,
  KITE_BOX,
  OBJECT_BOX,
  OldTv,
  type CassetteProps,
} from './Objects';
export { Shelf, SHELF_BOX, SHELF_SPOTS, ShelfSpot, type ShelfProps } from './Shelf';
export { ShuttedShop, SHOP_BOX, type ShuttedShopProps } from './ShuttedShop';
export { Sky, SKY_SIZE, type SkyProps } from './Sky';
export { brickPaths } from './geometry';
export { Wall, type WallProps } from './Wall';
