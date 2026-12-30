import type { Server, Socket } from "socket.io";
import userService from "../services/userService.js";
import { Events } from "../socketEvents.js";
import type {
  TypeTanksMap,
  Board,
  Coord,
  ITank,
  ITankType,
  Cell,
  Selected,
  GameSession,
  IShotThrough,
  IPush,
  ILowSilhouette,
  IFire,
  ISelected,
  IObjectType,
  IGameSession,
} from "../interfaces/interfaces.js";

import fs from "fs";
import path from "node:path";
import { isSea } from "node:sea";
import { fileURLToPath } from "node:url";
import mapService from "../services/mapService.js";

const DIRS = {
  "-1,0": 0,
  "-1,1": 45,
  "0,1": 90,
  "1,1": 135,
  "1,0": 180,
  "1,-1": 225,
  "0,-1": 270,
  "-1,-1": 315,
};
const DIRS_ROTATE = {
  0: [-1, 0],
  45: [-1, 1],
  90: [0, 1],
  135: [1, 1],
  180: [1, 0],
  225: [1, -1],
  270: [0, -1],
  315: [-1, -1],
};
const OBJECTS: Record<string, Cell> = {
  mud: { object: [null, null, null], effect: { type: "mud" } },
  ice: { object: [null, null, null], effect: { type: "ice" } },
  road: { object: [null, null, null], effect: { type: "road" } },
  hedg: { object: [null, null, null], effect: { type: "hedg" } },
  fire: { object: [null, null, null], effect: { type: "hedg", isFire: true } },
  wate: { object: [null, null, null], effect: { type: "wate" } },
  smok: { object: [{ type: "smok" }, null, null], effect: null },
  mine: { object: [{ type: "mine" }, null, null], effect: null },
  tree: { object: [{ type: "tree" }, null, null], effect: null },
  lwal: { object: [{ type: "lwal" }, null, null], effect: null },
  wall: { object: [{ type: "wall" }, null, null], effect: null },
  b0: {
    object: [null, null, null],
    effect: { type: "bridge", player: -1, rotate: 0, isAlive: true },
  },
  b45: {
    object: [null, null, null],
    effect: { type: "bridge", player: -1, rotate: 45, isAlive: true },
  },
  b90: {
    object: [null, null, null],
    effect: { type: "bridge", player: -1, rotate: 90, isAlive: true },
  },
  b135: {
    object: [null, null, null],
    effect: { type: "bridge", player: -1, rotate: 135, isAlive: true },
  },
  b180: {
    object: [null, null, null],
    effect: { type: "bridge", player: -1, rotate: 180, isAlive: true },
  },
  b225: {
    object: [null, null, null],
    effect: { type: "bridge", player: -1, rotate: 225, isAlive: true },
  },
  b270: {
    object: [null, null, null],
    effect: { type: "bridge", player: -1, rotate: 270, isAlive: true },
  },
  b315: {
    object: [null, null, null],
    effect: { type: "bridge", player: -1, rotate: 315, isAlive: true },
  },
  wLTK: {
    object: [
      {
        type: "wLTK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wMTK: {
    object: [
      {
        type: "wMTK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wHTK: {
    object: [
      {
        type: "wHTK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wRTK: {
    object: [
      {
        type: "wRTK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wTHK: {
    object: [
      {
        type: "wTHK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wTTK: {
    object: [
      {
        type: "wTTK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wASK: {
    object: [
      {
        type: "wASK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wSLK: {
    object: [
      {
        type: "wSLK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wAHK: {
    object: [
      {
        type: "wAHK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wAMK: {
    object: [
      {
        type: "wAMK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wITK: {
    object: [
      {
        type: "wITK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wHDK: {
    object: [
      {
        type: "wHDK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wCTK: {
    object: [
      {
        type: "wCTK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wAL: {
    object: [
      null,
      null,
      {
        type: "wAL",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: true,
      },
    ],
    effect: null,
  },
  wAU: {
    object: [
      null,
      null,
      {
        type: "wAU",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: true,
      },
    ],
    effect: null,
  },
  wT: {
    object: [
      {
        type: "wT",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wLT: {
    object: [
      {
        type: "wLT",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wMT: {
    object: [
      {
        type: "wMT",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wHT: {
    object: [
      {
        type: "wHT",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wTD: {
    object: [
      {
        type: "wTD",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wHM: {
    object: [
      {
        type: "wHM",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wRT: {
    object: [
      {
        type: "wRT",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wHB: {
    object: [
      {
        type: "wHB",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wST: {
    object: [
      {
        type: "wST",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wSTK: {
    object: [
      {
        type: "wSTK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wLH: {
    object: [
      {
        type: "wLH",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wTT: {
    object: [
      {
        type: "wTT",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wTH: {
    object: [
      {
        type: "wTH",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wAG: {
    object: [
      {
        type: "wAG",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wLM: {
    object: [
      {
        type: "wLM",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wHH: {
    object: [
      {
        type: "wHH",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wRL: {
    object: [
      {
        type: "wRL",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wAM: {
    object: [
      {
        type: "wAM",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wMS: {
    object: [
      {
        type: "wMS",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wB: {
    object: [
      {
        type: "wB",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wR: {
    object: [
      {
        type: "wR",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wTK: {
    object: [
      {
        type: "wTK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wIT: {
    object: [
      {
        type: "wIT",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wHD: {
    object: [
      {
        type: "wHD",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wAH: {
    object: [
      {
        type: "wAH",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wSL: {
    object: [
      {
        type: "wSL",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wFT: {
    object: [
      {
        type: "wFT",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wML: {
    object: [
      {
        type: "wML",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wAS: {
    object: [
      {
        type: "wAS",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wRB: {
    object: [
      {
        type: "wRB",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wFB: {
    object: [
      {
        type: "wFB",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wGB: {
    object: [
      {
        type: "wGB",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wLL: {
    object: [
      null,
      {
        type: "wLL",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
    ],
    effect: null,
  },
  wLLr: {
    object: [
      null,
      {
        type: "wLL",
        player: 1,
        rotate: 45,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
    ],
    effect: null,
  },
  wLLl: {
    object: [
      null,
      {
        type: "wLL",
        player: 1,
        rotate: 315,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
    ],
    effect: null,
  },
  wHL: {
    object: [
      null,
      {
        type: "wHL",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
    ],
    effect: null,
  },
  wHLr: {
    object: [
      null,
      {
        type: "wHL",
        player: 1,
        rotate: 45,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
    ],
    effect: null,
  },
  wHLl: {
    object: [
      null,
      {
        type: "wHL",
        player: 1,
        rotate: 315,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
    ],
    effect: null,
  },
  wP: {
    object: [
      {
        type: "wP",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  //special
  wAO: {
    object: [
      {
        type: "wAO",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wAOK: {
    object: [
      {
        type: "wAOK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wAC: {
    object: [
      {
        type: "wAC",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wACK: {
    object: [
      {
        type: "wACK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wCT: {
    object: [
      {
        type: "wCT",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wLD: {
    object: [
      {
        type: "wLD",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wUT: {
    object: [
      {
        type: "wUT",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wAB: {
    object: [
      {
        type: "wAB",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  //air
  wAA: {
    object: [
      {
        type: "wAA",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wAAK: {
    object: [
      {
        type: "wAAK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wFA: {
    object: [
      {
        type: "wFA",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  wFAK: {
    object: [
      {
        type: "wFAK",
        player: 1,
        rotate: 0,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  //Black
  bLTK: {
    object: [
      {
        type: "bLTK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bMTK: {
    object: [
      {
        type: "bMTK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bHTK: {
    object: [
      {
        type: "bHTK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bRTK: {
    object: [
      {
        type: "bRTK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bTHK: {
    object: [
      {
        type: "bTHK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bTTK: {
    object: [
      {
        type: "bTTK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bASK: {
    object: [
      {
        type: "bASK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bSLK: {
    object: [
      {
        type: "bSLK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bAHK: {
    object: [
      {
        type: "bAHK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bAMK: {
    object: [
      {
        type: "bAMK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bITK: {
    object: [
      {
        type: "bITK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bHDK: {
    object: [
      {
        type: "bHDK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bCTK: {
    object: [
      {
        type: "bCTK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bLT: {
    object: [
      {
        type: "bLT",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bMT: {
    object: [
      {
        type: "bMT",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bHT: {
    object: [
      {
        type: "bHT",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bTD: {
    object: [
      {
        type: "bTD",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bHM: {
    object: [
      {
        type: "bHM",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bRT: {
    object: [
      {
        type: "bRT",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bHB: {
    object: [
      {
        type: "bHB",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bST: {
    object: [
      {
        type: "bST",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bSTK: {
    object: [
      {
        type: "bSTK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bLH: {
    object: [
      {
        type: "bLH",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bTT: {
    object: [
      {
        type: "bTT",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bTH: {
    object: [
      {
        type: "bTH",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bAG: {
    object: [
      {
        type: "bAG",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bLM: {
    object: [
      {
        type: "bLM",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bHH: {
    object: [
      {
        type: "bHH",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bRL: {
    object: [
      {
        type: "bRL",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bAM: {
    object: [
      {
        type: "bAM",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bMS: {
    object: [
      {
        type: "bMS",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bB: {
    object: [
      {
        type: "bB",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bR: {
    object: [
      {
        type: "bR",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bTK: {
    object: [
      {
        type: "bTK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bIT: {
    object: [
      {
        type: "bIT",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bHD: {
    object: [
      {
        type: "bHD",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bAH: {
    object: [
      {
        type: "bAH",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bSL: {
    object: [
      {
        type: "bSL",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bFT: {
    object: [
      {
        type: "bFT",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bML: {
    object: [
      {
        type: "bML",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bAS: {
    object: [
      {
        type: "bAS",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bRB: {
    object: [
      {
        type: "bRB",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bFB: {
    object: [
      {
        type: "bFB",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bGB: {
    object: [
      {
        type: "bGB",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bLL: {
    object: [
      null,
      {
        type: "bLL",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
    ],
    effect: null,
  },
  bLLr: {
    object: [
      null,
      {
        type: "bLL",
        player: 2,
        rotate: 135,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
    ],
    effect: null,
  },
  bLLl: {
    object: [
      null,
      {
        type: "bLL",
        player: 2,
        rotate: 225,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
    ],
    effect: null,
  },
  bHL: {
    object: [
      null,
      {
        type: "bHL",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
    ],
    effect: null,
  },
  bHLr: {
    object: [
      null,
      {
        type: "bHL",
        player: 2,
        rotate: 135,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
    ],
    effect: null,
  },
  bHLl: {
    object: [
      null,
      {
        type: "bHL",
        player: 2,
        rotate: 225,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
    ],
    effect: null,
  },
  bP: {
    object: [
      {
        type: "bP",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  //special
  bAO: {
    object: [
      {
        type: "bAO",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bAOK: {
    object: [
      {
        type: "bAOK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bAC: {
    object: [
      {
        type: "bAC",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bACK: {
    object: [
      {
        type: "bACK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bCT: {
    object: [
      {
        type: "bCT",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bLD: {
    object: [
      {
        type: "bLD",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bUT: {
    object: [
      {
        type: "bUT",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bAB: {
    object: [
      {
        type: "bAB",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  //air
  bAA: {
    object: [
      {
        type: "bAA",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bAAK: {
    object: [
      {
        type: "bAAK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bFA: {
    object: [
      {
        type: "bFA",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bFAK: {
    object: [
      {
        type: "bFAK",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
  bAL: {
    object: [
      null,
      null,
      {
        type: "bAL",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: true,
      },
    ],
    effect: null,
  },
  bAU: {
    object: [
      null,
      null,
      {
        type: "bAU",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: true,
      },
    ],
    effect: null,
  },
  bT: {
    object: [
      {
        type: "bT",
        player: 2,
        rotate: 180,
        isAlive: true,
        isFire: false,
        isRoad: false,
        isCanTurn: true,
        isFlying: false,
      },
      null,
      null,
    ],
    effect: null,
  },
};
const ROTATE_NSEW = {
  0: "С",
  45: "СВ",
  90: "В",
  135: "ЮВ",
  180: "Ю",
  225: "ЮЗ",
  270: "З",
  315: "СЗ",
};

let _typeTanks: TypeTanksMap;
const ANGLE = 45;

const gamesSession = new Map<string, GameSession>();
export const playersGame = new Map<string, string>();

function initTypeTanksMap(SIZE: number) {
  let typeTanks: TypeTanksMap = {
    //block

    //effect
    mud: {
      img: "/sprites/mud.png",
      isShotThrough: true,
    },
    hedg: {
      img: "/sprites/hedg.png",
      isShotThrough: false,
    },
    road: {
      img: "/sprites/road.png",
      isShotThrough: true,
    },
    wate: {
      img: "/sprites/wate.png",
      isShotThrough: true,
    },
    ice: {
      img: "/sprites/ice.png",
      isShotThrough: true,
    },
    bridge: {
      img: "/sprites/bridge.png",
      isShotThrough: true,
      moves: 1,
      isMoveGround: true,
      isMoveWater: false,
    },

    //object
    tree: {
      img: "/sprites/tree.png",
      isPush: false,
      isShotThrough: false,
      isLowSilhouette: false,
      isCanMoveThrough: false,
    },
    lwal: {
      img: "/sprites/lwal.png",
      isPush: false,
      isShotThrough: true,
      isLowSilhouette: true,
      isCanMoveThrough: false,
    },
    wall: {
      img: "/sprites/wall.png",
      isPush: false,
      isShotThrough: false,
      isLowSilhouette: false,
      isCanMoveThrough: false,
    },
    mine: {
      img: "/sprites/mine.png",
      isShotThrough: true,
      isCanMoveThrough: true,
    },
    smok: {
      img: "/sprites/smok.png",
      isShotThrough: false,
      isCanMoveThrough: true,
    },

    //white
    wLTK: {
      img: "/sprites/wLTK.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wMTK: {
      img: "/sprites/wMTK.png",
      armor: { front: 2, side: 1, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wHTK: {
      img: "/sprites/wHTK.png",
      armor: { front: 3, side: 2, back: 1 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 3,
      moves: 3,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: true,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wRTK: {
      img: "/sprites/wRTK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 6,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wTHK: {
      img: "/sprites/wTHK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wTTK: {
      img: "/sprites/wTTK.png",
      armor: { front: 2, side: 1, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 21,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: true,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wASK: {
      img: "/sprites/wASK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 8, min: 1, max: 1, type: "squad" },
      damage: 3,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wSLK: {
      img: "/sprites/wSLK.png",
      armor: { front: 2, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "smoke" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wAHK: {
      img: "/sprites/wAHK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 3, max: 6, type: "arta" },
      damage: 3,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wAMK: {
      img: "/sprites/wAMK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wITK: {
      img: "/sprites/wITK.png",
      armor: { front: 2, side: 2, back: 2 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wHDK: {
      img: "/sprites/wHDK.png",
      armor: { front: 3, side: 3, back: 1 },
      shot: { sides: 1, min: 2, max: SIZE, type: "tank" },
      damage: 5,
      moves: 3,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wCTK: {
      img: "/sprites/wCTK.png",
      armor: { front: 1, side: 2, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wLT: {
      img: "/sprites/wLT.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wAL: {
      img: "/sprites/wAL.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wMT: {
      img: "/sprites/wMT.png",
      armor: { front: 2, side: 1, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wHT: {
      img: "/sprites/wHT.png",
      armor: { front: 3, side: 2, back: 1 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 3,
      moves: 3,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: true,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wTD: {
      img: "/sprites/wTD.png",
      armor: { front: 2, side: 1, back: 0 },
      shot: { sides: 1, min: 2, max: SIZE, type: "tank" },
      damage: 4,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wHM: {
      img: "/sprites/wHM.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 1, min: 3, max: 5, type: "arta" },
      damage: 5,
      moves: 3,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wRT: {
      img: "/sprites/wRT.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 6,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wHB: {
      img: "/sprites/wHB.png",
      armor: { front: 3, side: 2, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 3,
      moves: 3,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: true,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: true,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wST: {
      img: "/sprites/wST.png",
      armor: { front: 4, side: 3, back: 2 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 4,
      moves: 2,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: true,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    wSTK: {
      img: "/sprites/wSTK.png",
      armor: { front: 4, side: 3, back: 2 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 4,
      moves: 2,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: true,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    wLH: {
      img: "/sprites/wLH.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 4, max: 7, type: "arta" },
      damage: 3,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wTT: {
      img: "/sprites/wTT.png",
      armor: { front: 2, side: 1, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 21,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: true,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wTH: {
      img: "/sprites/wTH.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wAG: {
      img: "/sprites/wAG.png",
      armor: { front: 3, side: 0, back: 0 },
      shot: { sides: 1, min: 2, max: SIZE, type: "tank" },
      damage: 3,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wLM: {
      img: "/sprites/wLM.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 1, min: 2, max: 3, type: "arta" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wHH: {
      img: "/sprites/wHH.png",
      armor: { front: 1, side: 1, back: 0 },
      shot: { sides: 1, min: 5, max: 9, type: "arta" },
      damage: 4,
      moves: 3,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wRL: {
      img: "/sprites/wRL.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 3, max: 6, type: "arta" },
      damage: 5,
      moves: 3,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: true,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wAM: {
      img: "/sprites/wAM.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wMS: {
      img: "/sprites/wMS.png",
      armor: { front: 2, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: true,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wB: {
      img: "/sprites/wB.png",
      armor: { front: 1, side: 1, back: 1 },
      shot: { sides: 0, min: 0, max: -1, type: "tank" },
      damage: 0,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: false,
    },
    wR: {
      img: "/sprites/wR.png",
      armor: { front: 1, side: 1, back: 0 },
      shot: { sides: 1, min: 1, max: 1, type: "repair" },
      damage: 0,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    //
    wTK: {
      img: "/sprites/wTK.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 1, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 4,
      isPush: true,
      isShotThrough: true,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: true,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wIT: {
      img: "/sprites/wIT.png",
      armor: { front: 2, side: 2, back: 2 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wHD: {
      img: "/sprites/wHD.png",
      armor: { front: 3, side: 3, back: 1 },
      shot: { sides: 1, min: 2, max: SIZE, type: "tank" },
      damage: 5,
      moves: 3,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wAH: {
      img: "/sprites/wAH.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 3, max: 6, type: "arta" },
      damage: 3,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wSL: {
      img: "/sprites/wSL.png",
      armor: { front: 2, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "smoke" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wFT: {
      img: "/sprites/wFT.png",
      armor: { front: 3, side: 2, back: 1 },
      shot: { sides: 3, min: 2, max: 2, type: "fire" },
      damage: 9,
      moves: 3,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wML: {
      img: "/sprites/wML.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 1, max: 1, type: "mine" },
      damage: 0,
      moves: 6,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "wheel",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wAS: {
      img: "/sprites/wAS.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 8, min: 1, max: 1, type: "squad" },
      damage: 3,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wAU: {
      img: "/sprites/wAU.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 8, min: 1, max: 1, type: "squad" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wRB: {
      img: "/sprites/wRB.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 8, min: 1, max: 1, type: "boom" },
      damage: 5,
      moves: 5,
      isPush: true,
      isShotThrough: true,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: true,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wFB: {
      img: "/sprites/wFB.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: false,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    wGB: {
      img: "/sprites/wGB.png",
      armor: { front: 2, side: 1, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 4,
      isPush: false,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    wP: {
      img: "/sprites/wP.png",
      armor: { front: 5, side: 5, back: 5 },
      shot: { sides: 3, min: 1, max: SIZE, type: "tank" },
      damage: 4,
      moves: 0,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    wT: {
      img: "/sprites/wT.png",
      armor: { front: 4, side: 4, back: 4 },
      shot: { sides: 10, min: 1, max: 3, type: "area" },
      damage: 1,
      moves: 0,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: true,
      isShotGround: false,
    },
    wLL: {
      img: "/sprites/wLL.png",
      armor: { front: 0, side: 1, back: 0 },
      shot: { sides: 0, min: 0, max: -1, type: "tank" },
      damage: 0,
      moves: 4,
      isPush: false,
      isShotThrough: true,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: true,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: false,
    },
    wHL: {
      img: "/sprites/wHL.png",
      armor: { front: 0, side: 2, back: 0 },
      shot: { sides: 0, min: 0, max: -1, type: "tank" },
      damage: 0,
      moves: 3,
      isPush: false,
      isShotThrough: true,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: true,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: false,
    },
    //special
    wAO: {
      img: "/sprites/wAO.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 2, max: 5, type: "tank" },
      damage: 1,
      moves: 7,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "wheel",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wAOK: {
      img: "/sprites/wAOK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 2, max: 5, type: "tank" },
      damage: 1,
      moves: 7,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "wheel",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wAC: {
      img: "/sprites/wAC.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 6,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "wheel",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wACK: {
      img: "/sprites/wACK.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 6,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "wheel",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wCT: {
      img: "/sprites/wCT.png",
      armor: { front: 1, side: 2, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wLD: {
      img: "/sprites/wLD.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 1, min: 2, max: SIZE, type: "tank" },
      damage: 3,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wUT: {
      img: "/sprites/wUT.png",
      armor: { front: 5, side: 4, back: 3 },
      shot: { sides: 6, min: 2, max: SIZE, type: "tank" },
      damage: 53,
      moves: 1,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: true,
      isClearMine: false,
      isDoubleShot: true,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    wAB: {
      img: "/sprites/wAB.png",
      armor: { front: 2, side: 2, back: 2 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 3,
      isPush: false,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    //air
    wAA: {
      img: "/sprites/wAA.png",
      armor: { front: 1, side: 1, back: 0 },
      shot: { sides: 8, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: true,
      isShotGround: true,
    },
    wAAK: {
      img: "/sprites/wAAK.png",
      armor: { front: 1, side: 1, back: 0 },
      shot: { sides: 8, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    wFA: {
      img: "/sprites/wFA.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 8, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: true,
      isShotGround: true,
    },
    wFAK: {
      img: "/sprites/wFAK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 8, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    //Black
    bLTK: {
      img: "/sprites/bLTK.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bMTK: {
      img: "/sprites/bMTK.png",
      armor: { front: 2, side: 1, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bHTK: {
      img: "/sprites/bHTK.png",
      armor: { front: 3, side: 2, back: 1 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 3,
      moves: 3,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: true,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bRTK: {
      img: "/sprites/bRTK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 6,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bTHK: {
      img: "/sprites/bTHK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bTTK: {
      img: "/sprites/bTTK.png",
      armor: { front: 2, side: 1, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 21,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: true,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bASK: {
      img: "/sprites/bASK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 8, min: 1, max: 1, type: "squad" },
      damage: 3,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bSLK: {
      img: "/sprites/bSLK.png",
      armor: { front: 2, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "smoke" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bAHK: {
      img: "/sprites/bAHK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 3, max: 6, type: "arta" },
      damage: 3,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bAMK: {
      img: "/sprites/bAMK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bITK: {
      img: "/sprites/bITK.png",
      armor: { front: 2, side: 2, back: 2 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bHDK: {
      img: "/sprites/bHDK.png",
      armor: { front: 3, side: 3, back: 1 },
      shot: { sides: 1, min: 2, max: SIZE, type: "tank" },
      damage: 5,
      moves: 3,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bCTK: {
      img: "/sprites/bCTK.png",
      armor: { front: 1, side: 2, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bLT: {
      img: "/sprites/bLT.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bAL: {
      img: "/sprites/bAL.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bMT: {
      img: "/sprites/bMT.png",
      armor: { front: 2, side: 1, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bHT: {
      img: "/sprites/bHT.png",
      armor: { front: 3, side: 2, back: 1 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 3,
      moves: 3,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: true,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bTD: {
      img: "/sprites/bTD.png",
      armor: { front: 2, side: 1, back: 0 },
      shot: { sides: 1, min: 2, max: SIZE, type: "tank" },
      damage: 4,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bHM: {
      img: "/sprites/bHM.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 1, min: 3, max: 5, type: "arta" },
      damage: 5,
      moves: 3,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bRT: {
      img: "/sprites/bRT.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 6,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bHB: {
      img: "/sprites/bHB.png",
      armor: { front: 3, side: 2, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 3,
      moves: 3,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: true,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: true,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bST: {
      img: "/sprites/bST.png",
      armor: { front: 4, side: 3, back: 2 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 4,
      moves: 2,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: true,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    bSTK: {
      img: "/sprites/bSTK.png",
      armor: { front: 4, side: 3, back: 2 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 4,
      moves: 2,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: true,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    bLH: {
      img: "/sprites/bLH.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 4, max: 7, type: "arta" },
      damage: 3,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bTT: {
      img: "/sprites/bTT.png",
      armor: { front: 2, side: 1, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 21,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: true,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bTH: {
      img: "/sprites/bTH.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bAG: {
      img: "/sprites/bAG.png",
      armor: { front: 3, side: 0, back: 0 },
      shot: { sides: 1, min: 2, max: SIZE, type: "tank" },
      damage: 3,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bLM: {
      img: "/sprites/bLM.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 1, min: 2, max: 3, type: "arta" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bHH: {
      img: "/sprites/bHH.png",
      armor: { front: 1, side: 1, back: 0 },
      shot: { sides: 1, min: 5, max: 9, type: "arta" },
      damage: 4,
      moves: 3,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bRL: {
      img: "/sprites/bRL.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 3, max: 6, type: "arta" },
      damage: 5,
      moves: 3,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: true,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bAM: {
      img: "/sprites/bAM.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bMS: {
      img: "/sprites/bMS.png",
      armor: { front: 2, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: true,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bB: {
      img: "/sprites/bB.png",
      armor: { front: 1, side: 1, back: 1 },
      shot: { sides: 0, min: 0, max: -1, type: "tank" },
      damage: 0,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: false,
    },
    bR: {
      img: "/sprites/bR.png",
      armor: { front: 1, side: 1, back: 0 },
      shot: { sides: 1, min: 1, max: 1, type: "repair" },
      damage: 0,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    //
    bTK: {
      img: "/sprites/bTK.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 1, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 4,
      isPush: true,
      isShotThrough: true,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: true,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bIT: {
      img: "/sprites/bIT.png",
      armor: { front: 2, side: 2, back: 2 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bHD: {
      img: "/sprites/bHD.png",
      armor: { front: 3, side: 3, back: 1 },
      shot: { sides: 1, min: 2, max: SIZE, type: "tank" },
      damage: 5,
      moves: 3,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bAH: {
      img: "/sprites/bAH.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 3, max: 6, type: "arta" },
      damage: 3,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bSL: {
      img: "/sprites/bSL.png",
      armor: { front: 2, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "smoke" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bFT: {
      img: "/sprites/bFT.png",
      armor: { front: 3, side: 2, back: 1 },
      shot: { sides: 3, min: 2, max: 2, type: "fire" },
      damage: 9,
      moves: 3,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bML: {
      img: "/sprites/bML.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 1, max: 1, type: "mine" },
      damage: 0,
      moves: 6,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "wheel",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bAS: {
      img: "/sprites/bAS.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 8, min: 1, max: 1, type: "squad" },
      damage: 3,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bAU: {
      img: "/sprites/bAU.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 8, min: 1, max: 1, type: "squad" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bRB: {
      img: "/sprites/bRB.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 8, min: 1, max: 1, type: "boom" },
      damage: 5,
      moves: 5,
      isPush: true,
      isShotThrough: true,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: true,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bFB: {
      img: "/sprites/bFB.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: false,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    bGB: {
      img: "/sprites/bGB.png",
      armor: { front: 2, side: 1, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 4,
      isPush: false,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    bP: {
      img: "/sprites/bP.png",
      armor: { front: 5, side: 5, back: 5 },
      shot: { sides: 3, min: 1, max: SIZE, type: "tank" },
      damage: 4,
      moves: 0,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    bT: {
      img: "/sprites/bT.png",
      armor: { front: 4, side: 4, back: 4 },
      shot: { sides: 10, min: 1, max: 3, type: "area" },
      damage: 1,
      moves: 0,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: true,
      isShotGround: false,
    },
    bLL: {
      img: "/sprites/bLL.png",
      armor: { front: 0, side: 1, back: 0 },
      shot: { sides: 0, min: 0, max: -1, type: "tank" },
      damage: 0,
      moves: 4,
      isPush: false,
      isShotThrough: true,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: true,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: false,
    },
    bHL: {
      img: "/sprites/bHL.png",
      armor: { front: 0, side: 2, back: 0 },
      shot: { sides: 0, min: 0, max: -1, type: "tank" },
      damage: 0,
      moves: 3,
      isPush: false,
      isShotThrough: true,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: true,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: false,
    },
    //special
    bAO: {
      img: "/sprites/bAO.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 2, max: 5, type: "tank" },
      damage: 1,
      moves: 7,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "wheel",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bAOK: {
      img: "/sprites/bAOK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 1, min: 2, max: 5, type: "tank" },
      damage: 1,
      moves: 7,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "wheel",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bAC: {
      img: "/sprites/bAC.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 6,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "wheel",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bACK: {
      img: "/sprites/bACK.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 6,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "wheel",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bCT: {
      img: "/sprites/bCT.png",
      armor: { front: 1, side: 2, back: 0 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bLD: {
      img: "/sprites/bLD.png",
      armor: { front: 1, side: 0, back: 0 },
      shot: { sides: 1, min: 2, max: SIZE, type: "tank" },
      damage: 3,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bUT: {
      img: "/sprites/bUT.png",
      armor: { front: 5, side: 4, back: 3 },
      shot: { sides: 6, min: 2, max: SIZE, type: "tank" },
      damage: 53,
      moves: 1,
      isPush: false,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: true,
      isClearMine: false,
      isDoubleShot: true,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: false,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    bAB: {
      img: "/sprites/bAB.png",
      armor: { front: 2, side: 2, back: 2 },
      shot: { sides: 3, min: 2, max: SIZE, type: "tank" },
      damage: 2,
      moves: 3,
      isPush: false,
      isShotThrough: false,
      isMoveWater: true,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: false,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: false,
      typeMove: "track",
      isLandLightBoat: false,
      isLandHeavyBoat: false,
      isShotAir: false,
      isShotGround: true,
    },
    //air
    bAA: {
      img: "/sprites/bAA.png",
      armor: { front: 1, side: 1, back: 0 },
      shot: { sides: 8, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: true,
      isShotGround: true,
    },
    bAAK: {
      img: "/sprites/bAAK.png",
      armor: { front: 1, side: 1, back: 0 },
      shot: { sides: 8, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 4,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: false,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
    bFA: {
      img: "/sprites/bFA.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 8, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: false,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: true,
      isShotGround: true,
    },
    bFAK: {
      img: "/sprites/bFAK.png",
      armor: { front: 0, side: 0, back: 0 },
      shot: { sides: 8, min: 2, max: SIZE, type: "tank" },
      damage: 1,
      moves: 5,
      isPush: true,
      isShotThrough: false,
      isMoveWater: false,
      isCutTree: false,
      isClearMine: false,
      isDoubleShot: false,
      isCrossBridge: true,
      isFlag: true,
      isCanPush: false,
      isLowSilhouette: false,
      isCanBurn: true,
      isMoveIce: true,
      isMoveGround: true,
      typeMove: "track",
      isLandLightBoat: true,
      isLandHeavyBoat: true,
      isShotAir: false,
      isShotGround: true,
    },
  };

  return typeTanks;
}
function initBoard(map: string, gameSession: GameSession) {
  gameSession.map = map;
  gameSession.history = new Set();

  let pathMap: string;
  if (isSea()) {
    pathMap = path.join(__dirname, "maps", `${map}.txt`);
  } else {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    pathMap = path.join(__dirname, "..", "..", "maps", `${map}.txt`);
  }
  console.log(`initBoard, pathMap: ${pathMap}`);

  const board = JSON.parse(fs.readFileSync(pathMap, "utf-8"));
  let boardLength = board.length;
  gameSession.board = Array.from({ length: boardLength }, () =>
    Array.from(
      { length: boardLength },
      () => ({ object: [null, null, null], effect: null }) as Cell,
    ),
  );

  for (let i = 0; i < boardLength; i++) {
    for (let j = 0; j < boardLength; j++) {
      const cell: string = board[i][j].trim();

      if (cell) {
        const object = structuredClone(OBJECTS[cell]);
        if (!object)
          throw new Error(`Объект не найден или некорректен: obj: ${cell} row: ${i}, col: ${j}`);
        gameSession.board[i][j] = object;

        if (object?.object?.[0]) {
          let type = object?.object[0]?.type.slice(1);
          if (type === "FB" || type === "GB" || type === "AB") {
            const effect = structuredClone(OBJECTS["wate"]);
            gameSession.board[i][j].effect = effect.effect;
          }

          //map
          if (map === "winding_road_12x12" || map === "winding_road_2_12x12") {
            if (
              (i === 0 && j === 11) ||
              (i === 0 && j === 9) ||
              (i === 1 && j === 7) ||
              (i === 11 && j === 0) ||
              (i === 11 && j === 2) ||
              (i === 10 && j === 4)
            ) {
              const effect = structuredClone(OBJECTS["road"]);
              gameSession.board[i][j].effect = effect.effect;
              (gameSession.board[i][j].object[0] as ITank).isRoad = true;
            }
          } else if (map === "winding_road_16x16" || map === "winding_road_2_16x16") {
            if (
              (i === 0 && j === 10) ||
              (i === 2 && j === 11) ||
              (i === 15 && j === 5) ||
              (i === 13 && j === 4)
            ) {
              const effect = structuredClone(OBJECTS["road"]);
              gameSession.board[i][j].effect = effect.effect;
              (gameSession.board[i][j].object[0] as ITank).isRoad = true;
            }
          } else if (map === "winding_road_20x20" || map === "winding_road_2_20x20") {
            if (
              (i === 0 && j === 13) ||
              (i === 2 && j === 14) ||
              (i === 19 && j === 6) ||
              (i === 17 && j === 5)
            ) {
              const effect = structuredClone(OBJECTS["road"]);
              gameSession.board[i][j].effect = effect.effect;
              (gameSession.board[i][j].object[0] as ITank).isRoad = true;
            }
          } else if (map === "winding_road_24x24" || map === "winding_road_2_24x24") {
            if (
              (i === 0 && j === 17) ||
              (i === 2 && j === 18) ||
              (i === 23 && j === 6) ||
              (i === 21 && j === 5)
            ) {
              const effect = structuredClone(OBJECTS["road"]);
              gameSession.board[i][j].effect = effect.effect;
              (gameSession.board[i][j].object[0] as ITank).isRoad = true;
            }
          } else if (map === "countryside_lake_16x16") {
            if ((i === 0 && j === 11) || (i === 2 && j === 12) || (i === 15 && j === 13)) {
              const effect = structuredClone(OBJECTS["road"]);
              gameSession.board[i][j].effect = effect.effect;
              (gameSession.board[i][j].object[0] as ITank).isRoad = true;
            }
          } else if (map === "countryside_lake_20x20") {
            if ((i === 0 && j === 13) || (i === 19 && j === 14)) {
              const effect = structuredClone(OBJECTS["road"]);
              gameSession.board[i][j].effect = effect.effect;
              (gameSession.board[i][j].object[0] as ITank).isRoad = true;
            }
          } else if (map === "countryside_lake_24x24") {
            if ((i === 0 && j === 14) || (i === 23 && j === 18)) {
              const effect = structuredClone(OBJECTS["road"]);
              gameSession.board[i][j].effect = effect.effect;
              (gameSession.board[i][j].object[0] as ITank).isRoad = true;
            }
          }
        } else if (object?.object?.[1]) {
          let type = object?.object[1]?.type.slice(1);
          if (
            type === "LL" ||
            type === "HL" ||
            type === "LLr" ||
            type === "HLr" ||
            type === "LLl" ||
            type === "HLl"
          ) {
            const effect = structuredClone(OBJECTS["wate"]);
            gameSession.board[i][j].effect = effect.effect;
          }
        }
      }
    }
  }

  gameSession.prevBoard = structuredClone(gameSession.board);
  _typeTanks = initTypeTanksMap(board.length);
  gameSession.size = board.length;
  gameSession.isWhiteTurn = true;
  gameSession.letters = Array.from(
    { length: gameSession.size },
    (_, i) => String.fromCharCode(97 + i), // 97 = 'a'
  );
}

export const gameController = (io: Server, socket: Socket): void => {
  socket.on(Events.ROOM, (callback: (res: { success: boolean }) => void) => {
    console.log("Server Events.ROOM");
    const user = userService.getBySocket(socket.id);

    if (user !== undefined) {
      callback({ success: true });
      return;
    }
    callback({ success: false });
  });

  socket.on(
    Events.INVITE,
    (
      name: string,
      map: string,
      isWhite: boolean,
      callback: (res: { success: boolean }) => void,
    ) => {
      console.log("Server Events.INVITE");
      const user = userService.getByName(name);
      const curUser = userService.getBySocket(socket.id);

      if (user && curUser && map) {
        console.log(map);
        const gameSession: IGameSession = {
          board: [],
          prevBoard: [],
          selected: null,
          prevSelected: null,
          size: -1,
          move: -1,
          letters: [],
          history: new Set(),
          highlighted: new Set(),
          isWhiteTurn: true,
          map: "",
          whitePlayer: isWhite ? curUser.username : user.username,
          blackPlayer: isWhite ? user.username : curUser.username,
          wasShot: false,
          wasLanding: false,
        };

        initBoard(map, gameSession);
        const idGameSession = `${curUser.username},${user.username}`;

        let player1;
        let player2;
        if (curUser) {
          player1 = playersGame.get(curUser!.username);
        }
        if (user) {
          player2 = playersGame.get(user!.username);
        }
        if (player1) {
          playersGame.delete(curUser.username);
        }
        if (player2) {
          playersGame.delete(user.username);
        }
        if (player1 || player2) {
          const game = player1 || player2 || "";
          gamesSession.delete(game);
        }

        gamesSession.set(idGameSession, gameSession);
        playersGame.set(curUser.username, idGameSession);
        playersGame.set(user.username, idGameSession);

        console.log(`playersGame ${playersGame.size}`);
        console.log(`gamesSession ${gamesSession.size}`);

        let player;
        if (gameSession!.whitePlayer === user.username) {
          player = 1;
        }
        if (gameSession!.blackPlayer === user.username) {
          player = 2;
        }

        // Пуш приглашённому игроку
        const payload = {
          enemyPlayer: curUser.username,
          board: gameSession.board,
          typeTanks: _typeTanks,
          size: gameSession.size,
          map: map,
          player: player,
          turn:
            (gameSession.isWhiteTurn && player === 1) || (!gameSession.isWhiteTurn && player !== 1),
          history: gameSession?.history ? [...gameSession.history] : null,
          isWhite: !isWhite,
        };
        io.to(user.socketId).emit(Events.INVITED, payload);

        callback({ success: true });
        return;
      }

      callback({ success: false });
    },
  );

  socket.on(Events.CONTINUE_GAME, (callback: (res: { success: boolean }) => void) => {
    console.log("Server Events.CONTINUE_GAME");

    const curUser = userService.getBySocket(socket.id);
    const game = playersGame.get(curUser!.username);
    const enemyName = game?.split(",").filter((p) => p != curUser?.username)[0];
    const user = userService.getByName(enemyName!);

    if (user && curUser) {
      const gameSession = gamesSession.get(game!);

      console.log(`playersGame ${playersGame.size}`);
      console.log(`gamesSession ${gamesSession.size}`);

      let player;
      if (gameSession!.whitePlayer === user.username) {
        player = 1;
      }
      if (gameSession!.blackPlayer === user.username) {
        player = 2;
      }

      // Пуш приглашённому игроку
      const payload = {
        text: `Вас приглашает продолжить игру: ${curUser.username}. Принять?`,
        enemyPlayer: curUser.username,
        board: gameSession!.board,
        typeTanks: _typeTanks,
        size: gameSession!.size,
        map: gameSession!.map,
        player: player,
        turn:
          (gameSession!.isWhiteTurn && player === 1) || (!gameSession!.isWhiteTurn && player !== 1),
        history: gameSession?.history ? [...gameSession.history] : null,
        isWhite: player === 1,
      };
      io.to(user.socketId).emit(Events.INVITED, payload);

      callback({ success: true });
      return;
    }

    callback({ success: false });
  });

  socket.on(Events.GAME_START, (enemyPlayer: string, map: string, isWhite: boolean) => {
    console.log("Server Events.GAME_START");

    const user = userService.getByName(enemyPlayer);
    const curUser = userService.getBySocket(socket.id);

    if (user && curUser) {
      const idSession = playersGame.get(user.username);
      const gameSession = gamesSession.get(idSession!);

      let player;
      if (gameSession!.whitePlayer === user.username) {
        player = 1;
      }
      if (gameSession!.blackPlayer === user.username) {
        player = 2;
      }

      const payload = {
        enemyPlayer: curUser.username,
        board: gameSession!.board,
        typeTanks: _typeTanks,
        size: gameSession!.size,
        map: map,
        player: player,
        turn:
          (gameSession!.isWhiteTurn && player === 1) || (!gameSession!.isWhiteTurn && player !== 1),
        history: gameSession?.history ? [...gameSession.history] : null,
        isWhite: isWhite,
      };
      io.to(user.socketId).emit(Events.GAME_STARTED, payload);
    }
  });

  socket.on(
    Events.NEXT_TURN,
    (
      enemyPlayer: string,
      callback: (res: {
        success: boolean;
        history: string[];
        board: Board;
        end: boolean;
        win: boolean;
      }) => void,
    ) => {
      console.log("Server Events.NEXT_TURN");

      const user = userService.getByName(enemyPlayer);

      if (!user) {
        callback({ success: false, history: [], board: [], end: false, win: false });
        return;
      }

      const idSession = playersGame.get(user.username);
      const gameSession = gamesSession.get(idSession!);

      if (!gameSession?.board || gameSession?.board.length !== gameSession.size) {
        return;
      }

      let win = false;
      let end = false;
      let res = -1;

      const curUser = userService.getBySocket(socket.id);
      let player;
      if (gameSession!.whitePlayer === curUser!.username) {
        player = 1;
      }
      if (gameSession!.blackPlayer === curUser!.username) {
        player = 2;
      }

      const turn =
        (player === 1 && gameSession!.isWhiteTurn) || (player !== 1 && !gameSession!.isWhiteTurn);

      if (turn) {
        if (
          checkEndMove(gameSession!) ||
          !(
            gameSession.board[gameSession.selected!.row][gameSession.selected!.col].object[
              gameSession.selected!.index
            ] as ITank
          ).isAlive
        ) {
          if (
            !(
              gameSession!.board[gameSession!.selected!.row][gameSession!.selected!.col]
                .object?.[0] as ITank
            )?.isAlive
          ) {
            res = checkWin(gameSession!.board, gameSession!.selected);
            if (res > 0) {
              console.log("Kill Kinght");
              end = true;
              if (res === player) {
                win = false;
              } else {
                win = true;
              }
            }
          }
          addHistory(gameSession!);
          gameSession!.isWhiteTurn = !gameSession!.isWhiteTurn;
          gameSession!.prevBoard = structuredClone(gameSession!.board);
          gameSession!.selected = null;
          gameSession!.highlighted = new Set();
          gameSession!.wasShot = false;
          gameSession!.wasLanding = false;

          if (gameSession!.whitePlayer === enemyPlayer) {
            player = 1;
          }
          if (gameSession!.blackPlayer === enemyPlayer) {
            player = 2;
          }

          callback({
            success: true,
            history: [...gameSession!.history],
            board: gameSession!.board,
            end: end,
            win: win,
          });

          if (res <= 2) {
            win = !win;
          }

          const payload = {
            board: gameSession!.board,
            history: [...gameSession!.history],
            turn:
              (player === 1 && gameSession!.isWhiteTurn) ||
              (player !== 1 && !gameSession!.isWhiteTurn),
            end: end,
            win: win,
          };
          io.to(user!.socketId).emit(Events.NEXT_TURNED, payload);

          if (end) {
            clearSession(enemyPlayer);
          }
        } else {
          callback({ success: false, history: [], board: [], end: false, win: false });
        }
      }
    },
  );

  socket.on(Events.EXIT, (enemyPlayer: string, text: string) => {
    console.log("Server Events.EXIT");
    const user = userService.getByName(enemyPlayer);
    clearSession(enemyPlayer);

    if (user) {
      io.to(user!.socketId).emit(Events.EXITED, { text: text });
    }
  });

  socket.on(
    Events.SHOT,
    (
      enemyPlayer: string,
      shoted: Coord,
      callback: (res: {
        success: boolean;
        board: Board;
        end: boolean;
        win: boolean;
        history: string[];
        turn: boolean;
        highlighted: string[];
        move: number;
      }) => void,
    ) => {
      console.log("Server Events.SHOT");

      const user = userService.getByName(enemyPlayer);

      const idSession = playersGame.get(enemyPlayer);
      const gameSession = gamesSession.get(idSession!);

      if (!gameSession?.board || gameSession?.board.length !== gameSession.size) {
        return;
      }

      const curUser = userService.getBySocket(socket.id);
      let player = -1;
      if (gameSession!.whitePlayer === curUser!.username) {
        player = 1;
      }
      if (gameSession!.blackPlayer === curUser!.username) {
        player = 2;
      }

      const turn =
        (player === 1 && gameSession!.isWhiteTurn) || (player !== 1 && !gameSession!.isWhiteTurn);

      if (turn) {
        const isEndMove = checkEndMove(gameSession!);

        let tank = gameSession!.board[gameSession!.selected!.row][gameSession!.selected!.col]!
          .object![gameSession!.selected!.index] as ITank;

        if (
          !user ||
          (!isEndMove &&
            (_typeTanks[tank.type] as ITankType).shot.type !== "repair" &&
            tank.type !== "wP" &&
            tank.type !== "bP" &&
            tank.type !== "wT" &&
            tank.type !== "bT" &&
            !tank.isFlying)
        ) {
          console.log("no end move");
          callback({
            success: false,
            board: gameSession!.board,
            end: false,
            win: false,
            history: [],
            turn: false,
            highlighted: [],
            move: -1,
          });
          return;
        }

        let win = false;
        let end = false;
        let res = -1;

        let boom = null;
        let wasFlying = false;

        let isCanShotGroundWithAir = true;
        let isShoot = checkShoot(
          gameSession!,
          gameSession!.board,
          _typeTanks,
          gameSession!.selected,
          shoted,
        );
        if (isShoot) {
          console.log("shoted tank");

          if (tank.isFlying) {
            console.log("flying to ground tank");

            wasFlying = true;
            tank.isFlying = false;

            gameSession!.wasLanding = true;

            if (
              gameSession!.board[gameSession!.selected!.row][gameSession!.selected!.col]?.object[0]
                ?.type === "mine" ||
              (gameSession!.board[gameSession!.selected!.row][gameSession!.selected!.col]?.effect
                ?.type === "hedg" &&
                (
                  gameSession!.board[gameSession!.selected!.row][gameSession!.selected!.col]
                    ?.effect as IFire
                ).isFire)
            ) {
              tank.isAlive = false;
            }

            if (
              gameSession!.board[gameSession!.selected!.row][gameSession!.selected!.col]?.effect
                ?.type === "mud" &&
              !tank.isFlying
            ) {
              gameSession!.move = 1;
            } else if (
              gameSession!.board[gameSession!.selected!.row][gameSession!.selected!.col]?.effect
                ?.type === "road" &&
              !tank.isFlying
            ) {
              tank.isRoad = true;
              gameSession!.move = (_typeTanks[tank.type] as ITankType).moves + 1;
            }

            gameSession!.board[gameSession!.selected!.row][gameSession!.selected!.col].object[0] =
              tank;
            gameSession!.board[gameSession!.selected!.row][gameSession!.selected!.col].object[2] =
              null;
          } else if ((_typeTanks[tank.type] as ITankType).shot.type === "repair") {
            (gameSession!.board[shoted!.row][shoted!.col]?.object![0] as ITank).isAlive = true;
            (gameSession!.board[shoted!.row][shoted!.col]?.object![0] as ITank).player =
              tank.player;

            let newType = "";
            const type = gameSession!.board[shoted!.row][shoted!.col]!.object![0]!.type;
            newType = type.slice(1);
            if (tank.player === 1) {
              newType = "w" + newType;
            } else {
              newType = "b" + newType;
            }
            gameSession!.board[shoted!.row][shoted!.col]!.object![0]!.type = newType;
            console.log(`repaired tank: ${newType}`);
          } else if (tank && (_typeTanks[tank.type] as ITankType).shot.type === "mine") {
            const cellMine = structuredClone(OBJECTS["mine"]);
            gameSession!.board[shoted!.row][shoted!.col]!.object = cellMine.object;
          } else if (
            (tank &&
              (_typeTanks[tank.type] as ITankType).shot.type === "fire" &&
              gameSession!.board[shoted!.row][shoted!.col].effect?.type === "hedg") ||
            ((_typeTanks[tank.type] as ITankType).shot.type === "fire" &&
              gameSession!.board[shoted!.row][shoted!.col].effect?.type === "ice")
          ) {
            if (gameSession!.board[shoted!.row][shoted!.col].effect?.type === "hedg") {
              console.log("Burn hedges");
              const result = burnHedge(gameSession!.board, shoted, gameSession!.size, player);
              console.log(result);
              win = result.win;
              end = result.end;
              res = result.res;
            } else if (gameSession!.board[shoted!.row][shoted!.col].effect?.type === "ice") {
              res = checkWin(gameSession!.board, shoted);
              if (res > 0) {
                console.log("Kill Kinght");
                end = true;
                if (res === player) {
                  win = false;
                } else {
                  win = true;
                }
              }

              meltedIce(gameSession!.board, shoted);
            }
          } else {
            console.log("standart shot");
            if ((_typeTanks[tank.type] as ITankType).shot.type === "boom") {
              const result = boomBoom(
                gameSession!.board,
                gameSession!.selected,
                gameSession!.size,
                player,
              );
              win = result.win;
              end = result.end;
              res = result.res;
            } else {
              let launchSmoke = false;
              if ((_typeTanks[tank.type] as ITankType).shot.type === "smoke") {
                const row = Math.abs(gameSession!.selected!.row - shoted!.row);
                const col = Math.abs(gameSession!.selected!.col - shoted!.col);
                if (
                  row <= 3 &&
                  col <= 3 &&
                  !gameSession!.board[shoted!.row][shoted!.col]?.object?.[0] &&
                  gameSession!.board[shoted!.row][shoted!.col]?.effect?.type !== "wate" &&
                  gameSession!.board[shoted!.row][shoted!.col]?.effect?.type !== "hedg"
                ) {
                  launchSmoke = true;
                  const cellSmoke = structuredClone(OBJECTS["smok"]);
                  gameSession!.board[shoted!.row][shoted!.col].object = cellSmoke.object;
                }
              }

              if (
                (_typeTanks[tank.type] as ITankType).isShotAir &&
                (_typeTanks[tank.type] as ITankType).isShotGround &&
                !gameSession!.board[shoted!.row][shoted!.col].object?.[2]
              ) {
                //check shot ground weapon
                let row = shoted!.row - gameSession!.selected!.row;
                let col = shoted!.col - gameSession!.selected!.col;

                if (row !== 0) {
                  if (row > 0) {
                    row = 1;
                  } else if (row < 0) {
                    row = -1;
                  }
                }

                if (col !== 0) {
                  if (col > 0) {
                    col = 1;
                  } else if (col < 0) {
                    col = -1;
                  }
                }

                isCanShotGroundWithAir = checkShotLine(
                  gameSession.board,
                  gameSession!.selected!.row,
                  gameSession!.selected!.col,
                  [row, col],
                  shoted!.row,
                  shoted!.col,
                  _typeTanks[tank.type] as ITankType,
                );
              }

              if (!launchSmoke && isCanShotGroundWithAir) {
                res = checkWin(gameSession!.board, shoted);
                if (res > 0) {
                  console.log("Kill Kinght");
                  end = true;
                  if (res === player) {
                    win = false;
                  } else {
                    win = true;
                  }
                }
                if (gameSession!.board[shoted!.row][shoted!.col]?.object?.[1]) {
                  (gameSession!.board[shoted!.row][shoted!.col]?.object?.[1] as ITank).isAlive =
                    false;
                }
                if (gameSession!.board[shoted!.row][shoted!.col]?.object?.[0]) {
                  (gameSession!.board[shoted!.row][shoted!.col]?.object![0] as ITank).isAlive =
                    false;
                }
                if (gameSession!.board[shoted!.row][shoted!.col]?.object?.[2]) {
                  const shotedTank = gameSession!.board[shoted!.row][shoted!.col]
                    ?.object![2] as ITank;

                  shotedTank.isAlive = false;
                  shotedTank.isFlying = false;

                  gameSession!.board[shoted!.row][shoted!.col]!.object![0] = shotedTank;
                  gameSession!.board[shoted!.row][shoted!.col]!.object![2] = null;
                }

                if (
                  gameSession!.board[shoted!.row][shoted!.col]?.object![0]?.type === "wRB" ||
                  gameSession!.board[shoted!.row][shoted!.col]?.object![0]?.type === "bRB"
                ) {
                  console.log("shoted boom tank");
                  const result = boomBoom(gameSession!.board, shoted, gameSession!.size, player);
                  win = result.win;
                  end = result.end;
                  res = result.res;
                } else {
                  if (gameSession!.board[shoted!.row][shoted!.col]?.effect?.type === "wate") {
                    if (
                      gameSession!.board[shoted!.row][shoted!.col]?.object?.[0] ||
                      gameSession!.board[shoted!.row][shoted!.col]?.object?.[1] ||
                      gameSession!.board[shoted!.row][shoted!.col]?.object?.[2]
                    ) {
                      console.log("sank a dead tank");
                      gameSession!.board[shoted!.row][shoted!.col]!.object = [null, null, null];
                    }
                  }
                }
              }
            }
          }
        }

        if (!isEndMove && !isShoot) {
          console.log("no repair or shot Pillbox, Turret");
          callback({
            success: false,
            board: gameSession!.board,
            end: false,
            win: false,
            history: [],
            turn: false,
            highlighted: [],
            move: -1,
          });
          return;
        }

        if (isShoot && isCanShotGroundWithAir) {
          if (boom) {
            addHistory(gameSession!, gameSession!.selected);
          } else {
            addHistory(gameSession!, shoted);
          }
        } else {
          console.log("no shoted");
          callback({
            success: false,
            board: gameSession!.board,
            end: false,
            win: false,
            history: [],
            turn: false,
            highlighted: [],
            move: -1,
          });
          return;
        }

        if (wasFlying) {
          gameSession!.selected!.index = 0;
          if (tank.isAlive) {
            gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected!);
          } else {
            gameSession!.move = 0;
            gameSession!.highlighted = new Set();
          }
        } else {
          if (
            gameSession!.board[gameSession!.selected!.row][gameSession!.selected!.col]
              ?.object?.[0] &&
            (
              _typeTanks[
                gameSession!.board[gameSession!.selected!.row][gameSession!.selected!.col]!
                  .object![0]!.type
              ] as ITankType
            ).isDoubleShot &&
            !gameSession!.wasShot
          ) {
            gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected!);
            gameSession!.wasShot = true;
          } else {
            gameSession!.isWhiteTurn = !gameSession!.isWhiteTurn;
            gameSession!.prevBoard = structuredClone(gameSession!.board);
            gameSession!.selected = null;
            gameSession!.highlighted = new Set();
            gameSession!.wasShot = false;
          }
          gameSession!.wasLanding = false;
          gameSession!.move = 0;
        }

        callback({
          success: true,
          board: gameSession!.board,
          highlighted: [...gameSession!.highlighted],
          end,
          win,
          history: [...gameSession!.history],
          move: gameSession!.move,
          turn:
            (player === 1 && gameSession!.isWhiteTurn) ||
            (player !== 1 && !gameSession!.isWhiteTurn),
        });

        if (res <= 2) {
          win = !win;
        }

        const payload = {
          board: gameSession!.board,
          end,
          win,
          history: [...gameSession!.history],
          turn: !(
            (player === 1 && gameSession!.isWhiteTurn) ||
            (player !== 1 && !gameSession!.isWhiteTurn)
          ),
        };
        io.to(user!.socketId).emit(Events.SHOTED, payload);

        if (end) {
          clearSession(enemyPlayer);
        }
      }
    },
  );

  socket.on(
    Events.LEFT_CLICK,
    (
      select: Coord,
      player: number,
      enemyPlayer: string,
      callback: (res: {
        success: boolean;
        board: Board;
        highlighted: string[];
        selected: Selected;
        move: number;
        history: string[];
        paramSelected: Selected;
      }) => void,
    ) => {
      console.log("Server Events.LEFT_CLICK");

      const idSession = playersGame.get(enemyPlayer);
      const gameSession = gamesSession.get(idSession!);

      if (!gameSession?.board || gameSession?.board.length !== gameSession.size) {
        return;
      }

      let index = 2;
      let tank = gameSession!.board[select!.row][select!.col]?.object?.[2] as ITank;
      if (!tank) {
        tank = gameSession!.board[select!.row][select!.col]?.object?.[1] as ITank;
        index = 1;
      }
      if (!tank) {
        tank = gameSession!.board[select!.row][select!.col]?.object?.[0] as ITank;
        index = 0;
      }
      if (!tank && (gameSession!.board[select!.row][select!.col]?.effect as ITank)) {
        tank = gameSession!.board[select!.row][select!.col]!.effect as ITank;
        index = 0;
      }
      if (tank) {
        console.log(tank.type);
      }

      let paramSelected = tank
        ? { row: select!.row, col: select!.col, rotate: tank.rotate, index: index }
        : null;

      let board: Board = [];
      const turn =
        (player === 1 && gameSession!.isWhiteTurn) || (player !== 1 && !gameSession!.isWhiteTurn);

      if (turn) {
        if (!(tank && tank.player === player && tank.isAlive)) {
          console.log("click empty");
          gameSession!.board = structuredClone(gameSession!.prevBoard);
          board = gameSession!.board;

          gameSession!.selected = null;
          gameSession!.prevSelected = null;
          gameSession!.highlighted = new Set<string>();
          if (gameSession!.wasShot || gameSession!.wasLanding) {
            let arr = Array.from(gameSession!.history);
            arr.pop();
            gameSession!.history = new Set(arr);
          }
          gameSession!.wasShot = false;
          gameSession!.wasLanding = false;
        } else {
          console.log("click tank");
          if (gameSession!.selected) {
            console.log("click another tank");
            gameSession!.board = structuredClone(gameSession!.prevBoard);
            board = gameSession!.board;
          }
          if (
            gameSession!.board[select!.row][select!.col]?.object?.[index] ||
            (index === 0 && gameSession!.board[select!.row][select!.col]!.effect)
          ) {
            gameSession!.selected = {
              row: select!.row,
              col: select!.col,
              rotate: tank.rotate,
              index: index,
            };
            gameSession!.prevSelected = structuredClone(gameSession!.selected);

            if (
              gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.effect
                ?.type === "mud" &&
              !tank.isFlying
            ) {
              gameSession!.move = 1;
            } else if (
              gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.effect
                ?.type === "road" &&
              !tank.isFlying
            ) {
              tank.isRoad = true;
              gameSession!.move = (_typeTanks[tank.type] as ITankType).moves + 1;
            } else {
              gameSession!.move = (_typeTanks[tank.type] as ITankType).moves;
            }
            gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
          } else {
            console.log("click the same tank, that moved");

            gameSession!.selected = null;
            gameSession!.prevSelected = null;
            paramSelected = null;
            gameSession!.highlighted = new Set<string>();
            if (gameSession!.wasShot || gameSession!.wasLanding) {
              let arr = Array.from(gameSession!.history);
              arr.pop();
              gameSession!.history = new Set(arr);
            }
            gameSession!.wasShot = false;
            gameSession!.wasLanding = false;
          }
        }
      }

      if (turn) {
        const user = userService.getByName(enemyPlayer);

        const payload = { board: gameSession!.board, history: [...gameSession!.history] };
        if (user) {
          io.to(user!.socketId).emit(Events.ENEMY_MOVED, payload);
        }

        callback({
          success: true,
          board: board,
          highlighted: [...setHighlighted(gameSession!, paramSelected!)],
          selected: gameSession!.selected,
          move: gameSession!.move,
          history: [...gameSession!.history],
          paramSelected: paramSelected,
        });
      } else {
        callback({
          success: true,
          board: board,
          highlighted: [...setHighlighted(gameSession!, paramSelected!)],
          selected: null,
          move: -1,
          history: [...gameSession!.history],
          paramSelected: paramSelected,
        });
      }
    },
  );

  socket.on(
    Events.MOVE_FORWARD,
    (
      enemyPlayer: string,
      callback: (res: {
        success: boolean;
        board: Board;
        end: boolean;
        win: boolean;
        selected: Selected;
        highlighted: string[];
        move: number;
      }) => void,
    ) => {
      console.log("Server Events.MOVE_FORWARD");

      const idSession = playersGame.get(enemyPlayer);
      const gameSession = gamesSession.get(idSession!);

      if (!gameSession?.board || gameSession?.board.length !== gameSession.size) {
        return;
      }

      if (!gameSession!.selected || gameSession!.move <= 0) {
        callback({
          success: false,
          board: [],
          end: false,
          win: false,
          selected: null,
          highlighted: [],
          move: -1,
        });
        return;
      }

      const { row, col, index } = gameSession!.selected;
      let tank = gameSession!.board[row][col]?.object![index] as ITank;
      if (!tank && (gameSession!.board[row][col]?.effect as ITank)) {
        tank = gameSession!.board[row][col]!.effect as ITank;
      }
      const isOnBoat =
        !tank?.isFlying && (gameSession!.board[row][col]?.object?.[1] as ITank) && index !== 1
          ? true
          : false;

      if (!tank) {
        callback({
          success: false,
          board: [],
          end: false,
          win: false,
          selected: null,
          highlighted: [],
          move: -1,
        });
        return;
      }

      const vectorRow = DIRS_ROTATE[tank.rotate as keyof typeof DIRS_ROTATE][0];
      const vectorCol = DIRS_ROTATE[tank.rotate as keyof typeof DIRS_ROTATE][1];

      let newRow = row + vectorRow;
      let newCol = col + vectorCol;

      if (newCol < 0 || newCol >= gameSession!.size) {
        callback({
          success: false,
          board: [],
          end: false,
          win: false,
          selected: null,
          highlighted: [],
          move: -1,
        });
        return;
      }

      let win = false;
      let end = false;
      let res = -1;

      const curUser = userService.getBySocket(socket.id);
      let player = -1;
      if (gameSession!.whitePlayer === curUser!.username) {
        player = 1;
      }
      if (gameSession!.blackPlayer === curUser!.username) {
        player = 2;
      }

      if (checkMoveWin(tank, newRow, gameSession!.size)) {
        console.log("Kinght escaped");
        win = true;
        end = true;
        gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object = [
          null,
          null,
          null,
        ];
        gameSession!.selected = null;
        gameSession!.highlighted = new Set<string>();
        gameSession!.wasShot = false;
        gameSession!.wasLanding = false;
      } else {
        if (
          checkPush(
            tank,
            gameSession!.board,
            { row: newRow, col: newCol },
            { row: vectorRow, col: vectorCol },
            gameSession!.size,
          )
        ) {
          console.log("tank push");
          const pushed = gameSession!.board[newRow][newCol]!.object;
          const newPushRow = newRow + vectorRow;
          const newPushCel = newCol + vectorCol;

          gameSession!.board[newRow][newCol]!.object = [null, null, null];
          if (gameSession!.board[newPushRow][newPushCel]?.effect?.type !== "wate") {
            gameSession!.board[newPushRow][newPushCel]!.object = pushed;
          }
        }

        let isWater = false;
        const effect = gameSession!.board[newRow][newCol]?.effect;
        if (effect) {
          isWater = effect.type === "wate";
        }

        let isBridge = false;
        if (
          gameSession!.board[newRow][newCol]?.effect &&
          gameSession!.board[newRow][newCol]?.effect?.type === "bridge"
        ) {
          isBridge = !(_typeTanks[tank.type] as ITankType).isCrossBridge;
          if (!isBridge) {
            console.log("move bridge");
            const bridgeRotate = (gameSession!.board[newRow][newCol]!.effect as ITank).rotate;
            const bridgeRotate2 = (bridgeRotate + 180) % 360;

            isBridge = !(tank.rotate === bridgeRotate || tank.rotate === bridgeRotate2);
          }
        }

        const boat =
          gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.object?.[1];

        let isBoat = false;
        if (gameSession!.board[newRow][newCol]?.object?.[1]) {
          console.log("move land boat");
          isBoat = true;

          if (tank.player === (gameSession!.board[newRow][newCol]?.object![1] as ITank).player) {
            const typeBoat = gameSession!.board[newRow][newCol]?.object?.[1]!.type.slice(1);
            if (
              (typeBoat === "LL" && (_typeTanks[tank.type] as ITankType).isLandLightBoat) ||
              (typeBoat === "HL" && (_typeTanks[tank.type] as ITankType).isLandHeavyBoat)
            ) {
              const boatRotate = (gameSession!.board[newRow][newCol]!.object[1] as ITank).rotate;
              const boatRotate2 = (boatRotate + 180) % 360;
              isBoat = !(tank.rotate === boatRotate || tank.rotate === boatRotate2);
            }
          }
        }

        if (
          newRow < 0 ||
          newRow >= gameSession!.size ||
          (!tank.isFlying &&
            ((gameSession!.board[newRow][newCol]?.object?.[0] &&
              gameSession!.board[newRow][newCol]?.object![0]!.type !== "tree" &&
              !(_typeTanks[gameSession!.board[newRow][newCol]!.object![0]!.type] as IObjectType)
                .isCanMoveThrough) ||
              (gameSession!.board[newRow][newCol]?.object?.[0]?.type === "tree" &&
                !(_typeTanks[tank.type] as ITankType).isCutTree) ||
              isBridge ||
              (!isWater && !(_typeTanks[tank.type] as ITankType).isMoveGround) ||
              isBoat ||
              (isOnBoat &&
                !isWater &&
                gameSession!.move !== (_typeTanks[boat!.type] as ITankType).moves) ||
              (isWater && tank.type === "bridge"))) ||
          (tank.isFlying && gameSession!.board[newRow][newCol]?.object?.[2])
        ) {
          callback({
            success: false,
            board: [],
            end: false,
            win: false,
            selected: null,
            highlighted: [],
            move: -1,
          });
          return;
        }

        if ((_typeTanks[tank.type] as ITankType).typeMove === "wheel") {
          tank.isCanTurn = true;
        }

        if (isOnBoat) {
          const onBoatTank =
            gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object[0];
          gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object[0] =
            null;
          gameSession!.board[newRow][newCol]!.object![0] = onBoatTank;
        }

        gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object[index] =
          null;

        gameSession!.selected = { row: newRow, col: newCol, rotate: tank.rotate, index };
        const object = structuredClone(
          gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object,
        );

        gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object![index] =
          tank;

        let isFireHedg = false;
        let isMoveRoad = false;
        if (!tank.isFlying) {
          if (object![0]?.type === "mine") {
            console.log("asdf");
            if ((_typeTanks[tank.type] as ITankType).isClearMine) {
              console.log("clear mine");
              tank.isAlive = true;
              gameSession!.move -= 1;
              gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
            } else {
              console.log("boom mine");
              tank.isAlive = false;
              gameSession!.move = 0;
              gameSession!.highlighted = new Set();
            }
          } else if (
            gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.effect
              ?.type === "mud" ||
            object![0]?.type === "tree"
          ) {
            console.log("mud or tree");
            if (tank.isRoad) {
              gameSession!.move = 1;
            } else {
              gameSession!.move = 0;
            }
            gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
          } else if (isWater) {
            if (tank.type === "bB" || tank.type === "wB") {
              console.log("build the bridge");
              const object =
                gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object;
              gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object = [
                null,
                null,
                null,
              ];
              object![0]!.type = "bridge";
              gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.effect =
                object![0];

              gameSession!.move = 0;
              gameSession!.highlighted = new Set();
            } else if (!(_typeTanks[tank.type] as ITankType).isMoveWater) {
              if (
                gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]
                  ?.object?.[1]
              ) {
                console.log("landing on boat");
                gameSession!.move = 0;
                gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
              } else {
                if (!isOnBoat) {
                  console.log("tank sank");

                  res = checkWin(gameSession!.board, gameSession!.selected);
                  if (res > 0) {
                    console.log("Kill Kinght");
                    end = true;
                    if (res === player) {
                      win = false;
                    } else {
                      win = true;
                    }
                  }

                  gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object =
                    [null, null, null];
                  gameSession!.move = 0;
                  gameSession!.selected = null;
                  gameSession!.highlighted = new Set();
                } else {
                  console.log("move on boat");
                  gameSession!.board[gameSession!.selected.row][
                    gameSession!.selected.col
                  ]!.object[1] = boat;
                  gameSession!.move -= 1;
                  gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
                }
              }
            } else {
              console.log("standart move water");
              gameSession!.move -= 1;
              gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
            }
          } else if (tank.type === "bridge") {
            console.log("unbuild the bridge");
            gameSession!.board[row][col] = structuredClone(OBJECTS["wate"]);
            let newType = "B";
            if (tank.player === 1) {
              newType = `w${newType}`;
            } else {
              newType = `b${newType}`;
            }
            tank.type = newType;

            gameSession!.move = 0;
            gameSession!.highlighted = new Set();
          } else if (
            gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.effect
              ?.type === "hedg" &&
            (
              gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]
                ?.effect as IFire
            )?.isFire
          ) {
            console.log("move fire");
            isFireHedg = true;

            if (tank.isFire || !(_typeTanks[tank.type] as ITankType).isCanBurn) {
              console.log("dead fire");

              res = checkWin(gameSession!.board, gameSession!.selected);
              if (res > 0) {
                console.log("Kill Kinght");
                end = true;
                if (res === player) {
                  win = false;
                } else {
                  win = true;
                }
              }

              tank.isAlive = false;
              gameSession!.move = 0;
              gameSession!.highlighted = new Set();

              //boom
              if ((_typeTanks[tank.type] as ITankType).shot.type === "boom") {
                const result = boomBoom(
                  gameSession!.board,
                  gameSession!.selected,
                  gameSession!.size,
                  player,
                );
                win = result.win;
                end = result.end;
                res = result.res;
              }
            } else {
              console.log("move fire");
              tank.isAlive = true;
              tank.isFire = true;
              gameSession!.move -= 1;
              gameSession!.highlighted = new Set();
            }
          } else if (
            gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.effect
              ?.type === "ice"
          ) {
            console.log("move ice");
            if (!(_typeTanks[tank.type] as ITankType).isMoveIce) {
              res = checkWin(gameSession!.board, gameSession!.selected);
              if (res > 0) {
                console.log("Kill Kinght");
                end = true;
                if (res === player) {
                  win = false;
                } else {
                  win = true;
                }
              }

              gameSession!.board[gameSession!.selected.row][gameSession!.selected.col] =
                structuredClone(OBJECTS["wate"]);
              gameSession!.selected = null;
              gameSession!.move = 0;
              gameSession!.highlighted = new Set();
            } else {
              gameSession!.move -= 1;
              gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
            }
          } else if (
            gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.object![0]
              ?.type === "smok"
          ) {
            console.log("move smok");
            gameSession!.move -= 1;
            gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
          } else if (
            gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.effect
              ?.type === "road"
          ) {
            console.log("move road");
            isMoveRoad = true;

            gameSession!.move -= 1;
            gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
          } else {
            if (isOnBoat) {
              if (gameSession!.move === (_typeTanks[boat!.type] as ITankType).moves) {
                console.log("land from boat to ground");
                gameSession!.board[row][col]!.object[1] = boat;
                gameSession!.move = (_typeTanks[tank!.type] as ITankType).moves;
                gameSession!.move -= 1;
                gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
              }
            } else {
              console.log("standart move");
              gameSession!.move -= 1;
              gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
            }
          }

          if (!isFireHedg && tank.isAlive) {
            tank.isFire = false;
          }

          if (!isMoveRoad && tank.isRoad) {
            gameSession!.move -= 1;
            tank.isRoad = false;

            if (gameSession!.move < 0) {
              gameSession!.board = structuredClone(gameSession!.prevBoard);
              gameSession!.selected = null;
              gameSession!.prevSelected = null;
              gameSession!.highlighted = new Set<string>();
            }
          }
        } else {
          console.log("standart move air");
          gameSession!.move -= 1;
          gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
        }
      }

      callback({
        success: true,
        board: gameSession!.board,
        end: end,
        win: win,
        selected: gameSession!.selected,
        highlighted: [...gameSession!.highlighted],
        move: gameSession!.move,
      });

      if (res <= 2) {
        win = !win;
      }

      const user = userService.getByName(enemyPlayer);
      const payload = {
        board: gameSession!.board,
        history: [...gameSession!.history],
        end: end,
        win: win,
      };
      if (user) {
        io.to(user!.socketId).emit(Events.ENEMY_MOVED, payload);
      }

      if (end) {
        clearSession(enemyPlayer);
      }
    },
  );

  socket.on(
    Events.MOVE_BACK,
    (
      enemyPlayer: string,
      callback: (res: {
        success: boolean;
        board: Board;
        end: boolean;
        win: boolean;
        selected: Selected;
        highlighted: string[];
        move: number;
      }) => void,
    ) => {
      console.log("Server Events.MOVE_BACK");

      const idSession = playersGame.get(enemyPlayer);
      const gameSession = gamesSession.get(idSession!);

      if (!gameSession?.board || gameSession?.board.length !== gameSession.size) {
        return;
      }

      if (!gameSession!.selected || gameSession!.move <= 0) {
        callback({
          success: false,
          board: [],
          end: false,
          win: false,
          selected: null,
          highlighted: [],
          move: -1,
        });
        return;
      }

      const { row, col, index } = gameSession!.selected;
      let tank = gameSession!.board[row][col]?.object![index] as ITank;
      if (!tank && (gameSession!.board[row][col]?.effect as ITank)) {
        tank = gameSession!.board[row][col]!.effect as ITank;
      }
      const isOnBoat =
        !tank?.isFlying && (gameSession!.board[row][col]?.object?.[1] as ITank) && index !== 1
          ? true
          : false;
      const boat =
        gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object?.[1];

      if (!tank) {
        callback({
          success: false,
          board: [],
          end: false,
          win: false,
          selected: null,
          highlighted: [],
          move: -1,
        });
        return;
      }

      if (
        !(
          (!isOnBoat &&
            tank.isRoad &&
            gameSession!.move > (_typeTanks[tank.type] as ITankType).moves) ||
          (!isOnBoat &&
            !tank.isRoad &&
            gameSession!.move === (_typeTanks[tank.type] as ITankType).moves) ||
          (isOnBoat && gameSession!.move === (_typeTanks[boat!.type] as ITankType).moves) ||
          gameSession!.board[row][col]?.effect?.type === "mud"
        )
      ) {
        callback({
          success: false,
          board: [],
          end: false,
          win: false,
          selected: null,
          highlighted: [],
          move: -1,
        });
        return;
      }

      const newRotate = (((tank.rotate + 180) % 360) + 360) % 360;

      let newRow = row + DIRS_ROTATE[newRotate as keyof typeof DIRS_ROTATE][0];
      let newCol = col + DIRS_ROTATE[newRotate as keyof typeof DIRS_ROTATE][1];

      if (newCol < 0 || newCol >= gameSession!.size) {
        callback({
          success: false,
          board: [],
          end: false,
          win: false,
          selected: null,
          highlighted: [],
          move: -1,
        });
        return;
      }

      let win = false;
      let end = false;
      let res = -1;

      const curUser = userService.getBySocket(socket.id);
      let player = -1;
      if (gameSession!.whitePlayer === curUser!.username) {
        player = 1;
      }
      if (gameSession!.blackPlayer === curUser!.username) {
        player = 2;
      }

      if (checkMoveWin(tank, newRow, gameSession!.size)) {
        console.log("Kinght escaped");
        win = true;
        gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object = [
          null,
          null,
          null,
        ];
        gameSession!.selected = null;
        gameSession!.highlighted = new Set<string>();
        gameSession!.wasShot = false;
        gameSession!.wasLanding = false;
      } else {
        let isWater = false;
        const effect = gameSession!.board[newRow][newCol]?.effect;
        if (effect) {
          isWater = effect.type === "wate";
        }

        let isBridge = false;
        if (
          gameSession!.board[newRow][newCol]?.effect &&
          gameSession!.board[newRow][newCol]?.effect?.type === "bridge"
        ) {
          isBridge = !(_typeTanks[tank.type] as ITankType).isCrossBridge;
          if (!isBridge) {
            console.log("move bridge");
            const bridgeRotate = (gameSession!.board[newRow][newCol]!.effect as ITank).rotate;
            const bridgeRotate2 = (bridgeRotate + 180) % 360;

            isBridge = !(tank.rotate === bridgeRotate || tank.rotate === bridgeRotate2);
          }
        }

        if (
          newRow < 0 ||
          newRow >= gameSession!.size ||
          (!tank.isFlying &&
            gameSession!.board[newRow][newCol]?.object?.[0] &&
            gameSession!.board[newRow][newCol]?.object![0]!.type !== "tree" &&
            !(_typeTanks[gameSession!.board[newRow][newCol]!.object![0]!.type] as IObjectType)
              .isCanMoveThrough) ||
          (gameSession!.board[newRow][newCol]?.object![0]?.type === "tree" &&
            !(_typeTanks[tank.type] as ITankType).isCutTree) ||
          isBridge ||
          (!isWater && !(_typeTanks[tank.type] as ITankType).isMoveGround) ||
          (isOnBoat &&
            !isWater &&
            gameSession!.move !== (_typeTanks[boat!.type] as ITankType).moves) ||
          (isWater && tank.type === "bridge") ||
          (tank.isFlying && gameSession!.board[newRow][newCol]?.object?.[2])
        ) {
          callback({
            success: false,
            board: [],
            end: false,
            win: false,
            selected: null,
            highlighted: [],
            move: -1,
          });
          return;
        }

        if (isOnBoat) {
          const onBoatTank =
            gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object[0];
          gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object[0] =
            null;
          gameSession!.board[newRow][newCol]!.object![0] = onBoatTank;
        }

        gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object[index] =
          null;

        gameSession!.selected = { row: newRow, col: newCol, rotate: tank.rotate, index };
        const object = structuredClone(
          gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object,
        );
        gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object![index] =
          tank;

        gameSession!.move = 0;

        if (!tank.isFlying) {
          let isMoveRoad = false;
          if (object![0]?.type === "mine") {
            if ((_typeTanks[tank.type] as ITankType).isClearMine) {
              tank.isAlive = true;
              gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
            } else {
              tank.isAlive = false;
              gameSession!.highlighted = new Set();
            }
          } else if (isWater) {
            if (tank.type === "bB" || tank.type === "wB") {
              console.log("build the bridge");
              const object =
                gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object;
              gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object = [
                null,
                null,
                null,
              ];
              object![0]!.type = "bridge";
              gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.effect =
                object![0];

              gameSession!.highlighted = new Set();
            } else if (!(_typeTanks[tank.type] as ITankType).isMoveWater) {
              if (!isOnBoat) {
                console.log("tank sank");

                res = checkWin(gameSession!.board, gameSession!.selected);
                if (res > 0) {
                  console.log("Kill Kinght");
                  end = true;
                  if (res === player) {
                    win = false;
                  } else {
                    win = true;
                  }
                }

                gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]!.object = [
                  null,
                  null,
                  null,
                ];
                gameSession!.highlighted = new Set();
              } else {
                console.log("move on boat");
                gameSession!.board[gameSession!.selected.row][
                  gameSession!.selected.col
                ]!.object[1] = boat;
                gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
              }
            } else {
              console.log("standart move water");
              gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
            }
          } else if (tank.type === "bridge") {
            console.log("unbuild bridge");
            gameSession!.board[row][col] = structuredClone(OBJECTS["wate"]);
            let newType = "B";
            if (tank.player === 1) {
              newType = `w${newType}`;
            } else {
              newType = `b${newType}`;
            }
            tank.type = newType;

            gameSession!.highlighted = new Set();
          } else if (
            gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.effect
              ?.type === "hedg" &&
            (
              gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]
                ?.effect as IFire
            )?.isFire
          ) {
            if (tank.isFire || !(_typeTanks[tank.type] as ITankType).isCanBurn) {
              console.log("dead fire");
              tank.isAlive = false;
              gameSession!.highlighted = new Set();

              //boom
              if ((_typeTanks[tank.type] as ITankType).shot.type === "boom") {
                const result = boomBoom(
                  gameSession!.board,
                  gameSession!.selected,
                  gameSession!.size,
                  player,
                );
                win = result.win;
                end = result.end;
                res = result.res;
              }
            } else {
              console.log("move fire");
              tank.isAlive = true;
              tank.isFire = true;
              gameSession!.highlighted = new Set();
            }
          } else if (
            gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.object![0]
              ?.type === "smok"
          ) {
            console.log("smok");
            gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
          } else if (
            gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.effect
              ?.type === "road"
          ) {
            console.log("move road");
            isMoveRoad = true;

            gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
          } else if (
            gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.effect
              ?.type === "ice"
          ) {
            console.log("move ice");

            if (!(_typeTanks[tank.type] as ITankType).isMoveIce) {
              res = checkWin(gameSession!.board, gameSession!.selected);
              if (res > 0) {
                console.log("Kill Kinght");
                end = true;
                if (res === player) {
                  win = false;
                } else {
                  win = true;
                }
              }

              gameSession!.board[gameSession!.selected.row][gameSession!.selected.col] =
                structuredClone(OBJECTS["wate"]);
              gameSession!.selected = null;
              gameSession!.highlighted = new Set();
            } else {
              gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
            }
          } else {
            if (isOnBoat) {
              console.log("land from boat to ground");
              gameSession!.board[row][col]!.object[1] = boat;
              gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
            } else {
              console.log("standart move");
              gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
            }
          }

          if (!isMoveRoad && tank.isRoad) {
            tank.isRoad = false;
          }
        } else {
          gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
        }
      }

      callback({
        success: true,
        board: gameSession!.board,
        end: end,
        win: win,
        selected: gameSession!.selected,
        highlighted: [...gameSession!.highlighted],
        move: gameSession!.move,
      });

      if (res <= 2) {
        win = !win;
      }

      const user = userService.getByName(enemyPlayer);
      const payload = {
        board: gameSession!.board,
        history: [...gameSession!.history],
        end: end,
        win: win,
      };
      if (user) {
        io.to(user!.socketId).emit(Events.ENEMY_MOVED, payload);
      }

      if (end) {
        clearSession(enemyPlayer);
      }
    },
  );

  socket.on(
    Events.TANK_ROTATE,
    (
      enemyPlayer: string,
      angle: number,
      callback: (res: {
        success: boolean;
        board: Board;
        selected: Selected;
        highlighted: string[];
        move: number;
        end: boolean;
        win: boolean;
      }) => void,
    ) => {
      console.log("Server Events.TANK_ROTATE");

      const idSession = playersGame.get(enemyPlayer);
      const gameSession = gamesSession.get(idSession!);

      if (!gameSession?.board || gameSession?.board.length !== gameSession.size) {
        return;
      }

      if (!gameSession!.selected || gameSession!.move <= 0) {
        callback({
          success: false,
          board: [],
          selected: null,
          highlighted: [],
          move: -1,
          end: false,
          win: false,
        });
        return;
      }

      const { row, col, index } = gameSession!.selected;
      let tank = gameSession!.board[row][col]?.object![index] as ITank;
      const isOnBoat =
        !tank?.isFlying && (gameSession!.board[row][col]?.object?.[1] as ITank) && index !== 1
          ? true
          : false;

      if (tank) {
        if (
          (tank?.isRoad && gameSession!.move > (_typeTanks[tank.type] as ITankType).moves) ||
          (!tank?.isRoad && gameSession!.move === (_typeTanks[tank.type] as ITankType).moves)
        ) {
          tank.isCanTurn = true;
        }
      }

      if (
        !tank ||
        (gameSession!.board[row][col]?.effect?.type === "bridge" && !tank.isFlying) ||
        !tank.isCanTurn
      ) {
        callback({
          success: false,
          board: [],
          selected: null,
          highlighted: [],
          move: -1,
          end: false,
          win: false,
        });
        return;
      }

      if ((_typeTanks[tank.type] as ITankType).typeMove === "wheel" && !isOnBoat) {
        console.log("turn false");
        tank.isCanTurn = false;
      }

      tank.rotate = (((tank.rotate + angle * ANGLE) % 360) + 360) % 360;

      gameSession!.selected.rotate = tank.rotate;
      gameSession!.board[row][col]!.object![index] = tank;
      if (isOnBoat) {
        (gameSession!.board[row][col]!.object![0] as ITank).rotate = tank.rotate;
      }

      let win = false;
      let end = false;
      let res = -1;

      const curUser = userService.getBySocket(socket.id);
      let player = -1;
      if (gameSession!.whitePlayer === curUser!.username) {
        player = 1;
      }
      if (gameSession!.blackPlayer === curUser!.username) {
        player = 2;
      }

      if (
        gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.effect?.type ===
          "hedg" &&
        (gameSession!.board[gameSession!.selected.row][gameSession!.selected.col]?.effect as IFire)
          ?.isFire
      ) {
        if (tank.isFire || !(_typeTanks[tank.type] as ITankType).isCanBurn) {
          console.log("dead fire");

          res = checkWin(gameSession!.board, gameSession!.selected);
          if (res > 0) {
            console.log("Kill Kinght");
            end = true;
            if (res === player) {
              win = false;
            } else {
              win = true;
            }
          }

          tank.isAlive = false;
          gameSession!.move = 0;
          gameSession!.highlighted = new Set();
        }
      } else {
        gameSession!.move -= 1;
        gameSession!.highlighted = setHighlighted(gameSession!, gameSession!.selected);
      }

      callback({
        success: true,
        board: gameSession!.board,
        selected: gameSession!.selected,
        highlighted: [...gameSession!.highlighted],
        move: gameSession!.move,
        end: end,
        win: win,
      });

      if (res <= 2) {
        win = !win;
      }

      const user = userService.getByName(enemyPlayer);
      const payload = {
        board: gameSession!.board,
        history: [...gameSession!.history],
        end: end,
        win: win,
      };
      if (user) {
        io.to(user!.socketId).emit(Events.ENEMY_MOVED, payload);
      }

      if (end) {
        clearSession(enemyPlayer);
      }
    },
  );

  socket.on(
    Events.FILTER_MAP,
    (sorter: string, callback: (res: { success: boolean; maps: string[] }) => void) => {
      console.log("Server Events.FILTER_MAP");
      const maps = mapService.getSorter(sorter);
      callback({ success: true, maps: maps });
    },
  );

  //GAME
  function checkShoot(
    gameSession: GameSession,
    board: Board,
    typeTanks: TypeTanksMap,
    selected: Selected,
    shoted: Coord,
  ): boolean {
    if (!gameSession.highlighted.has(`${shoted!.row},${shoted!.col}`)) {
      console.log("shot not highligted");
      return false;
    }
    const tank = board[selected!.row][selected!.col]!.object![selected!.index] as ITank;

    if (tank.isFlying) {
      return true;
    }

    let indexShoted = 1;
    let shotedTank = board[shoted!.row][shoted!.col]?.object?.[1] as ITank;
    if (!shotedTank) {
      shotedTank = board[shoted!.row][shoted!.col]?.object?.[0] as ITank;
      indexShoted = 0;
    }
    if (!shotedTank) {
      if ((_typeTanks[tank.type] as ITankType).isShotAir) {
        shotedTank = board[shoted!.row][shoted!.col]?.object?.[2] as ITank;
        indexShoted = 2;
      }
    }

    const isShotGround = (typeTanks[tank.type] as ITankType).isShotGround;

    if (tank) {
      if ((_typeTanks[tank.type] as ITankType).shot.type === "fire") {
        if (gameSession!.board[shoted!.row][shoted!.col].effect?.type === "hedg") {
          return true;
        } else if (gameSession!.board[shoted!.row][shoted!.col].effect?.type === "ice") {
          return true;
        }
      }
    }

    if (tank && (_typeTanks[tank.type] as ITankType).shot.type === "mine" && isShotGround) {
      console.log("planted mine");
      return true;
    }

    if (tank && (_typeTanks[tank.type] as ITankType).shot.type === "boom" && isShotGround) {
      console.log("boom!!!");
      return true;
    }

    if (tank && (_typeTanks[tank.type] as ITankType).shot.type === "smoke" && isShotGround) {
      const row = Math.abs(selected!.row - shoted!.row);
      const col = Math.abs(selected!.col - shoted!.col);

      if (
        row <= 3 &&
        col <= 3 &&
        !board[shoted!.row][shoted!.col]?.object?.[0] &&
        board[shoted!.row][shoted!.col]?.effect?.type !== "wate" &&
        board[shoted!.row][shoted!.col]?.effect?.type !== "hedg"
      ) {
        console.log("launch smoke");
        return true;
      }
    }

    if (tank && (_typeTanks[tank.type] as ITankType).isShotAir && indexShoted === 2) {
      let row = Math.abs(selected!.row - shoted!.row);
      let col = Math.abs(selected!.col - shoted!.col);
      if (row <= 3 && col <= 3) {
        if (tank.player === shotedTank.player) {
          console.log("friend shot air");
          return false;
        }
        console.log("shot air");
        return true;
      }
      return false;
    }

    if (tank && shotedTank && tank?.rotate >= 0 && shotedTank?.rotate >= 0 && isShotGround) {
      if (
        (_typeTanks[tank.type] as ITankType).shot.type === "repair" &&
        !shotedTank.isAlive &&
        !(
          gameSession!.board[shoted!.row][shoted!.col].effect?.type === "hedg" &&
          (gameSession!.board[shoted!.row][shoted!.col].effect as IFire).isFire
        )
      ) {
        console.log("repair");
        return true;
      }

      if (
        tank.player === shotedTank.player &&
        !(shotedTank.type === "wRB" || shotedTank.type === "bRB")
      ) {
        console.log("friend shot");
        return false;
      }

      console.log("check armor");
      let row = selected!.row - shoted!.row;
      let col = selected!.col - shoted!.col;

      if (row !== 0) {
        if (row > 0) {
          row = 1;
        } else if (row < 0) {
          row = -1;
        }
      }

      if (col !== 0) {
        if (col > 0) {
          col = 1;
        } else if (col < 0) {
          col = -1;
        }
      }
      const angle = DIRS[`${row},${col}` as keyof typeof DIRS];
      const side = Math.abs(shotedTank!.rotate - angle);

      const tankDamage = (typeTanks[tank.type] as ITankType).damage;
      let damage = -1;

      if (tankDamage > 10) {
        const typeTank = tank.type.slice(1);

        //с какого орудия производится выстрел
        let row2 = shoted!.row - selected!.row;
        let col2 = shoted!.col - selected!.col;

        if (row2 !== 0) {
          if (row2 > 0) {
            row2 = 1;
          } else if (row2 < 0) {
            row2 = -1;
          }
        }

        if (col2 !== 0) {
          if (col2 > 0) {
            col2 = 1;
          } else if (col2 < 0) {
            col2 = -1;
          }
        }
        const angle2 = DIRS[`${row2},${col2}` as keyof typeof DIRS];
        const side2 = Math.abs(tank!.rotate - angle2);
        if (typeTank === "TT") {
          if (side2 === 0) {
            console.log("front weapon");
            damage = Math.floor(tankDamage / 10);
          } else {
            console.log("side weapon");
            damage = tankDamage % 10;
          }
        } else if (typeTank === "UT") {
          if (side2 === 0 || side2 === 45 || side2 === 315) {
            console.log("front weapon");
            damage = Math.floor(tankDamage / 10);
          } else {
            console.log("back weapon");
            damage = tankDamage % 10;
          }
        }
      } else {
        damage = tankDamage;
      }
      console.log(`damage: ${damage}`);

      if (side === 180) {
        console.log("back");
        if (damage > (typeTanks[shotedTank.type] as ITankType).armor.back) {
          return true;
        }
        console.log("damage <= armor, can't destroy");
        return false;
      } else if (side === 0) {
        console.log("front");
        if (damage > (typeTanks[shotedTank.type] as ITankType).armor.front) {
          return true;
        }
        console.log("damage <= armor, can't destroy");
        return false;
      } else {
        console.log("side");
        if (damage > (typeTanks[shotedTank.type] as ITankType).armor.side) {
          return true;
        }
        console.log("damage <= armor, can't destroy");
        return false;
      }
    }

    console.log("shot wall, empty");
    return false;
  }

  function checkEndMove(gameSession: GameSession): boolean {
    if (gameSession!.selected === null || gameSession!.prevSelected === null) return false;
    if (
      (gameSession!.board[gameSession!.selected.row][gameSession!.selected.col].object?.[0] &&
        gameSession!.board[gameSession!.selected.row][gameSession!.selected.col].object?.[0]
          ?.type !== "mine" &&
        gameSession!.board[gameSession!.selected.row][gameSession!.selected.col].object?.[0]
          ?.type !== "smok" &&
        gameSession!.board[gameSession!.selected.row][gameSession!.selected.col].object![2]) ||
      (gameSession!.board[gameSession!.selected.row][gameSession!.selected.col].object?.[1] &&
        gameSession!.board[gameSession!.selected.row][gameSession!.selected.col].object![2])
    ) {
      return false;
    }
    if (
      (gameSession!.board[gameSession!.selected.row][gameSession!.selected.col].object![0] as ITank)
        ?.isFire
    ) {
      (
        gameSession!.board[gameSession!.selected.row][gameSession!.selected.col].object![0] as ITank
      ).isAlive = false;
    }

    return (
      gameSession!.selected.row !== gameSession!.prevSelected.row ||
      gameSession!.selected.col !== gameSession!.prevSelected.col ||
      gameSession!.selected.rotate !== gameSession!.prevSelected.rotate
    );
  }

  function checkWin(board: Board, shoted: Coord): number {
    // -1 ничего
    // 1 белый убит
    // 2 черный убит
    let result = -1;
    if (board[shoted!.row][shoted!.col]?.object?.[0]) {
      const flag = (_typeTanks[board[shoted!.row][shoted!.col]!.object![0]!.type] as ITankType)
        ?.isFlag;
      if (flag) {
        if ((board[shoted!.row][shoted!.col].object![0] as ITank).player === 1) return 1;
        else {
          return 2;
        }
      }
    }

    return result;
  }

  function checkMoveWin(tank: ITank, newRow: number, size: number): boolean {
    let res = false;
    const side = tank.type[0];
    const flag = (_typeTanks[tank.type] as ITankType).isFlag;
    if (side === "w" && flag && newRow < 0) {
      console.log("white win");
      res = true;
    } else if (side === "b" && flag && newRow === size) {
      console.log("black win");
      res = true;
    }
    return res;
  }

  function castRay(
    set: Set<string>,
    board: Board,
    startRow: number,
    startCol: number,
    typeShot: string,
    [dr, dc]: number[],
    startDist: number,
    endDist: number,
    size: number,
    move: number,
    typeTank: ITankType,
    tank: ITank,
  ) {
    if (tank.isFlying) {
      console.log("cast isFlying");
      if (
        move !== typeTank.moves ||
        (board[startRow][startCol].object?.[0] &&
          board[startRow][startCol].object?.[0].type !== "mine" &&
          board[startRow][startCol].object?.[0].type !== "smok") ||
        board[startRow][startCol].object?.[1] ||
        board[startRow][startCol]?.effect?.type === "wate" ||
        board[startRow][startCol]?.effect?.type === "bridge"
      ) {
        return;
      } else {
        set.add(`${startRow},${startCol}`);
      }
    } else if (typeShot === "tank") {
      if (typeTank.isShotAir) {
        //shot air
        let rs = startRow + dr;
        let cs = startCol + dc;
        if (rs < 0 || rs >= size || cs < 0 || cs >= size) return;

        for (let d = 1; d <= 3; d++) {
          const r = startRow + dr * d;
          const c = startCol + dc * d;
          if (r < 0 || r >= size || c < 0 || c >= size) break;
          set.add(`${r},${c}`);
        }
      }

      const rs = startRow + dr;
      const cs = startCol + dc;
      if (rs < 0 || rs >= size || cs < 0 || cs >= size) return;
      let isShotThrough = true;
      let isLowSilhouette = false;
      let isLowSilhouetteTank = typeTank.isLowSilhouette;

      let cell = board?.[rs]?.[cs];
      if (cell) {
        if (cell?.effect) {
          isShotThrough = (_typeTanks[cell.effect.type] as IShotThrough).isShotThrough;
        }

        if (isShotThrough && cell?.object?.[0]) {
          isShotThrough = (_typeTanks[cell.object![0]!.type] as IShotThrough).isShotThrough;
          if (!isLowSilhouette) {
            isLowSilhouette = (_typeTanks[cell.object![0]!.type] as ILowSilhouette).isLowSilhouette;
          }
        }

        if (isShotThrough && cell?.object?.[1]) {
          if (!isLowSilhouette) {
            isLowSilhouette = (_typeTanks[cell.object![1]!.type] as ILowSilhouette).isLowSilhouette;
          }
        }
      }

      if (isLowSilhouetteTank && isLowSilhouette) {
        isShotThrough = false;
      }

      if (!isShotThrough) return;

      for (let d = startDist; d <= endDist; d++) {
        const r = startRow + dr * d;
        const c = startCol + dc * d;
        if (r < 0 || r >= size || c < 0 || c >= size) break;

        cell = board?.[r]?.[c];
        let lowSilhouetteTank = false;
        if (cell) {
          if (cell?.effect) {
            isShotThrough = (_typeTanks[cell.effect.type] as IShotThrough).isShotThrough;
          }

          if (isShotThrough && cell?.object?.[0]) {
            isShotThrough = (_typeTanks[cell.object![0]!.type] as IShotThrough).isShotThrough;
            lowSilhouetteTank = (_typeTanks[cell.object![0]!.type] as ILowSilhouette)
              .isLowSilhouette;
          }

          if (isShotThrough && cell?.object?.[1]) {
            if (!lowSilhouetteTank) {
              lowSilhouetteTank = (_typeTanks[cell.object![1].type] as ILowSilhouette)
                .isLowSilhouette;
            }
          }
        }

        if (!(lowSilhouetteTank && isLowSilhouette)) {
          set.add(`${r},${c}`);
        }

        if (cell) {
          if (isShotThrough && cell?.object?.[0]) {
            if (!isLowSilhouette) {
              isLowSilhouette = (_typeTanks[cell.object![0]!.type] as ILowSilhouette)
                .isLowSilhouette;
            }
          }

          if (isShotThrough && cell?.object?.[1]) {
            if (!isLowSilhouette) {
              isLowSilhouette = (_typeTanks[cell.object![1].type] as ILowSilhouette)
                .isLowSilhouette;
            }
          }
        }

        if (!isShotThrough || (isLowSilhouetteTank && isLowSilhouette)) return;
      }
    } else if (typeShot === "arta") {
      const rs = startRow + dr;
      const cs = startCol + dc;
      if (rs < 0 || rs >= size || cs < 0 || cs >= size) return;

      for (let d = startDist; d <= endDist; d++) {
        const r = startRow + dr * d;
        const c = startCol + dc * d;
        if (r < 0 || r >= size || c < 0 || c >= size) break;
        set.add(`${r},${c}`);
      }
    } else if (typeShot === "repair") {
      const t = board[startRow][startCol].object![0] as ITank;
      if ((t.isRoad && move > typeTank.moves) || (!t.isRoad && move === typeTank.moves)) {
        const rs = startRow + dr;
        const cs = startCol + dc;
        if (rs < 0 || rs >= size || cs < 0 || cs >= size) return;

        for (let d = startDist; d <= endDist; d++) {
          const r = startRow + dr * d;
          const c = startCol + dc * d;
          if (r < 0 || r >= size || c < 0 || c >= size) break;
          set.add(`${r},${c}`);
        }
      }
    } else if (typeShot === "fire") {
      const rs = startRow + dr;
      const cs = startCol + dc;
      if (rs < 0 || rs >= size || cs < 0 || cs >= size) return;
      let isShotThrough = true;
      let isLowSilhouette = false;
      let isLowSilhouetteTank = typeTank.isLowSilhouette;

      let cell = board?.[rs]?.[cs];
      if (cell) {
        if (cell?.effect) {
          isShotThrough = (_typeTanks[cell.effect.type] as IShotThrough).isShotThrough;
        }

        if (isShotThrough && cell?.object?.[0]) {
          isShotThrough = (_typeTanks[cell.object![0]!.type] as IShotThrough).isShotThrough;
          if (!isLowSilhouette) {
            isLowSilhouette = (_typeTanks[cell.object![0]!.type] as ILowSilhouette).isLowSilhouette;
          }
        }

        if (isShotThrough && cell?.object?.[1]) {
          if (!isLowSilhouette) {
            isLowSilhouette = (_typeTanks[cell.object![1]!.type] as ILowSilhouette).isLowSilhouette;
          }
        }
      }

      if (isLowSilhouetteTank && isLowSilhouette) {
        isShotThrough = false;
      }

      if (!isShotThrough) return;

      for (let d = startDist; d <= endDist; d++) {
        const r = startRow + dr * d;
        const c = startCol + dc * d;
        if (r < 0 || r >= size || c < 0 || c >= size) break;

        cell = board?.[r]?.[c];
        let lowSilhouetteTank = false;
        if (cell) {
          if (cell?.effect) {
            isShotThrough = (_typeTanks[cell.effect.type] as IShotThrough).isShotThrough;
          }

          if (isShotThrough && cell?.object?.[0]) {
            isShotThrough = (_typeTanks[cell.object![0]!.type] as IShotThrough).isShotThrough;
            lowSilhouetteTank = (_typeTanks[cell.object![0]!.type] as ILowSilhouette)
              .isLowSilhouette;
          }

          if (isShotThrough && cell?.object?.[1]) {
            if (!lowSilhouetteTank) {
              lowSilhouetteTank = (_typeTanks[cell.object![1].type] as ILowSilhouette)
                .isLowSilhouette;
            }
          }
        }

        if (!(lowSilhouetteTank && isLowSilhouette)) {
          set.add(`${r},${c}`);
        }

        if (cell) {
          if (isShotThrough && cell?.object?.[0]) {
            if (!isLowSilhouette) {
              isLowSilhouette = (_typeTanks[cell.object![0]!.type] as ILowSilhouette)
                .isLowSilhouette;
            }
          }

          if (isShotThrough && cell?.object?.[1]) {
            if (!isLowSilhouette) {
              isLowSilhouette = (_typeTanks[cell.object![1].type] as ILowSilhouette)
                .isLowSilhouette;
            }
          }
        }

        if (!isShotThrough || (isLowSilhouetteTank && isLowSilhouette)) return;
      }
    } else if (typeShot === "mine") {
      const rs = startRow + dr;
      const cs = startCol + dc;
      if (rs < 0 || rs >= size || cs < 0 || cs >= size) return;

      let cell = board?.[rs]?.[cs];
      if (cell) {
        if (cell?.effect) {
          if (cell!.effect.type === "wate") {
            return;
          }
        }
        if (cell?.object?.[0]) {
          return;
        }
      }

      set.add(`${rs},${cs}`);
    } else if (typeShot === "boom" || typeShot === "squad") {
      const rs = startRow + dr;
      const cs = startCol + dc;
      if (rs < 0 || rs >= size || cs < 0 || cs >= size) return;
      set.add(`${rs},${cs}`);
    } else if (typeShot === "smoke") {
      //shot arta smoke
      let rs = startRow + dr;
      let cs = startCol + dc;
      if (rs < 0 || rs >= size || cs < 0 || cs >= size) return;

      for (let d = 1; d <= 3; d++) {
        const r = startRow + dr * d;
        const c = startCol + dc * d;
        if (r < 0 || r >= size || c < 0 || c >= size) break;
        set.add(`${r},${c}`);
      }

      //shot tank
      rs = startRow + dr;
      cs = startCol + dc;
      if (rs < 0 || rs >= size || cs < 0 || cs >= size) return;
      let isShotThrough = true;
      let isLowSilhouette = false;
      let isLowSilhouetteTank = typeTank.isLowSilhouette;

      let cell = board?.[rs]?.[cs];
      if (cell) {
        if (cell?.effect) {
          isShotThrough = (_typeTanks[cell.effect.type] as IShotThrough).isShotThrough;
        }

        if (isShotThrough && cell?.object?.[0]) {
          isShotThrough = (_typeTanks[cell.object![0]!.type] as IShotThrough).isShotThrough;
          if (!isLowSilhouette) {
            isLowSilhouette = (_typeTanks[cell.object![0]!.type] as ILowSilhouette).isLowSilhouette;
          }
        }

        if (isShotThrough && cell?.object?.[1]) {
          if (!isLowSilhouette) {
            isLowSilhouette = (_typeTanks[cell.object![1]!.type] as ILowSilhouette).isLowSilhouette;
          }
        }
      }

      if (isLowSilhouetteTank && isLowSilhouette) {
        isShotThrough = false;
      }

      if (!isShotThrough) return;

      for (let d = startDist; d <= endDist; d++) {
        const r = startRow + dr * d;
        const c = startCol + dc * d;
        if (r < 0 || r >= size || c < 0 || c >= size) break;

        cell = board?.[r]?.[c];
        let lowSilhouetteTank = false;
        if (cell) {
          if (cell?.effect) {
            isShotThrough = (_typeTanks[cell.effect.type] as IShotThrough).isShotThrough;
          }

          if (isShotThrough && cell?.object?.[0]) {
            isShotThrough = (_typeTanks[cell.object![0]!.type] as IShotThrough).isShotThrough;
            lowSilhouetteTank = (_typeTanks[cell.object![0]!.type] as ILowSilhouette)
              .isLowSilhouette;
          }

          if (isShotThrough && cell?.object?.[1]) {
            if (!lowSilhouetteTank) {
              lowSilhouetteTank = (_typeTanks[cell.object![1].type] as ILowSilhouette)
                .isLowSilhouette;
            }
          }
        }

        if (!(lowSilhouetteTank && isLowSilhouette)) {
          set.add(`${r},${c}`);
        }

        if (cell) {
          if (isShotThrough && cell?.object?.[0]) {
            if (!isLowSilhouette) {
              isLowSilhouette = (_typeTanks[cell.object![0]!.type] as ILowSilhouette)
                .isLowSilhouette;
            }
          }

          if (isShotThrough && cell?.object?.[1]) {
            if (!isLowSilhouette) {
              isLowSilhouette = (_typeTanks[cell.object![1].type] as ILowSilhouette)
                .isLowSilhouette;
            }
          }
        }

        if (!isShotThrough || (isLowSilhouetteTank && isLowSilhouette)) return;
      }
    } else if (typeShot === "area") {
      for (let y = startDist - endDist - 1; y <= endDist; y++) {
        for (let x = startDist - endDist - 1; x <= endDist; x++) {
          const r = startRow + y;
          const c = startCol + x;
          if (r < 0 || r >= size || c < 0 || c >= size || (y === 0 && x === 0)) continue;
          set.add(`${r},${c}`);
        }
      }
    }
  }

  function setHighlighted(gameSession: GameSession, selected: ISelected) {
    const set = new Set<string>();
    if (!selected || selected.rotate === undefined) return set;

    const { row, col } = selected;
    let tank = gameSession.board?.[row]?.[col]?.object![2] as ITank;
    if (!tank) {
      tank = gameSession.board?.[row]?.[col]?.object![0] as ITank;
    }
    if (!tank) return set;
    const isOnBoat = (gameSession.board?.[row]?.[col]?.object?.[1] as ITank) ? true : false;

    const typeTank = _typeTanks[tank.type] as ITankType;

    let front = null;
    let left = null;
    let right = null;

    let back = null;
    let bLeft = null;
    let bRight = null;

    let lLeft = null;
    let rRight = null;

    if (
      typeTank.shot.type === "tank" ||
      typeTank.shot.type === "arta" ||
      typeTank.shot.type === "fire" ||
      typeTank.shot.type === "repair" ||
      typeTank.shot.type === "smoke"
    ) {
      front = DIRS_ROTATE[tank.rotate as keyof typeof DIRS_ROTATE];
      if (!isOnBoat && typeTank.shot.sides > 1 && !tank.isFlying) {
        left = DIRS_ROTATE[((tank.rotate - 45 + 360) % 360) as keyof typeof DIRS_ROTATE];
        right = DIRS_ROTATE[((tank.rotate + 45) % 360) as keyof typeof DIRS_ROTATE];
      }

      if (!isOnBoat && typeTank.shot.sides >= 6) {
        back = DIRS_ROTATE[((tank.rotate + 180) % 360) as keyof typeof DIRS_ROTATE];
        bLeft = DIRS_ROTATE[((tank.rotate + 225) % 360) as keyof typeof DIRS_ROTATE];
        bRight = DIRS_ROTATE[((tank.rotate + 135) % 360) as keyof typeof DIRS_ROTATE];
      }

      if (!isOnBoat && typeTank.shot.sides === 8) {
        lLeft = DIRS_ROTATE[((tank.rotate - 90 + 360) % 360) as keyof typeof DIRS_ROTATE];
        rRight = DIRS_ROTATE[((tank.rotate + 90) % 360) as keyof typeof DIRS_ROTATE];
      }
    } else if (typeTank.shot.type === "boom" || typeTank.shot.type === "squad") {
      front = DIRS_ROTATE[tank.rotate as keyof typeof DIRS_ROTATE];
      left = DIRS_ROTATE[((tank.rotate - 45 + 360) % 360) as keyof typeof DIRS_ROTATE];
      right = DIRS_ROTATE[((tank.rotate + 45) % 360) as keyof typeof DIRS_ROTATE];

      back = DIRS_ROTATE[((tank.rotate + 180) % 360) as keyof typeof DIRS_ROTATE];
      bLeft = DIRS_ROTATE[((tank.rotate + 225) % 360) as keyof typeof DIRS_ROTATE];
      bRight = DIRS_ROTATE[((tank.rotate + 135) % 360) as keyof typeof DIRS_ROTATE];

      lLeft = DIRS_ROTATE[((tank.rotate - 90 + 360) % 360) as keyof typeof DIRS_ROTATE];
      rRight = DIRS_ROTATE[((tank.rotate + 90) % 360) as keyof typeof DIRS_ROTATE];
    } else if (typeTank.shot.type === "mine") {
      back = DIRS_ROTATE[((tank.rotate + 180) % 360) as keyof typeof DIRS_ROTATE];
    } else if (typeTank.shot.type === "area") {
      front = DIRS_ROTATE[tank.rotate as keyof typeof DIRS_ROTATE];
    }

    for (const dir of [front, left, right, back, bLeft, bRight, lLeft, rRight]) {
      if (dir) {
        castRay(
          set,
          gameSession.board,
          row,
          col,
          typeTank.shot.type,
          dir,
          typeTank.shot.min,
          typeTank.shot.max,
          gameSession.size,
          gameSession.move,
          typeTank,
          tank,
        );
      }
    }
    return set;
  }

  function addHistory(gameSession: GameSession, shoted: Coord = null) {
    const number = gameSession.history.size + 1;
    const turn = gameSession.isWhiteTurn ? "W" : "B";
    const startCoord = `${gameSession.letters[gameSession.prevSelected!.col]}${gameSession.prevSelected!.row + 1}`;
    const endCoord = `${gameSession.letters[gameSession.selected!.col]}${gameSession.selected!.row + 1}`;
    const rotate = gameSession.selected!.rotate;
    const startRotate = gameSession.prevSelected!.rotate;
    const NSEW = ROTATE_NSEW[rotate as keyof typeof ROTATE_NSEW];
    const startNSEW = ROTATE_NSEW[startRotate as keyof typeof ROTATE_NSEW];

    if (shoted) {
      const enemy = `${gameSession.letters[shoted!.col]}${shoted!.row + 1}`;

      if (gameSession.wasShot || gameSession.wasLanding) {
        const lastElement = Array.from(gameSession.history).pop();
        gameSession.history.delete(lastElement!);
        gameSession.history.add(`${lastElement}, (${enemy})`);
      } else {
        gameSession.history.add(
          `${number}. ${turn} : ${startCoord}|${startNSEW} > ${endCoord}|${NSEW} x (${enemy})`,
        );
      }
    } else if (!gameSession.wasShot) {
      gameSession.history.add(
        `${number}. ${turn} : ${startCoord}|${startNSEW} > ${endCoord}|${NSEW}`,
      );
    }
  }

  function checkPush(
    tank: ITank,
    board: Board,
    newCoord: Coord,
    vector: Coord,
    size: number,
  ): boolean {
    if (!(_typeTanks[tank.type] as ITankType).isCanPush) return false;

    if (
      newCoord!.row < 0 ||
      newCoord!.row >= size ||
      !board[newCoord!.row][newCoord!.col]?.object?.[0] ||
      (board[newCoord!.row][newCoord!.col]!.object?.[0] &&
        !(_typeTanks[board[newCoord!.row][newCoord!.col]!.object![0]!.type] as IPush).isPush) ||
      (board[newCoord!.row][newCoord!.col]!.object?.[0] &&
        (board[newCoord!.row][newCoord!.col]!.object![0] as ITank).isAlive)
    )
      return false;

    newCoord!.row = newCoord!.row + vector!.row;
    newCoord!.col = newCoord!.col + vector!.col;

    if (newCoord!.col < 0 || newCoord!.col >= size || newCoord!.row < 0 || newCoord!.row >= size)
      return false;
    if (
      board[newCoord!.row][newCoord!.col]!.object?.[0] &&
      !(_typeTanks[board[newCoord!.row][newCoord!.col]!.object![0]!.type] as IObjectType)
        .isCanMoveThrough
    )
      return false;

    return true;
  }

  function burnHedgesCast(
    board: Board,
    shoted: Coord,
    size: number,
    player: number,
  ): { win: boolean; end: boolean; res: number } {
    let win = false;
    let end = false;
    let res = 1;

    if (shoted!.col < 0 || shoted!.col >= size || shoted!.row < 0 || shoted!.row >= size)
      return { win: win, end: end, res: res };

    let cell = board[shoted!.row][shoted!.col];
    let effect = cell?.effect;
    if (effect && effect?.type === "hedg" && !(effect as IFire).isFire) {
      (effect as IFire).isFire = true;

      let object = cell?.object?.[0];
      if (object && (object as ITank)?.isAlive) {
        console.log("burned tank");
        (object as ITank)!.isAlive = false;
        (object as ITank)!.isFire = true;

        if ((_typeTanks[object.type] as ITankType).shot.type === "boom") {
          let result = boomBoom(board, shoted, size, player);
          if (!win) {
            win = result.win;
          }
          if (!end) {
            end = result.end;
          }
          res += result.res - 1;
        } else {
          let result = checkWin(board, shoted);
          if (result > 0) {
            end = true;
            if (result === player) {
              win = false;
            } else {
              win = true;
            }
            console.log("kill knight fire");
            res++;
          }
        }
      }

      let result = burnHedgesCast(board, { row: shoted!.row + 1, col: shoted!.col }, size, player);
      if (!win) {
        win = result.win;
      }
      if (!end) {
        end = result.end;
      }
      res += result.res - 1;

      result = burnHedgesCast(board, { row: shoted!.row - 1, col: shoted!.col }, size, player);
      if (!win) {
        win = result.win;
      }
      if (!end) {
        end = result.end;
      }
      res += result.res - 1;

      result = burnHedgesCast(board, { row: shoted!.row, col: shoted!.col + 1 }, size, player);
      if (!win) {
        win = result.win;
      }
      if (!end) {
        end = result.end;
      }
      res += result.res - 1;

      result = burnHedgesCast(board, { row: shoted!.row, col: shoted!.col - 1 }, size, player);
      if (!win) {
        win = result.win;
      }
      if (!end) {
        end = result.end;
      }
      res += result.res - 1;

      return { win: win, end: end, res: res };
    }

    return { win: win, end: end, res: res };
  }

  function burnHedge(
    board: Board,
    shoted: Coord,
    size: number,
    player: number,
  ): { res: number; win: boolean; end: boolean } {
    const burn = burnHedgesCast(board, shoted, size, player);
    let end = false;

    if (burn.res > 1) {
      end = true;
      if (burn.res > 2) {
        burn.win = false;
      }
    }
    return { res: burn.res, win: burn.win, end: end };
  }

  function meltedIce(board: Board, shoted: Coord) {
    if (board[shoted!.row][shoted!.col]?.effect?.type === "ice") {
      console.log("melted ice");
      board[shoted!.row][shoted!.col] = structuredClone(OBJECTS["wate"]);
    }
  }

  function boomCast(
    board: Board,
    coord: Coord,
    size: number,
    player: number,
  ): { res: number; win: boolean } {
    let result = 1;
    let win = false;

    for (let row = coord!.row - 1; row <= coord!.row + 1; row++) {
      for (let col = coord!.col - 1; col <= coord!.col + 1; col++) {
        if (row < 0 || row >= size || col < 0 || col >= size) continue;
        const cell = board[row][col];
        if (cell?.object?.[0]) {
          const type = cell!.object![0]!.type.slice(1);
          if (type !== "P" && (cell!.object![0] as ITank).isAlive) {
            (cell!.object![0] as ITank).isAlive = false;

            if (cell.object![0]?.type === "wRB" || cell.object![0]?.type === "bRB") {
              const boomResult = boomBoom(board, { row: row, col: col }, size, player);
              win = boomResult.win;
              result += boomResult.res - 1;
            }

            if (cell?.effect?.type === "wate") {
              cell!.object = [null, null, null];
            }

            let res = checkWin(board, { row: row, col: col });
            if (res > 0) {
              if (res === player) {
                win = false;
              } else {
                win = true;
              }
              console.log("kill knight boom");
              result++;
            }
          }
        }
      }
    }

    board[coord!.row][coord!.col].object = [null, null, null];

    return { res: result, win: win };
  }

  function boomBoom(
    board: Board,
    coord: Coord,
    size: number,
    player: number,
  ): { res: number; win: boolean; end: boolean } {
    const boom = boomCast(board, { row: coord!.row, col: coord!.col }, size, player);
    let end = false;

    if (boom.res > 1) {
      end = true;
      if (boom.res > 2) {
        boom.win = false;
      }
    }
    return { res: boom.res, win: boom.win, end: end };
  }

  function clearSession(enemyPlayer: string) {
    const curUser = userService.getBySocket(socket.id);

    let player1;
    let player2;
    if (curUser) {
      player1 = playersGame.get(curUser!.username);
    }
    if (enemyPlayer) {
      player2 = playersGame.get(enemyPlayer);
    }
    if (player1) {
      playersGame.delete(curUser!.username);
    }
    if (player2) {
      playersGame.delete(enemyPlayer);
    }
    if (player1 || player2) {
      const game = player1 || player2 || "";
      gamesSession.delete(game);
    }

    console.log(`playersGame ${playersGame.size}`);
    console.log(`gamesSession ${gamesSession.size}`);
  }

  //shot air with (ground and air) unit
  function checkShotLine(
    board: Board,
    startRow: number,
    startCol: number,
    [dr, dc]: number[],
    shotedRow: number,
    shotedCol: number,
    typeTank: ITankType,
  ): boolean {
    console.log("checkShotLine");
    const rs = startRow + dr;
    const cs = startCol + dc;

    let isShotThrough = true;
    let isLowSilhouette = false;
    let isLowSilhouetteTank = typeTank.isLowSilhouette;

    let cell = board?.[rs]?.[cs];
    if (cell) {
      if (cell?.effect) {
        isShotThrough = (_typeTanks[cell.effect.type] as IShotThrough).isShotThrough;
      }

      if (isShotThrough && cell?.object?.[0]) {
        isShotThrough = (_typeTanks[cell.object![0]!.type] as IShotThrough).isShotThrough;
        if (!isLowSilhouette) {
          isLowSilhouette = (_typeTanks[cell.object![0]!.type] as ILowSilhouette).isLowSilhouette;
        }
      }

      if (isShotThrough && cell?.object?.[1]) {
        if (!isLowSilhouette) {
          isLowSilhouette = (_typeTanks[cell.object![1]!.type] as ILowSilhouette).isLowSilhouette;
        }
      }
    }

    if (isLowSilhouetteTank && isLowSilhouette) {
      isShotThrough = false;
    }

    if (!isShotThrough) return false;

    let d = 2;
    while (true) {
      const r = startRow + dr * d;
      const c = startCol + dc * d;

      if ((r === shotedRow && c === shotedCol) || d > 20) return true;

      cell = board?.[r]?.[c];
      let lowSilhouetteTank = false;
      if (cell) {
        if (cell?.effect) {
          isShotThrough = (_typeTanks[cell.effect.type] as IShotThrough).isShotThrough;
        }

        if (isShotThrough && cell?.object?.[0]) {
          isShotThrough = (_typeTanks[cell.object![0]!.type] as IShotThrough).isShotThrough;
          lowSilhouetteTank = (_typeTanks[cell.object![0]!.type] as ILowSilhouette).isLowSilhouette;
        }

        if (isShotThrough && cell?.object?.[1]) {
          if (!lowSilhouetteTank) {
            lowSilhouetteTank = (_typeTanks[cell.object![1].type] as ILowSilhouette)
              .isLowSilhouette;
          }
        }
      }

      if (cell) {
        if (isShotThrough && cell?.object?.[0]) {
          if (!isLowSilhouette) {
            isLowSilhouette = (_typeTanks[cell.object![0]!.type] as ILowSilhouette).isLowSilhouette;
          }
        }

        if (isShotThrough && cell?.object?.[1]) {
          if (!isLowSilhouette) {
            isLowSilhouette = (_typeTanks[cell.object![1].type] as ILowSilhouette).isLowSilhouette;
          }
        }
      }

      if (!isShotThrough || (isLowSilhouetteTank && isLowSilhouette)) return false;

      d++;
    }
  }
};
