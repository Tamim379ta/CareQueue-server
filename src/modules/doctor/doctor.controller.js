import * as service from "./doctor.service.js";
import { doctorSchema, scheduleSchema, idSchema, dateSchema } from "./doctor.validation.js";

export const create = async (req, res) => {
  res.status(201).json(await service.createDoctor(doctorSchema.parse(req.body)));
};

export const list = async (req, res) => {
  res.json(await service.listDoctors());
};

export const saveSchedule = async (req, res) => {
  const id = idSchema.parse(req.params.id);
  res.json(await service.setSchedule(id, scheduleSchema.parse(req.body)));
};

export const slots = async (req, res) => {
  const id = idSchema.parse(req.params.id);
  res.json(await service.getSlots(id, dateSchema.parse(req.query.date)));
};