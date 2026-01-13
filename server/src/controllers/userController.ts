import { PrismaClient } from "@prisma/client";
import { Request, Response } from "express";
import { hashPassword } from "../utils/hash";

const prisma = new PrismaClient();

export async function getProfile(req: any, res: Response) {
  const userId = req.userId;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true, createdAt: true } });
  res.json(user);
}

export async function updateProfile(req: any, res: Response) {
  const userId = req.userId;
  const { name, email, password } = req.body;

  if (email) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.id !== userId) return res.status(409).json({ error: "Email already in use" });
  }

  const data: any = {};
  if (name !== undefined) data.name = name;
  if (email !== undefined) data.email = email;
  if (password !== undefined) data.password = await hashPassword(password);

  const updated = await prisma.user.update({ where: { id: userId }, data });
  res.json({ id: updated.id, email: updated.email, name: updated.name });
}

export async function deleteProfile(req: any, res: Response) {
  const userId = req.userId;
  await prisma.task.deleteMany({ where: { userId } });
  await prisma.user.delete({ where: { id: userId } });
  res.json({ ok: true });
}
