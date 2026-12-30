import { useState, useEffect, useRef, useMemo } from "react";
import { useMediaQuery } from "react-responsive";

import "./Game.css";
import { useGame } from "./useGame.jsx";

import { Button, Form, InputGroup } from "react-bootstrap";

import Select from "react-select";
import { ConfirmFunc } from "../../components/index.js";

export const Game = () => {
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [invitePlayer, setInvitePlayer] = useState("");

  const game = useGame(username);

  const onJoin = () => {
    if (!username.trim()) return;
    game.join((res) => setJoined(res));
  };

  const onInvite = () => {
    game.invite(invitePlayer);
  };

  const onExit = async () => {
    const ok = await ConfirmFunc("Покинуть игру?");
    if (ok) {
      game.exit();
    }
  };

  const listRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [game.history]);

  const mapOptions = useMemo(
    () => game?.maps?.map((name) => ({ value: name, label: name })),
    [game.maps],
  );

  const sorterOptions = useMemo(() => game?.sorters?.map((name) => ({ value: name, label: name })));

  const isMobile = useMediaQuery({ query: "(max-width: 767.98px)" }); //md

  //game
  if (!joined) {
    return (
      <div>
        <div className="avatar-bg"></div>
        <img className="avatar" src={`/avatar.png`} alt="" draggable={false}></img>
        <div className="d-flex flex-column align-items-center min-vh-100">
          <div className="my-auto">
            <h1 className="text-center bg-secondary rounded rounded-5 text-white">TANK CHESS</h1>
            <div className="col-9 col-md-5 col-xxl-4 mt-5 w-100">
              <InputGroup>
                <Form.Control
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && onJoin()}
                  placeholder="Ваше имя"
                />
                <Button variant="primary" onClick={onJoin}>
                  Войти
                </Button>
              </InputGroup>
            </div>
          </div>
        </div>
      </div>
    );
  } else if (game.start) {
    const letters = Array.from(
      { length: game.SIZE },
      (_, i) => String.fromCharCode(97 + i), // 97 = 'a'
    );

    // цифры: 0..SIZE-1 сверху вниз (совпадает с data-row)
    const numbers = Array.from({ length: game.SIZE }, (_, i) => i + 1);
    return (
      <div>
        <div className="avatar-bg"></div>
        <img className="avatar" src={`/avatar.png`} alt="" draggable={false}></img>

        <div className="d-flex min-vh-100 justify-content-center align-items-center">
          <div>
            <div className="d-flex flex-column flex-md-row align-items-center">
              <div className="me-0 mb-3 d-flex mb-md-0 me-md-3 flex-md-column justify-content-center align-items-center">
                {/* параметры */}
                <div
                  className="me-3 mt-2 me-md-0 mt-md-0"
                  style={{ minWidth: "21vh", maxWidth: "21vh" }}
                >
                  <div>
                    <h5
                      className="text-center bg-light rounded rounded-2 p-1"
                      style={{ border: "1px solid #9e9e9e" }}
                    >
                      Параметры
                    </h5>
                  </div>

                  <div
                    className="list-group overflow-y-auto border rounded"
                    style={{ maxHeight: "20vh" }}
                  >
                    <div className="list-group-item py-1" hidden={!game.typeObject}>
                      <span>
                        <b>- Type: {game.typeObject}</b>
                      </span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.move}>
                      <span>
                        <b>- Move: {game.move}</b>
                      </span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.armor}>
                      <span>
                        <b>- Armor:</b>
                      </span>
                      <div className="ms-3">
                        <div>--- front {game.armor.front}</div>
                        <div>--- side {game.armor.side}</div>
                        <div>--- back {game.armor.back}</div>
                      </div>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.damage}>
                      <span>
                        <b>
                          - Damage:{" "}
                          {game.damage > 10
                            ? `${Math.floor(game.damage / 10)}, ${game.damage % 10}`
                            : game.damage}
                        </b>
                      </span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.sidesShot}>
                      <span>
                        <b>- Sides: {game.sidesShot}</b>
                      </span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.distanceShot}>
                      <span>
                        <b>- Distance: {game.distanceShot}</b>
                      </span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isPush}>
                      <span>- Толкается</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isCanPush}>
                      <span>- Толкает</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isMoveWater}>
                      <span>- Плавает</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isMoveGround}>
                      <span>- Землеход</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.typeMove}>
                      <span>- {game.typeMove}</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isCutTree}>
                      <span>- Лесоруб</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isClearMine}>
                      <span>- Сапер</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isDoubleShot}>
                      <span>- 2 Выстрела</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isCrossBridge}>
                      <span>- Мостопереправа</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.shotType}>
                      <span>- Выстрел: {game.shotType}</span>
                      <span hidden={game.shotType !== "дым"}> 1-3</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isLowSilhouette}>
                      <span>- Маленький</span>
                    </div>

                    <div
                      className="list-group-item py-1"
                      hidden={game.isCanBurn === "" || game.isCanBurn}
                    >
                      <span>- Сгорает</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isMoveIce}>
                      <span>- Ледоход</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isLandLightBoat}>
                      <span>- Лодка LL</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isLandHeavyBoat}>
                      <span>- Лодка HL</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.description}>
                      <span>{game.description}</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isShotAir}>
                      <span>- ПВО</span>
                      <span hidden={!(game.isShotAir && game.isShotGround)}>: 1-3</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isShotGround}>
                      <span>- По наземным</span>
                    </div>

                    <div className="list-group-item py-1" hidden={!game.isFlying}>
                      <span>- Летает</span>
                    </div>
                  </div>
                </div>

                {/* управление */}
                <div className="d-flex mt-2 mt-md-4">
                  <div>
                    <div className="d-flex justify-content-center gap-1 mb-1">
                      <Button
                        variant="primary"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={game.moveSelected}
                      >
                        W
                      </Button>
                    </div>
                    <div className="d-flex gap-1 mb-2">
                      <Button
                        variant="primary"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={game.rotateSelectedLeft}
                      >
                        A
                      </Button>
                      <Button
                        variant="primary"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={game.moveBackSelected}
                      >
                        S
                      </Button>
                      <Button
                        variant="primary"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={game.rotateSelectedRight}
                      >
                        D
                      </Button>
                    </div>
                    <div className="d-flex justify-content-center">
                      <Button
                        variant="primary"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={game.nextTurn}
                      >
                        Enter
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="d-md-flex justify-content-between align-items-center">
                  <div className="d-flex flex-column justify-content-center align-items-center">
                    <div className="d-md-flex justify-content-between align-items-center mb-2 px-4 w-100">
                      <div className="d-flex justify-content-center align-items-center mb-2 mb-md-0">
                        <h3
                          className="mb-0 bg-light rounded rounded-2 p-1"
                          style={{ border: "1px solid #9e9e9e" }}
                        >
                          {game.selectedMap}
                        </h3>
                      </div>
                      <div className="d-flex justify-content-center align-items-center">
                        {game.isEnemyOnline ? (
                          <h3
                            className="mb-0 text-success  bg-light rounded rounded-2 p-1"
                            style={{ border: "1px solid #9e9e9e" }}
                          >
                            Онлайн
                          </h3>
                        ) : (
                          <h3
                            className="mb-0 text-danger  bg-light rounded rounded-2 p-1"
                            style={{ border: "1px solid #9e9e9e" }}
                          >
                            Офлайн
                          </h3>
                        )}
                        <h3
                          className="ms-3 mb-0 bg-light rounded rounded-2 p-1"
                          style={{ border: "1px solid #9e9e9e" }}
                        >
                          {!game.turn ? "Ожидайте" : "Ходите"}
                        </h3>
                        <div className="d-flex justify-content-center ms-3">
                          <Button variant="danger" onClick={onExit}>
                            Выйти
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="board-wrapper" style={{ "--grid-size": game.SIZE }}>
                      {/* верхний ряд */}
                      <div />
                      <div className="labels labels-col">
                        {(game.isWhite ? letters : [...letters].reverse()).map((l) => (
                          <span key={l}>{l}</span>
                        ))}
                      </div>
                      <div />

                      {/* средний ряд */}
                      <div className="labels labels-row">
                        {(game.isWhite ? numbers : [...numbers].reverse()).map((n) => (
                          <span key={n}>{n}</span>
                        ))}
                      </div>

                      <div
                        className="chess-board"
                        style={{
                          transform: !game.isWhite ? "rotate(180deg)" : "",
                          filter: !game.isEnemyOnline || !game.connected ? "brightness(0.3)" : "",
                        }}
                      >
                        {game.cells}
                      </div>

                      {/* средний ряд */}
                      <div className="labels labels-row">
                        {(game.isWhite ? numbers : [...numbers].reverse()).map((n) => (
                          <span key={n}>{n}</span>
                        ))}
                      </div>

                      {/* нижний ряд */}
                      <div />
                      <div className="labels labels-col">
                        {(game.isWhite ? letters : [...letters].reverse()).map((l) => (
                          <span key={l}>{l}</span>
                        ))}
                      </div>
                      <div />
                    </div>
                  </div>

                  <div className="px-5 px-md-3 d-flex justify-content-center align-items-center">
                    <div
                      ref={listRef}
                      className="mt-2 history-list w-100"
                      hidden={game?.history?.length <= 0}
                    >
                      {game.history?.map((item, index) => (
                        <div key={index} className="history-item">
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } else {
    return (
      <div>
        <div className="avatar-bg"></div>
        <img className="avatar" src={`/avatar.png`} alt="" draggable={false}></img>

        <div className="d-flex justify-content-center align-items-center min-vh-100">
          <div className="col-10 col-md-5 col-xxl-4">
            <div className="d-flex flex-column flex-md-row align-items-center justify-content-center">
              <div className="me-0 mb-2 me-md-3 mb-md-0">
                <div>
                  <h4
                    className="text-center bg-light rounded rounded-2 p-1"
                    style={{ border: "1px solid #9e9e9e" }}
                  >
                    Онлайн
                  </h4>
                </div>

                <div
                  className="list-group overflow-y-auto border rounded"
                  hidden={!game.names}
                  style={{ maxHeight: "10vh" }}
                >
                  {game?.names?.map((name, i) => (
                    <div key={i} className="list-group-item py-0">
                      <span>
                        <b>{name}</b>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex-grow-1 w-100">
                <InputGroup>
                  <Form.Control
                    type="text"
                    value={invitePlayer}
                    onChange={(e) => setInvitePlayer(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && onInvite()}
                    placeholder="Имя игрока"
                  />
                  <Button variant="primary" onClick={onInvite} size={isMobile ? "sm" : undefined}>
                    Пригласить
                  </Button>
                  <Button
                    variant="success"
                    onClick={game.continueGame}
                    disabled={!game.isContinue}
                    size={isMobile ? "sm" : undefined}
                  >
                    Продолжить
                  </Button>
                </InputGroup>

                <InputGroup className="mt-2 d-flex justify-content-center align-items-center">
                  <h5
                    className="me-3 mb-0 bg-light rounded rounded-2 p-1"
                    style={{ border: "1px solid #9e9e9e" }}
                  >
                    Сторона:
                  </h5>
                  <select
                    className="form-select"
                    value={game.isWhite}
                    onChange={(e) => game.setIsWhite(e.target.value === "true")}
                  >
                    <option value="" disabled>
                      Выберите...
                    </option>
                    <option key="white" value={true}>
                      Белая
                    </option>
                    <option key="black" value={false}>
                      Черная
                    </option>
                  </select>
                </InputGroup>
              </div>
            </div>

            <div className="mt-2">
              <div className="d-flex">
                <Select
                  className="me-2 flex-grow-1"
                  options={mapOptions}
                  value={
                    game.selectedMap ? { value: game.selectedMap, label: game.selectedMap } : null
                  }
                  onChange={(opt) => game.setSelectedMap(opt?.value ?? null)}
                  placeholder="Выберите..."
                  isSearchable={true}
                  maxMenuHeight={290}
                  menuPlacement="auto"
                  noOptionsMessage={() => "Нет карт"}
                />

                <Select
                  className="col-4 col-md-3"
                  options={sorterOptions}
                  value={game.sorterMap ? { value: game.sorterMap, label: game.sorterMap } : null}
                  onChange={(opt) => game.onChangeSorterMap(opt?.value ?? null)}
                  isSearchable={false}
                  maxMenuHeight={290}
                  menuPlacement="auto"
                />
              </div>

              <img
                hidden={!game.selectedMap}
                src={`/maps/${game.selectedMap}.png`}
                alt=""
                className="img-fluid rounded w-100 object-fit-cover mt-1"
                draggable={false}
                loading="eager"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }
};
