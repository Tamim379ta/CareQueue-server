import { z } from "zod";
import * as service from "./queue.service.js";

const statusSchema = z.object({
  status: z.enum(["CHECKED_IN", "NO_SHOW", "IN_CONSULTATION", "COMPLETED"]),
});

export const view = async (req, res) => {
  const doctorId = z.uuid().parse(req.params.doctorId);
  const date = z.iso.date().parse(req.query.date);
  res.json(await service.getQueue(req.user, doctorId, date));
};

export const update = async (req, res) => {
  const id = z.uuid().parse(req.params.id);
  const { status } = statusSchema.parse(req.body);
  res.json(await service.updateStatus(req.user, id, status));
};