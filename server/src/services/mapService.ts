import type { IMap } from "../interfaces/interfaces.js";
import { isSea } from "node:sea";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

class MapService {
  private maps: IMap[] = [];

  constructor() {
    this.init();
  }
  private init() {
    // let nameMaps: string[] = [];
    // let pathToMaps: string;
    // if (isSea()) {
    //   pathToMaps = path.join(__dirname, "..", "maps");
    // } else {
    //   const __dirname = path.dirname(fileURLToPath(import.meta.url));
    //   pathToMaps = path.join(__dirname, "..", "..", "maps");
    // }
    // console.log(`init, pathToMaps: ${pathToMaps}`);
    // nameMaps = fs
    //   .readdirSync(pathToMaps)
    //   .filter((file) => file.endsWith(".txt") && !file.startsWith("_"))
    //   .map((file) => file.replace(/\.txt$/, ""));
    // for (const name of nameMaps) {
    //   let pathMap: string;
    //   if (isSea()) {
    //     pathMap = path.join(__dirname, "..", "maps", `${name}.txt`);
    //   } else {
    //     const __dirname = path.dirname(fileURLToPath(import.meta.url));
    //     pathMap = path.join(__dirname, "..", "..", "maps", `${name}.txt`);
    //   }
    //   console.log(`pathMap: ${pathMap}`);
    //   const board = JSON.parse(fs.readFileSync(pathMap, "utf-8"));
    //   const boardLength = board.length;
    //   const map = this.createEmptyMap();
    //   map.size = boardLength;
    //   map.map = name;
    //   for (let i = 0; i < boardLength; i++) {
    //     for (let j = 0; j < boardLength; j++) {
    //       const cell: string = board[i][j].trim();
    //       const tank = cell.slice(1);
    //       if (cell) {
    //         if (cell === "wall") {
    //           map.isWall = true;
    //         }
    //         if (cell === "mud") {
    //           map.isMud = true;
    //         }
    //         if (cell === "ice") {
    //           map.isIce = true;
    //         }
    //         if (cell === "road") {
    //           map.isRoad = true;
    //         }
    //         if (cell === "hedg") {
    //           map.isHedg = true;
    //         }
    //         if (cell === "fire") {
    //           map.isFire = true;
    //         }
    //         if (cell === "wate") {
    //           map.isWate = true;
    //         }
    //         if (cell === "mine") {
    //           map.isMine = true;
    //         }
    //         if (cell === "tree") {
    //           map.isTree = true;
    //         }
    //         if (cell === "lwal") {
    //           map.isLwal = true;
    //         }
    //         if (tank === "P" || tank === "T") {
    //           map.isTurret = true;
    //         }
    //         if (
    //           tank === "AO" ||
    //           tank === "AC" ||
    //           tank === "CT" ||
    //           tank === "LD" ||
    //           tank === "UT" ||
    //           tank === "AB"
    //         ) {
    //           map.isSpecialPieces = true;
    //         }
    //         if (tank === "AL" || tank === "AU" || tank === "AA" || tank === "FA" || tank === "T") {
    //           map.isAirborne = true;
    //         }
    //         if (
    //           tank === "TK" ||
    //           tank === "IT" ||
    //           tank === "HD" ||
    //           tank === "AH" ||
    //           tank === "MS" ||
    //           tank === "SL" ||
    //           tank === "FT" ||
    //           tank === "ML" ||
    //           tank === "AS" ||
    //           tank === "RB" ||
    //           tank === "FB" ||
    //           tank === "GB" ||
    //           tank === "LL" ||
    //           tank === "HL" ||
    //           tank === "P"
    //         ) {
    //           map.isFunSetPlus = true;
    //         }
    //         if (
    //           tank === "RT" ||
    //           tank === "ST" ||
    //           tank === "TT" ||
    //           tank === "TH" ||
    //           tank === "AG" ||
    //           tank === "LM" ||
    //           tank === "LH" ||
    //           tank === "HH" ||
    //           tank === "RL" ||
    //           tank === "AM" ||
    //           tank === "HB" ||
    //           tank === "MS" ||
    //           tank === "B" ||
    //           tank === "R"
    //         ) {
    //           map.isFunSet = true;
    //         }
    //         if (
    //           tank === "RT" ||
    //           tank === "LT" ||
    //           tank === "MT" ||
    //           tank === "HT" ||
    //           tank === "HB" ||
    //           tank === "ST" ||
    //           tank === "TD" ||
    //           tank === "HM" ||
    //           tank === "LH"
    //         ) {
    //           map.isExtended = true;
    //         }
    //         if (tank === "LT" || tank === "MT" || tank === "HT" || tank === "TD" || tank === "HM") {
    //           map.isBasic = true;
    //         }
    //         if (tank === "SL") {
    //           map.isSmokeTank = true;
    //         }
    //         if (tank === "FT") {
    //           map.isFireTank = true;
    //         }
    //         if (tank === "ML") {
    //           map.isMineTank = true;
    //         }
    //         if (tank === "RB") {
    //           map.isBoomTank = true;
    //         }
    //         if (tank === "UT") {
    //           map.isUltraHeavyTank = true;
    //         }
    //         if (tank === "R") {
    //           map.isRepairTank = true;
    //         }
    //         if (tank === "B") {
    //           map.isBridgeTank = true;
    //         }
    //         if (tank === "TT" || tank === "RL" || tank === "UT") {
    //           map.isDoubleShot = true;
    //         }
    //         if (tank === "LL" || tank === "HL") {
    //           map.isBoat = true;
    //         }
    //         if (tank === "FB" || tank === "GB" || tank === "AB") {
    //           map.isShip = true;
    //         }
    //         if (tank === "TK" || tank === "RB") {
    //           map.isLowSilhouetteTank = true;
    //         }
    //       }
    //     }
    //   }
    //   this.maps.push(map);
    // }
  }
  private createEmptyMap(): IMap {
    return {
      map: "",
      size: -1,
      isMud: false,
      isIce: false,
      isWall: false,
      isLwal: false,
      isWate: false,
      isHedg: false,
      isTree: false,
      isRoad: false,
      isMine: false,
      isFire: false,
      isTurret: false,
      isSpecialPieces: false,
      isAirborne: false,
      isFunSetPlus: false,
      isFunSet: false,
      isExtended: false,
      isBasic: false,
      isSmokeTank: false,
      isFireTank: false,
      isMineTank: false,
      isBoomTank: false,
      isUltraHeavyTank: false,
      isRepairTank: false,
      isBridgeTank: false,
      isDoubleShot: false,
      isBoat: false,
      isShip: false,
      isLowSilhouetteTank: false,
    };
  }

  getAll() {
    return this.maps.map((m) => m.map);
  }

  getSorter(sorter: string) {
    let maps: string[] = [];

    if (sorter === "Все") {
      maps = this.getAll();
    } else if (sorter === "12") {
      maps = this.maps.filter((m) => m.size === 12).map((m) => m.map);
    } else if (sorter === "16") {
      maps = this.maps.filter((m) => m.size === 16).map((m) => m.map);
    } else if (sorter === "20") {
      maps = this.maps.filter((m) => m.size === 20).map((m) => m.map);
    } else if (sorter === "24") {
      maps = this.maps.filter((m) => m.size === 24).map((m) => m.map);
    } else if (sorter === "Стена") {
      maps = this.maps.filter((m) => m.isWall).map((m) => m.map);
    } else if (sorter === "Низкая") {
      maps = this.maps.filter((m) => m.isLwal).map((m) => m.map);
    } else if (sorter === "Кусты") {
      maps = this.maps.filter((m) => m.isHedg).map((m) => m.map);
    } else if (sorter === "Огонь") {
      maps = this.maps.filter((m) => m.isFire).map((m) => m.map);
    } else if (sorter === "Мина") {
      maps = this.maps.filter((m) => m.isMine).map((m) => m.map);
    } else if (sorter === "Вода") {
      maps = this.maps.filter((m) => m.isWate).map((m) => m.map);
    } else if (sorter === "Лед") {
      maps = this.maps.filter((m) => m.isIce).map((m) => m.map);
    } else if (sorter === "Песок") {
      maps = this.maps.filter((m) => m.isMud).map((m) => m.map);
    } else if (sorter === "Дорога") {
      maps = this.maps.filter((m) => m.isRoad).map((m) => m.map);
    } else if (sorter === "Дерево") {
      maps = this.maps.filter((m) => m.isTree).map((m) => m.map);
    } else if (sorter === "Basic") {
      maps = this.maps.filter((m) => m.isBasic).map((m) => m.map);
    } else if (sorter === "Extended") {
      maps = this.maps.filter((m) => m.isExtended).map((m) => m.map);
    } else if (sorter === "FunSet") {
      maps = this.maps.filter((m) => m.isFunSet).map((m) => m.map);
    } else if (sorter === "FunSetPlus") {
      maps = this.maps.filter((m) => m.isFunSetPlus).map((m) => m.map);
    } else if (sorter === "Airborne") {
      maps = this.maps.filter((m) => m.isAirborne).map((m) => m.map);
    } else if (sorter === "SpecialPieces") {
      maps = this.maps.filter((m) => m.isSpecialPieces).map((m) => m.map);
    } else if (sorter === "Турель") {
      maps = this.maps.filter((m) => m.isTurret).map((m) => m.map);
    } else if (sorter === "Дым") {
      maps = this.maps.filter((m) => m.isSmokeTank).map((m) => m.map);
    } else if (sorter === "Огненный") {
      maps = this.maps.filter((m) => m.isFireTank).map((m) => m.map);
    } else if (sorter === "Минер") {
      maps = this.maps.filter((m) => m.isMineTank).map((m) => m.map);
    } else if (sorter === "Бомба") {
      maps = this.maps.filter((m) => m.isBoomTank).map((m) => m.map);
    } else if (sorter === "Монстр") {
      maps = this.maps.filter((m) => m.isUltraHeavyTank).map((m) => m.map);
    } else if (sorter === "Чинилка") {
      maps = this.maps.filter((m) => m.isRepairTank).map((m) => m.map);
    } else if (sorter === "Мост") {
      maps = this.maps.filter((m) => m.isBridgeTank).map((m) => m.map);
    } else if (sorter === "2 Выстрела") {
      maps = this.maps.filter((m) => m.isDoubleShot).map((m) => m.map);
    } else if (sorter === "Лодка") {
      maps = this.maps.filter((m) => m.isBoat).map((m) => m.map);
    } else if (sorter === "Корабль") {
      maps = this.maps.filter((m) => m.isShip).map((m) => m.map);
    } else if (sorter === "Маленький") {
      maps = this.maps.filter((m) => m.isLowSilhouetteTank).map((m) => m.map);
    }

    return maps;
  }
}

export default new MapService();
