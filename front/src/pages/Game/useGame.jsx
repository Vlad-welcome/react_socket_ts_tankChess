import { Events } from "../../socketEvents.js";
import { useState, useEffect, useCallback } from "react";
import { ConfirmFunc } from "../../components/index.js";
import { io } from "socket.io-client";

export function useGame(username) {
  const [connected, setConnected] = useState(false);
  const [isContinue, setIsContinue] = useState(false);
  const [enemyPlayer, setEnemyPlayer] = useState(-1);
  const [start, setStart] = useState(false);
  const [socket, setSocket] = useState(null);
  const [names, setNames] = useState(null);

  useEffect(() => {
    if (!socket) return;

    const onConnect = () => {
      setConnected(true);
      console.log("connect");
    };
    const onDisconnect = () => {
      setConnected(false);
      console.log("disconnect");
    };
    const onInvited = async (response) => {
      console.log(`invited: ${response.enemyPlayer}`);
      document.title = "Приглашение";

      const text = response.text
        ? response.text
        : `Вас приглашает в игру: ${response.enemyPlayer}. Принять?`;
      const ok = await ConfirmFunc(text);
      if (ok) {
        const urls = Object.values(response.typeTanks)
          .map((t) => t.img)
          .filter(Boolean);
        await preloadImages(urls);

        document.title = response.turn ? "Ходите" : "Ожидайте";
        setPlayer(response.player);
        setEnemyPlayer(response.enemyPlayer);
        setTurn(response.turn);
        setIsWhite(response.isWhite);

        socket.emit(Events.GAME_START, response.enemyPlayer, response.map, !response.isWhite);
        setStart(true);
        setSIZE(response.size);
        setTypeTanks(response.typeTanks);
        setBoard(response.board);
        setHistory(response.history);
        setSelectedMap(response.map);

        setIsEnemyOnline(true);
      } else {
        document.title = "front";
      }
    };
    const onGameStarted = async (response) => {
      const urls = Object.values(response.typeTanks)
        .map((t) => t.img)
        .filter(Boolean);
      await preloadImages(urls);

      document.title = response.turn ? "Ходите" : "Ожидайте";
      setPlayer(response.player);
      setTurn(response.turn);
      setIsWhite(response.isWhite);

      console.log(`started: ${response.enemyPlayer}`);
      setStart(true);
      setEnemyPlayer(response.enemyPlayer);
      setSIZE(response.size);
      setTypeTanks(response.typeTanks);
      setBoard(response.board);
      setHistory(response.history);
      setSelectedMap(response.map);

      setIsEnemyOnline(true);
    };
    const onNextTurned = async (response) => {
      console.log("turned");
      setTurn(response.turn);
      setBoard(response.board);
      setHistory(response.history);
      document.title = response.turn ? "Ходите" : "Ожидайте";

      if (response.end) {
        if (response.win) {
          console.log("win");
          await ConfirmFunc("Победа", "Ок", false);
        } else {
          console.log("Defeat");
          await ConfirmFunc("Поражение", "Ок", false);
        }
        endGame();
      }
    };
    const onExited = async (response) => {
      if (response.text) {
        await ConfirmFunc(response.text, "Ок", false);
      }
      endGame();
    };
    const onShoted = async (response) => {
      console.log("shoted");

      setTurn(response.turn);
      setBoard(response.board);
      setHistory(response.history);
      document.title = response.turn ? "Ходите" : "Ожидайте";

      if (response.end) {
        if (response.win) {
          console.log("win");
          await ConfirmFunc("Победа", "Ок", false);
        } else {
          console.log("Defeat");
          await ConfirmFunc("Поражение", "Ок", false);
        }
        endGame();
      }
    };
    const onEnemyMoved = async (response) => {
      console.log("ENEMY_MOVED");
      if (response.board?.length > 0) {
        setBoard(response.board);
        setHistory(response.history);

        if (response.end) {
          if (response.win) {
            console.log("win");
            await ConfirmFunc("Победа", "Ок", false);
          } else {
            console.log("Defeat");
            await ConfirmFunc("Поражение", "Ок", false);
          }
          endGame();
        }
      }
    };
    const onUsered = async (response) => {
      console.log("usered");
      setNames(response.names);
    };
    const onPlayerDisconnected = () => {
      setIsEnemyOnline(false);
    };
    const onPlayerConnected = () => {
      setIsEnemyOnline(true);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on(Events.INVITED, onInvited);
    socket.on(Events.GAME_STARTED, onGameStarted);
    socket.on(Events.NEXT_TURNED, onNextTurned);
    socket.on(Events.EXITED, onExited);
    socket.on(Events.SHOTED, onShoted);
    socket.on(Events.ENEMY_MOVED, onEnemyMoved);
    socket.on(Events.USERED, onUsered);
    socket.on(Events.PLAYER_DISCONNECTED, onPlayerDisconnected);
    socket.on(Events.PLAYER_CONNECTED, onPlayerConnected);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off(Events.INVITED, onInvited);
      socket.off(Events.GAME_STARTED, onGameStarted);
      socket.off(Events.NEXT_TURNED, onNextTurned);
      socket.off(Events.EXITED, onExited);
      socket.off(Events.SHOTED, onShoted);
      socket.off(Events.ENEMY_MOVED, onEnemyMoved);
      socket.off(Events.USERED, onUsered);
      socket.off(Events.PLAYER_DISCONNECTED, onPlayerDisconnected);
      socket.off(Events.PLAYER_CONNECTED, onPlayerConnected);
    };
  }, [socket]);

  const join = (onResult) => {
    socket?.disconnect();
    console.log("join", username);

    let api = "";
    if (import.meta.env.PROD) {
      api = import.meta.env.VITE_FRONT_API_PROD;
    } else {
      api = import.meta.env.VITE_FRONT_API;
    }
    console.log(`api: ${api}`);
    const s = io(api, {
      autoConnect: false,
      withCredentials: true,
      auth: { username: username },
      reconnection: true,
      reconnectionAttempts: Infinity,
      transports: ["websocket"],
      upgrade: false,
    });

    setSocket(s);

    s.on("connect", () => {
      s.emit(Events.JOIN, username, async (response) => {
        if (response.success) {
          console.log("connect -> join");
          onResult(true);
          setMaps(response.maps);
          if (!selectedMap) {
            setSelectedMap(response?.maps?.length > 0 ? response?.maps[0] : null);
          }
          setIsContinue(response.isContinue);
          console.log("continue: ", response.isContinue);
        } else {
          s.disconnect();
          onResult(false);
          await ConfirmFunc("Пользователь с таким именем уже существует", "Ок", false);
        }
      });
    });
    s.connect();
  };

  const invite = async (invitePlayer) => {
    console.log("invite");
    const name = invitePlayer?.trim();
    if (!name) {
      await ConfirmFunc("Пользователь не в сети", "Ок", false);
      return;
    }
    socket.emit(Events.INVITE, name, selectedMap, isWhite, async (response) => {
      if (!response.success) {
        await ConfirmFunc("Пользователь не в сети", "Ок", false);
      } else {
        await ConfirmFunc("Ожидайте ответа", "Ок", false);
      }
    });
  };

  const exit = () => {
    endGame();

    socket.emit(Events.EXIT, enemyPlayer);
  };

  const nextTurn = () => {
    if (!selected) return;
    if (!turn) return;
    console.log("nextTurn");

    socket.emit(Events.NEXT_TURN, enemyPlayer, async (response) => {
      if (!response.success) {
        setTurn(!response.success);
        document.title = !response.success ? "Ходите" : "Ожидайте";
      } else {
        document.title = !response.success ? "Ходите" : "Ожидайте";
        setHistory(response.history);
        setTurn(!response.success);
        setBoard(response.board);
        setSelected(null);
        setHighlighted(null);
        setParams();

        if (response.end) {
          if (response.win) {
            console.log("win");
            await ConfirmFunc("Победа", "Ок", false);
          } else {
            console.log("Defeat");
            await ConfirmFunc("Поражение", "Ок", false);
          }
          endGame();
        }
      }
    });
  };

  const continueGame = () => {
    console.log("continueGame");

    socket.emit(Events.CONTINUE_GAME, async (response) => {
      if (!response.success) {
        await ConfirmFunc("Пользователь не в сети", "Ок", false);
      } else {
        await ConfirmFunc("Ожидайте ответа", "Ок", false);
      }
    });
  };

  const endGame = () => {
    document.title = "front";

    console.log("endGame");
    setStart(false);
    setEnemyPlayer(-1);

    setSelected(null);
    setParamSelected(null);
    setTurn(false);
    setHighlighted(new Set());
    setBoard(null);
    setIsContinue(false);

    setSorterMap("Все");

    setParams();
  };

  const shot = (shoted) => {
    if (!turn) return;
    console.log("shot");

    socket.emit(Events.SHOT, enemyPlayer, shoted, async (response) => {
      if (response.success) {
        if (turn !== response.turn) {
          setSelected(null);
          setParams();
        } else {
          setMove(response.move);
        }

        setTurn(response.turn);
        document.title = response.turn ? "Ходите" : "Ожидайте";

        setBoard(response.board);
        setHistory(response.history);
        setHighlighted(new Set(response.highlighted));

        if (response.end) {
          if (response.win) {
            console.log("Win");
            await ConfirmFunc("Победа", "Ок", false);
          } else {
            console.log("Defeat");
            await ConfirmFunc("Поражение", "Ок", false);
          }
          endGame();
        }
      }
    });
  };

  const onChangeSorterMap = (sorter) => {
    socket.emit(Events.FILTER_MAP, sorter, async (response) => {
      if (response.success) {
        setSorterMap(sorter);
        setMaps(response.maps);
      }
    });
  };

  //GAME
  const [isEnemyOnline, setIsEnemyOnline] = useState(false);

  const [player, setPlayer] = useState(-1);
  const [turn, setTurn] = useState(false);
  const [isWhite, setIsWhite] = useState(true);

  const [paramSelected, setParamSelected] = useState(null);

  const [selected, setSelected] = useState(null);
  const [board, setBoard] = useState(null);
  const [highlighted, setHighlighted] = useState(() => new Set());

  const [SIZE, setSIZE] = useState(-1);
  const [typeTanks, setTypeTanks] = useState(null);

  const [typeObject, setTypeObject] = useState("");
  const [move, setMove] = useState("");
  const [armor, setArmor] = useState("");
  const [damage, setDamage] = useState("");
  const [isPush, setIsPush] = useState("");
  const [isMoveWater, setIsMoveWater] = useState("");
  const [isCutTree, setIsCutTree] = useState("");
  const [isClearMine, setIsClearMine] = useState("");
  const [isDoubleShot, setIsDoubleShot] = useState("");
  const [isCrossBridge, setIsCrossBridge] = useState("");
  const [isCanPush, setIsCanPush] = useState("");
  const [sidesShot, setSidesShot] = useState("");
  const [distanceShot, setDistanceShot] = useState("");
  const [shotType, setShotType] = useState("");
  const [isLowSilhouette, setIsLowSilhouette] = useState("");
  const [isCanBurn, setIsCanBurn] = useState("");
  const [isMoveIce, setIsMoveIce] = useState("");
  const [isMoveGround, setIsMoveGround] = useState("");
  const [typeMove, setTypeMove] = useState("");
  const [isLandLightBoat, setIsLandLightBoat] = useState("");
  const [isLandHeavyBoat, setIsLandHeavyBoat] = useState("");
  const [description, setDescription] = useState("");
  const [isFlying, setIsFlying] = useState("");
  const [isShotAir, setIsShotAir] = useState("");
  const [isShotGround, setIsShotGround] = useState("");

  const [history, setHistory] = useState();

  const [maps, setMaps] = useState(null);
  const [selectedMap, setSelectedMap] = useState(null);
  const [sorterMap, setSorterMap] = useState("Все");

  const sorters = [
    "Все",
    "12",
    "16",
    "20",
    "24",
    "Стена",
    "Низкая",
    "Кусты",
    "Огонь",
    "Мина",
    "Вода",
    "Лед",
    "Песок",
    "Дорога",
    "Дерево",
    "Basic",
    "Extended",
    "FunSet",
    "FunSetPlus",
    "Airborne",
    "SpecialPieces",
    "Турель",
    "Дым",
    "Огненный",
    "Минер",
    "Бомба",
    "Монстр",
    "Чинилка",
    "Мост",
    "Лодка",
    "Корабль",
    "Маленький",
    "2 Выстрела",
  ];

  //Поворот на 45
  const rotateSelectedLeft = useCallback(async () => {
    if (!turn) return;
    if (!selected || move <= 0) return;
    console.log("rotateSelected");

    socket.emit(Events.TANK_ROTATE, enemyPlayer, -1, async (response) => {
      if (response.success) {
        setBoard(response.board);
        setSelected(response.selected);
        setHighlighted(new Set(response.highlighted));
        setMove(response.move);

        if (response.move < 0 || !response.selected) {
          setParams();
        } else {
          const row = response.selected.row;
          const col = response.selected.col;

          let t = response.board[row][col].object;
          if (t?.[0] || t?.[1] || t?.[2]) {
            if (t?.[2]) {
              setParams(t[2], null, t[2].type, null, response.move);
            } else if (t?.[0]) {
              setParams(t[0], t[1], t[0].type, null, response.move);
            } else {
              setParams(t[1], null, t[1].type, null, response.move);
            }
          }
        }

        if (response.end) {
          if (response.win) {
            console.log("win");
            await ConfirmFunc("Победа", "Ок", false);
          } else {
            console.log("Defeat");
            await ConfirmFunc("Поражение", "Ок", false);
          }
          endGame();
        }
      }
    });
  }, [selected, board, move]);

  const rotateSelectedRight = useCallback(async () => {
    if (!turn) return;
    if (!selected || move <= 0) return;

    console.log("rotateSelected");

    socket.emit(Events.TANK_ROTATE, enemyPlayer, 1, async (response) => {
      if (response.success) {
        setBoard(response.board);
        setSelected(response.selected);
        setHighlighted(new Set(response.highlighted));
        setMove(response.move);

        if (response.move < 0 || !response.selected) {
          setParams();
        } else {
          const row = response.selected.row;
          const col = response.selected.col;

          let t = response.board[row][col].object;
          if (t?.[0] || t?.[1] || t?.[2]) {
            if (t?.[2]) {
              setParams(t[2], null, t[2].type, null, response.move);
            } else if (t?.[0]) {
              setParams(t[0], t[1], t[0].type, null, response.move);
            } else {
              setParams(t[1], null, t[1].type, null, response.move);
            }
          }
        }

        if (response.end) {
          if (response.win) {
            console.log("win");
            await ConfirmFunc("Победа", "Ок", false);
          } else {
            console.log("Defeat");
            await ConfirmFunc("Поражение", "Ок", false);
          }
          endGame();
        }
      }
    });
  }, [selected, board, move]);

  // передний ход
  const moveSelected = useCallback(async () => {
    if (!turn) return;
    if (!selected || move <= 0) return;
    console.log("moveSelected");

    socket.emit(Events.MOVE_FORWARD, enemyPlayer, async (response) => {
      if (response.success) {
        setBoard(response.board);
        setSelected(response.selected);
        setHighlighted(new Set(response.highlighted));
        setMove(response.move);

        if (response.move < 0 || !response.selected) {
          setParams();
        } else {
          const row = response.selected.row;
          const col = response.selected.col;

          let t = response.board[row][col].object;
          if (t?.[0] || t?.[1] || t?.[2]) {
            if (t?.[2]) {
              setParams(t[2], null, t[2].type, null, response.move);
            } else if (t?.[0]) {
              setParams(t[0], t[1], t[0].type, null, response.move);
            } else {
              setParams(t[1], null, t[1].type, null, response.move);
            }
          }
        }

        if (response.end) {
          if (response.win) {
            console.log("win");
            await ConfirmFunc("Победа", "Ок", false);
          } else {
            console.log("Defeat");
            await ConfirmFunc("Поражение", "Ок", false);
          }
          endGame();
        }
      }
    });
  }, [selected, board, move]);

  // задний ход
  const moveBackSelected = useCallback(async () => {
    if (!turn) return;
    if (!selected || move <= 0) return;

    console.log("moveBackSelected");

    socket.emit(Events.MOVE_BACK, enemyPlayer, async (response) => {
      if (response.success) {
        setBoard(response.board);
        setSelected(response.selected);
        setHighlighted(new Set(response.highlighted));
        setMove(response.move);

        if (response.move < 0 || !response.selected) {
          setParams();
        } else {
          const row = response.selected.row;
          const col = response.selected.col;

          let t = response.board[row][col].object;
          if (t?.[0] || t?.[1] || t?.[2]) {
            if (t?.[2]) {
              setParams(t[2], null, t[2].type, null, response.move);
            } else if (t?.[0]) {
              setParams(t[0], t[1], t[0].type, null, response.move);
            } else {
              setParams(t[1], null, t[1].type, null, response.move);
            }
          }
        }

        if (response.end) {
          if (response.win) {
            console.log("win");
            await ConfirmFunc("Победа", "Ок", false);
          } else {
            console.log("Defeat");
            await ConfirmFunc("Поражение", "Ок", false);
          }
          endGame();
        }
      }
    });
  }, [selected, board, move]);

  // A / D / W / S / Enter
  useEffect(() => {
    if (!selected) return;
    if (!turn) return;

    const onKeyDown = (e) => {
      if (e.code === "KeyA" || e.code === "ArrowLeft") {
        e.preventDefault();
        rotateSelectedLeft();
      } else if (e.code === "KeyD" || e.code === "ArrowRight") {
        e.preventDefault();
        rotateSelectedRight();
      } else if (e.code === "KeyW" || e.code === "ArrowUp") {
        e.preventDefault();
        moveSelected();
      } else if (e.code === "KeyS" || e.code === "ArrowDown") {
        e.preventDefault();
        moveBackSelected();
      } else if (e.key === "Enter") {
        e.preventDefault();
        nextTurn();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected, rotateSelectedLeft, rotateSelectedRight, moveSelected, moveBackSelected]);

  // клик по танку — выбрать; клик по пустой клетке — снять выбор
  const handleCellClick = (row, col) => {
    console.log("LEFT_CLICK");
    if (
      selected &&
      board[row][col]?.object?.player !== player &&
      highlighted.has(`${row},${col}`)
    ) {
      if (turn) {
        shot({ row, col });
      }
    } else {
      socket.emit(Events.LEFT_CLICK, { row, col }, player, enemyPlayer, (response) => {
        if (response.success) {
          if (response.board?.length > 0) {
            setBoard(response.board);
          }
          setSelected(response.selected);
          if (!response.selected) {
            if (response.paramSelected) {
              let t = board[row][col].object;
              if (!(t?.[0] || t?.[1] || t?.[2])) {
                t = board[row][col].effect;
                setParams(t, null, t.type, response.paramSelected);
              } else {
                const isMud = board[row][col]?.effect?.type === "mud";
                const isRoad = board[row][col]?.effect?.type === "road";
                if (t?.[2]) {
                  setParams(t[2], null, t[2].type, response.paramSelected, -1, isMud, isRoad);
                } else if (t?.[0]) {
                  setParams(t[0], t[1], t[0].type, response.paramSelected, -1, isMud, isRoad);
                } else {
                  setParams(t[1], null, t[1].type, response.paramSelected, -1, isMud, isRoad);
                }
              }
            } else {
              setParams();
            }
          } else {
            let t = board[row][col]?.object;
            if (!(t?.[0] || t?.[1] || t?.[2])) {
              t = board[row][col].effect;
              setParams(t, null, t.type, null, response.move);
            } else {
              const isRoad = board[row][col]?.effect?.type === "road";
              if (t?.[2]) {
                setParams(t[2], null, t[2].type, null, response.move, false, isRoad);
              } else if (t?.[0]) {
                setParams(t[0], t[1], t[0].type, null, response.move, false, isRoad);
              } else {
                setParams(t[1], null, t[1].type, null, response.move, false, isRoad);
              }
            }
          }
          setHighlighted(new Set(response.highlighted));
          setHistory(response.history);
        }
      });
    }
  };

  const handleCellRightClick = (row, col) => {
    if (selected && turn) {
      if (highlighted.has(`${row},${col}`)) {
        shot({ row, col });
      }
    }
  };

  function preloadImages(urls) {
    return Promise.all(
      urls.map(
        (url) =>
          new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = url;
          }),
      ),
    );
  }

  function setParams(
    tank,
    boat = null,
    type = "",
    enemyParams = null,
    paramMove = -1,
    isMud = false,
    isRoad = false,
  ) {
    if (!type) {
      setTypeObject("");
      setMove("");
      setArmor("");
      setDamage("");
      setIsPush("");
      setIsMoveWater("");
      setIsCutTree("");
      setIsClearMine("");
      setIsDoubleShot("");
      setIsCrossBridge("");
      setIsCanPush("");
      setSidesShot("");
      setDistanceShot("");
      setShotType("");
      setIsLowSilhouette("");
      setIsCanBurn("");
      setIsMoveIce("");
      setIsMoveGround("");
      setTypeMove("");
      setIsLandLightBoat("");
      setIsLandHeavyBoat("");
      setParamSelected(null);
      setDescription("");
      setIsFlying("");
      setIsShotAir("");
      setIsShotGround("");
    } else {
      console.log("type: ", type);

      if (type === "mud") {
        setTypeObject(type);
        setDescription("Моментальная остановка. Следующий ход только 1 движение");
      } else if (type === "ice") {
        setTypeObject(type);
        setDescription("Может провалиться, растопиться");
      } else if (type === "road") {
        setTypeObject(type);
        setDescription("Если все хода происходят по дороге, + 1 движение");
      } else if (type === "hedg") {
        if (tank.isFire) {
          setTypeObject("fire");
          setDescription(
            "Закрывает обзор стрельбы, можно проехать насквозь сразу, накладывает поджег",
          );
        } else {
          setTypeObject(type);
          setDescription("Закрывает обзор стрельбы, можно проехать насквозь. Можно поджечь");
        }
      } else if (type === "wate") {
        setTypeObject(type);
        setDescription("Трупы падают на дно, не мешают проезду, прострелу");
      } else if (type === "smok") {
        setTypeObject(type);
        setDescription("Закрывает обзор стрельбы. При проезде насквозь, исчезает");
      } else if (type === "mine") {
        setTypeObject(type);
        setDescription("Подрыв танка");
      } else if (type === "tree") {
        setTypeObject(type);
        setDescription(
          "Закрывает обзор стрельбы. Лесоруб может разрушить. При разрушении моментальная остановка",
        );
      } else if (type === "lwal") {
        setTypeObject(type);
        setDescription("Закрывает обзор стрельбы танков с маленьким силуэтом");
      } else if (type === "wall") {
        setTypeObject(type);
        setDescription("Закрывает обзор стрельбы танков");
      } else {
        if (typeTanks[type]?.moves || typeTanks[type]?.damage) {
          setParamSelected(enemyParams);
          setTypeObject(type.slice(1));
        } else {
          setParamSelected(null);
          setTypeObject("");
        }
        setDescription("");
      }

      if (paramMove === -1) {
        if (boat) {
          setMove(typeTanks[boat.type]?.moves ?? "");
        } else {
          if (isRoad || tank.isRoad) {
            setMove(typeTanks[type]?.moves ? `${typeTanks[type]?.moves} + 1` : "");
          } else if (isMud) {
            setMove(1);
          } else {
            setMove(typeTanks[type]?.moves ?? "");
          }
        }
      } else {
        if (isRoad || tank.isRoad) {
          if (paramMove === 0) {
            setMove("");
          } else {
            setMove(`${paramMove - 1} + 1`);
          }
        } else {
          setMove(paramMove);
        }
      }

      if (boat) {
        setArmor(typeTanks[boat.type]?.armor ?? "");
      } else {
        setArmor(typeTanks[type]?.armor ?? "");
      }
      setDamage(typeTanks[type]?.damage ?? "");
      setIsPush(typeTanks[type]?.isPush ?? "");
      setIsMoveWater(typeTanks[type]?.isMoveWater ?? "");
      setIsCutTree(typeTanks[type]?.isCutTree ?? "");
      setIsClearMine(typeTanks[type]?.isClearMine ?? "");
      setIsDoubleShot(typeTanks[type]?.isDoubleShot ?? "");
      setIsCrossBridge(typeTanks[type]?.isCrossBridge ?? "");
      setIsCanPush(typeTanks[type]?.isCanPush ?? "");
      setSidesShot(typeTanks[type]?.shot?.sides ?? "");
      setDistanceShot(
        typeTanks[type]?.shot?.max > 0
          ? `${typeTanks[type]?.shot?.min} - ${typeTanks[type]?.shot?.max}`
          : "",
      );

      setShotType(
        typeTanks[type]?.shot?.type === "tank"
          ? "прямо"
          : typeTanks[type]?.shot?.type === "arta"
            ? "навес"
            : typeTanks[type]?.shot?.type === "repair"
              ? "чинит"
              : typeTanks[type]?.shot?.type === "fire"
                ? "огонь"
                : typeTanks[type]?.shot?.type === "smoke"
                  ? "дым"
                  : typeTanks[type]?.shot?.type === "mine"
                    ? "мина"
                    : typeTanks[type]?.shot?.type === "boom"
                      ? "взрыв"
                      : typeTanks[type]?.shot?.type === "squad"
                        ? "круговая"
                        : "",
      );
      setIsLowSilhouette(typeTanks[type]?.isLowSilhouette ?? "");
      setIsCanBurn(typeTanks[type]?.isCanBurn ?? "");
      setIsMoveIce(typeTanks[type]?.isMoveIce ?? "");
      setIsMoveGround(typeTanks[type]?.isMoveGround ?? "");
      setTypeMove(
        typeTanks[type]?.typeMove === "track"
          ? "Гусеничный"
          : typeTanks[type]?.typeMove === "wheel"
            ? "Колесный"
            : "",
      );
      setIsLandLightBoat(typeTanks[type]?.isLandLightBoat ?? "");
      setIsLandHeavyBoat(typeTanks[type]?.isLandHeavyBoat ?? "");
      setIsShotAir(typeTanks[type]?.isShotAir ?? "");
      setIsFlying(tank.isFlying);
      setIsShotGround(typeTanks[type]?.isShotGround ?? "");
    }
  }

  const cells = [];
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const isLight = (row + col) % 2 === 0;
      const objects = board?.[row]?.[col]?.object ?? null;
      const object = objects ? objects[0] : null;

      const effect = board?.[row]?.[col]?.effect ?? null;
      const isSelected = selected && selected.row === row && selected.col === col;
      const isHighlighted = highlighted?.has(`${row},${col}`);
      const isAlly =
        (object?.player === player && object?.isAlive) ||
        (!object && effect?.player === player && effect?.isAlive);
      const isDeadAlly =
        object && object?.rotate >= 0 && !object?.isAlive && object?.player === player;
      const isDeadEnemy =
        object && object?.rotate >= 0 && !object?.isAlive && object?.player !== player;
      const isEnemySelected =
        paramSelected && paramSelected.row === row && paramSelected.col === col;

      const isFire = object && object?.isFire;

      const object2 = objects ? objects[1] : null;
      const isAlly2 = object2?.player === player && object2?.isAlive;

      const object3 = objects ? objects[2] : null;
      const isAlly3 = object3?.player === player && object3?.isAlive;

      const isBridgeWate = effect && effect.type === "bridge" ? true : false;
      cells.push(
        <div
          key={`${row}-${col}`}
          className={[
            "cell",
            isLight ? "light" : "dark",
            isSelected && "selected",
            isEnemySelected && "selected",
            isHighlighted && "highlight",
            isAlly && !isSelected && turn && "ally",
            isAlly2 && !isSelected && turn && "ally",
            isAlly3 && !isSelected && turn && "ally",
            isDeadAlly && "deadAlly",
            isDeadEnemy && "deadEnemy",
          ]
            .filter(Boolean)
            .join(" ")}
          data-row={row}
          data-col={col}
          onClick={() => handleCellClick(row, col)}
          onContextMenu={(e) => {
            e.preventDefault();
            handleCellRightClick(row, col);
          }}
        >
          {object && typeTanks?.[object.type]?.img && (
            <img
              src={typeTanks[object.type].img}
              alt=""
              className={[
                "overlay-img",
                isFire && "fire",
                isDeadAlly && "dead",
                isDeadEnemy && "dead",
              ]
                .filter(Boolean)
                .join(" ")}
              draggable={false}
              loading="eager"
              style={{
                transform: `rotate(${object?.rotate || 0}deg)`,
                "--img-size":
                  SIZE === 12 ? "7.1vh" : SIZE === 16 ? "5.4vh" : SIZE === 20 ? "4.4vh" : "3.6vh",
              }}
            />
          )}

          {object2 && typeTanks?.[object2.type]?.img && (
            <img
              src={typeTanks[object2.type].img}
              alt=""
              className={["overlay-img boat"].filter(Boolean).join(" ")}
              draggable={false}
              loading="eager"
              style={{
                transform: `rotate(${object2?.rotate || 0}deg)`,
                "--img-size":
                  SIZE === 12 ? "7.1vh" : SIZE === 16 ? "5.4vh" : SIZE === 20 ? "4.4vh" : "3.6vh",
              }}
            />
          )}

          {object3 && typeTanks?.[object3.type]?.img && (
            <div>
              <img
                src={typeTanks[object3.type].img}
                alt=""
                className={["overlay-img air"].filter(Boolean).join(" ")}
                draggable={false}
                loading="eager"
                style={{
                  transform: `rotate(${object3?.rotate || 0}deg)`,
                  "--img-size":
                    SIZE === 12 ? "7.1vh" : SIZE === 16 ? "5.4vh" : SIZE === 20 ? "4.4vh" : "3.6vh",
                }}
              />
              <div className="polygon"></div>
            </div>
          )}

          {effect && typeTanks?.[effect.type]?.img && (
            <img
              src={effect?.isFire ? "/sprites/hedg_fire.png" : typeTanks[effect.type].img}
              alt=""
              className="overlay-img effect"
              draggable={false}
              loading="eager"
              style={{
                transform: `rotate(${effect?.rotate || 0}deg)`,
                "--img-size":
                  SIZE === 12 ? "7.1vh" : SIZE === 16 ? "5.4vh" : SIZE === 20 ? "4.4vh" : "3.6vh",
              }}
            />
          )}

          {isBridgeWate && (
            <img
              src={typeTanks["wate"].img}
              alt=""
              className="overlay-img boatWater"
              draggable={false}
              loading="eager"
              style={{
                transform: `rotate(${0}deg)`,
                "--img-size":
                  SIZE === 12 ? "7.1vh" : SIZE === 16 ? "5.4vh" : SIZE === 20 ? "4.4vh" : "3.6vh",
              }}
            />
          )}
        </div>,
      );
    }
  }

  return {
    connected,
    join,
    invite,
    exit,
    start,
    cells,
    turn,
    move,
    armor,
    damage,
    SIZE,
    rotateSelectedLeft,
    rotateSelectedRight,
    moveSelected,
    moveBackSelected,
    nextTurn,
    history,
    maps,
    setSelectedMap,
    selectedMap,
    isContinue,
    continueGame,
    isPush,
    isMoveWater,
    isCutTree,
    isClearMine,
    isDoubleShot,
    isCrossBridge,
    isCanPush,
    sidesShot,
    distanceShot,
    shotType,
    isLowSilhouette,
    isCanBurn,
    isMoveIce,
    isMoveGround,
    typeMove,
    isLandLightBoat,
    isLandHeavyBoat,
    names,
    typeObject,
    setIsWhite,
    isWhite,
    isEnemyOnline,
    sorterMap,
    setSorterMap,
    description,
    isShotAir,
    isFlying,
    isShotGround,
    onChangeSorterMap,
    sorters,
  };
}
