import { PrismaClient } from "@prisma/client";
import { Request, Response } from "express";

const prisma = new PrismaClient();
const ALLOWED_STATUSES = ["PENDING", "IN_PROGRESS", "COMPLETED"];

function isValidDate(value: any) {
  if (!value) return false;
  const t = Date.parse(value);
  return !Number.isNaN(t);
}

export async function createTask(req: any, res: Response) {
  const userId = req.userId;
  const { title, description, status, dueDate } = req.body;
  if (!title) return res.status(400).json({ error: "title required" });
  if (status && !ALLOWED_STATUSES.includes(status)) return res.status(400).json({ error: "invalid status" });
  if (dueDate && !isValidDate(dueDate)) return res.status(400).json({ error: "invalid dueDate" });

  const data: any = { title, userId };
  if (description !== undefined) data.description = description;
  data.status = status || "PENDING";
  if (dueDate) data.dueDate = new Date(dueDate);

  const task = await prisma.task.create({ data });
  res.json(task);
}

export async function getTasks(req: any, res: Response) {
  const userId = req.userId;
  const { status } = req.query;
  const where: any = { userId };
  if (status) {
    if (!ALLOWED_STATUSES.includes(String(status))) return res.status(400).json({ error: "invalid status filter" });
    where.status = String(status);
  }

  const tasks = await prisma.task.findMany({ where, orderBy: { createdAt: "desc" } });
  res.json(tasks);
}

export async function getTask(req: any, res: Response) {
  const userId = req.userId;
  const id = Number(req.params.id);
  const task = await prisma.task.findFirst({ where: { id, userId } });
  if (!task) return res.status(404).json({ error: "Not found" });
  res.json(task);
}

export async function updateTask(req: any, res: Response) {
  const userId = req.userId;
  const id = Number(req.params.id);
  const { title, description, status, dueDate } = req.body;

  const existing = await prisma.task.findFirst({ where: { id, userId } });
  if (!existing) return res.status(404).json({ error: "Not found" });

  if (status && !ALLOWED_STATUSES.includes(status)) return res.status(400).json({ error: "invalid status" });
  if (dueDate && !isValidDate(dueDate)) return res.status(400).json({ error: "invalid dueDate" });

  const data: any = {};
  if (title !== undefined) data.title = title;
  if (description !== undefined) data.description = description;
  if (status !== undefined) data.status = status;
  if (dueDate !== undefined) data.dueDate = dueDate ? new Date(dueDate) : null;

  const updated = await prisma.task.update({ where: { id }, data });
  res.json(updated);
}

export async function deleteTask(req: any, res: Response) {
  const userId = req.userId;
  const id = Number(req.params.id);
  const existing = await prisma.task.findFirst({ where: { id, userId } });
  if (!existing) return res.status(404).json({ error: "Not found" });
  await prisma.task.delete({ where: { id } });
  res.json({ ok: true });
}
