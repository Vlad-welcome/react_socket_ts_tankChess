import type { Server, Socket } from "socket.io";
import userService from "../services/userService.js";
import { Events } from "../socketEvents.js";

import { isSea } from "node:sea";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { playersGame } from "./gameController.js";

export const userController = (io: Server, socket: Socket): void => {
  console.log("Server connection");

  const { username } = socket.handshake.auth;
  const name = typeof username === "string" ? username.trim() : "";

  let existing = false;
  if (name) {
    const user = userService.getByName(name);
    if (user) {
      console.log(`Server пользователь уже существует: ${name}`);
      existing = true;
    }

    if (!existing) {
      const players = playersGame?.get(name)?.split(",");
      const enemyPlayer = players?.filter((p) => p !== name);
      if (enemyPlayer) {
        const enemy = userService.getByName(enemyPlayer[0]);
        if (enemy) {
          console.log("Server PLAYER_CONNECTED");
          io.to(enemy.socketId).emit(Events.PLAYER_CONNECTED);
        }
      }
      console.log(userService.getAll());
    }
  }

  socket.on("disconnect", () => {
    console.log("Server disconnect");

    const user = userService.getBySocket(socket.id);
    if (user) {
      const players = playersGame?.get(user!.username)?.split(",");
      const enemyPlayer = players?.filter((p) => p !== user!.username);
      if (enemyPlayer) {
        const enemy = userService.getByName(enemyPlayer[0]);
        if (enemy) {
          console.log("Server PLAYER_DISCONNECTED");
          io.to(enemy.socketId).emit(Events.PLAYER_DISCONNECTED);
        }
      }
    }

    userService.deleteBySocket(socket.id);

    const users = userService.getAll();
    console.log(users);

    const names = users.filter((u) => u.username).map((u) => u.username);
    for (const user of users) {
      io.to(user.socketId).emit(Events.USERED, { names: names });
    }
  });

  socket.on(
    Events.JOIN,
    (
      username: unknown,
      callback: (res: { success: boolean; maps: string[]; isContinue: boolean }) => void,
    ) => {
      console.log("Server Events.JOIN");
      if (typeof username !== "string") {
        callback({ success: false, maps: [], isContinue: false });
        return;
      }

      const name = username.trim();
      if (!name) {
        callback({ success: false, maps: [], isContinue: false });
        return;
      }

      const existing = userService.getByName(name);
      if (existing) {
        callback({ success: false, maps: [], isContinue: false });
        return;
      } else {
        userService.add(name, socket.id);
      }

      let maps: string[] = [];
      let pathToMaps: string;
      if (isSea()) {
        pathToMaps = path.join(__dirname, "maps");
      } else {
        const __dirname = path.dirname(fileURLToPath(import.meta.url));
        pathToMaps = path.join(__dirname, "..", "..", "maps");
      }

      maps = fs
        .readdirSync(pathToMaps)
        .filter((file) => file.endsWith(".txt") && !file.startsWith("_"))
        .map((file) => file.replace(/\.txt$/, ""));

      let game = false;
      if (playersGame.get(name)) {
        game = true;
      }

      const users = userService.getAll();
      const names = users.filter((u) => u.username).map((u) => u.username);
      for (const user of users) {
        io.to(user.socketId).emit(Events.USERED, { names: names });
      }
      callback({ success: true, maps: maps, isContinue: game });
    },
  );
};
