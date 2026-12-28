import { z } from "zod";
import * as service from "./appointment.service.js";
import { bookSchema } from "./appointment.validation.js";
import { notifyQueue } from "../../config/socket.js";



export const mine = async (req, res) => {
  res.json(await service.listMine(req.user.id));
};

export const book = async (req, res) => {
  const created = await service.book(req.user.id, bookSchema.parse(req.body));
  notifyQueue(created.doctorId, created.appointmentDate);
  res.status(201).json(created);
};

export const cancel = async (req, res) => {
  const updated = await service.cancel(req.user.id, z.uuid().parse(req.params.id));
  notifyQueue(updated.doctorId, updated.appointmentDate);
  res.json(updated);
};