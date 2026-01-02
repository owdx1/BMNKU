import { PrismaClient } from "@prisma/client";
import { ipcMain } from "electron";

export class DBManager {

  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();

    ipcMain.handle('get-all-users', async () => {
      return this.prisma.user.findMany();
    });
  }
}