import { z } from "zod";
import * as service from "./appointment.service.js";
import { bookSchema } from "./appointment.validation.js";

export const book = async (req, res) => {
  res.status(201).json(await service.book(req.user.id, bookSchema.parse(req.body)));
};

export const mine = async (req, res) => {
  res.json(await service.listMine(req.user.id));
};

export const cancel = async (req, res) => {
  res.json(await service.cancel(req.user.id, z.uuid().parse(req.params.id)));
};