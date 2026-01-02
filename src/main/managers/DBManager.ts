import { PrismaClient } from "@prisma/client";
import { ipcMain } from "electron";

export class DBManager {

  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();

    ipcMain.handle('get-all-users', async () => {
      return this.prisma.user.findMany();
    });

    ipcMain.handle('get-all-students', async () => {
      return this.prisma.student.findMany({
        orderBy: {
          studentNumber: 'asc',
        },
      });
    });

    ipcMain.handle('create-student', async (_, data: {
      studentNumber: string;
      nameSurname: string;
      department: string;
      note?: string;
    }) => {
      return this.prisma.student.create({
        data: {
          studentNumber: data.studentNumber,
          nameSurname: data.nameSurname,
          department: data.department,
          note: data.note || 'XX',
        },
      });
    });

    ipcMain.handle('create-many-students', async (_, students: Array<{
      studentNumber: string;
      nameSurname: string;
      department: string;
      note?: string;
    }>) => {
      return this.prisma.student.createMany({
        data: students.map(s => ({
          studentNumber: s.studentNumber,
          nameSurname: s.nameSurname,
          department: s.department,
          note: s.note || 'XX',
        })),
        skipDuplicates: true,
      });
    });
  }
}