/**
 * The home scene (design system: Backgrounds, Cast, Objects, Shelf, ShuttedShop),
 * ported from the home mock. Art boxes keep the mock's coordinates (390 wide),
 * so a screen lays pieces out in mock units and scales them all by one factor.
 */
export { Sky, useLoop, type SkyProps } from './Sky';
export { SleepingCat, type SleepingCatProps } from './Cast';
export {
  type ArtProps,
  type ArtWords,
  SkyArtBox,
  WallTopArt,
  WallTopArtBox,
  WallArt,
  WallArtBox,
  CatArtBox,
  NoticesArt,
  NoticesArtBox,
  ShelfArt,
  ShelfArtBox,
  TvArt,
  CassetteArt,
  BrickPhoneArt,
  ShopArt,
  ShopArtBox,
  PoushArt,
  BoishakhArt,
  EidArt,
  RainArt,
  CheerArt,
} from './art/mock.generated';
