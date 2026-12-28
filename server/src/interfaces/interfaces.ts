export interface IUser {
  username: string;
  socketId: string;
}

export interface ITankArmor {
  front: number;
  back: number;
  side: number;
}

export interface ITankShot {
  sides: number;
  min: number;
  max: number;
  type: "tank" | "arta" | "repair" | "fire" | "smoke" | "mine" | "boom" | "squad" | "area";
}

export interface ILowSilhouette {
  isLowSilhouette: boolean;
}

export interface IShotThrough {
  isShotThrough: boolean;
}

export interface IPush {
  isPush: boolean;
}

export interface ITankType extends ILowSilhouette, IShotThrough, IPush {
  typeMove: "track" | "wheel";
  img: string;
  armor: ITankArmor;
  shot: ITankShot;
  damage: number;
  moves: number;
  isMoveWater: boolean;
  isCutTree: boolean;
  isClearMine: boolean;
  isDoubleShot: boolean;
  isCrossBridge: boolean;
  isFlag: boolean;
  isCanPush: boolean;
  isCanBurn: boolean;
  isMoveIce: boolean;
  isMoveGround: boolean;
  isLandLightBoat: boolean;
  isLandHeavyBoat: boolean;
  isShotAir: boolean;
  isShotGround: boolean;
}

export interface IObjectType extends IShotThrough, ILowSilhouette, IPush {
  img: string;
  isCanMoveThrough: boolean;
}
export interface IEffectType extends IShotThrough {
  img: string;
}
export interface IBridge extends IEffectType {
  moves: number;
}
export type TankType = ITankType | IObjectType | IEffectType | IBridge;
export type TypeTanksMap = Record<string, TankType>;

export interface ITank {
  type: string;
  rotate: number;
  player: number;
  isAlive: boolean;
  isFire: boolean;
  isRoad: boolean;
  isCanTurn: boolean;
  isFlying: boolean;
}
export interface IWall {
  type: string;
}
export interface IFire extends IWall {
  isFire: boolean;
}
export interface ICell {
  object: [ITank | IWall | null, ITank | IWall | null, ITank | null];
  effect: ITank | IWall | IFire | null;
}
export type Cell = ICell;
export type Board = Cell[][];

export interface ICoord {
  row: number;
  col: number;
}
export type Coord = ICoord | null;

export interface ISelected extends ICoord {
  rotate: number;
  index: number;
}
export type Selected = ISelected | null;

export interface IGameSession {
  board: Board;
  prevBoard: Board;
  size: number;
  isWhiteTurn: boolean;
  selected: Selected;
  prevSelected: Selected;
  move: number;
  highlighted: Set<string>;
  history: Set<string>;
  letters: string[];
  map: string;
  whitePlayer: string;
  blackPlayer: string;
  wasShot: boolean;
  wasLanding: boolean;
}
export type GameSession = IGameSession;

export interface IMap {
  map: string;
  size: number;
  //obstacles
  isMud: boolean;
  isIce: boolean;
  isRoad: boolean;
  isHedg: boolean;
  isFire: boolean;
  isWate: boolean;
  isMine: boolean;
  isTree: boolean;
  isLwal: boolean;
  isWall: boolean;
  isTurret: boolean;
  isSpecialPieces: boolean;
  isAirborne: boolean;
  isFunSetPlus: boolean;
  isFunSet: boolean;
  isExtended: boolean;
  isBasic: boolean;
  isSmokeTank: boolean;
  isFireTank: boolean;
  isMineTank: boolean;
  isBoomTank: boolean;
  isUltraHeavyTank: boolean;
  isRepairTank: boolean;
  isBridgeTank: boolean;
  isDoubleShot: boolean;
  isBoat: boolean;
  isShip: boolean;
  isLowSilhouetteTank: boolean;
}
