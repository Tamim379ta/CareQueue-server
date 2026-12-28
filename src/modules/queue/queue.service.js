import { listForDay, findById, moveStatus } from "../appointment/appointment.service.js";
import { findDoctor } from "../doctor/doctor.service.js";
import { notifyQueue } from "../../config/socket.js";
import { httpError } from "../../utils/httpError.js";

const previous = {
  CHECKED_IN: "BOOKED",
  NO_SHOW: "BOOKED",
  IN_CONSULTATION: "CHECKED_IN",
  COMPLETED: "IN_CONSULTATION",
};

const allowed = {
  RECEPTIONIST: ["CHECKED_IN", "NO_SHOW"],
  DOCTOR: ["IN_CONSULTATION", "COMPLETED"],
};

const assertOwnQueue = async (viewer, doctorId) => {
  if (viewer.role !== "DOCTOR") return;
  const found = await findDoctor(doctorId);
  if (found?.userId !== viewer.id) throw httpError(403, "Access denied");
};

export const getQueue = async (viewer, doctorId, date) => {
  await assertOwnQueue(viewer, doctorId);
  const rows = await listForDay(doctorId, date);
  const currentSerial = rows.find((r) => r.status === "IN_CONSULTATION")?.serialNo ?? null;
  const waiting = rows.filter((r) => ["BOOKED", "CHECKED_IN"].includes(r.status));

  if (viewer.role !== "PATIENT") return { currentSerial, appointments: rows };

  const own = rows.filter((r) => r.patientId === viewer.id);
  const mine = own.find((r) => waiting.includes(r)) ?? own[0];
  const ahead = waiting.includes(mine)
    ? waiting.filter((r) => r.serialNo < mine.serialNo).length + (currentSerial ? 1 : 0)
    : 0;

  return {
    currentSerial,
    waitingCount: waiting.length,
    mySerial: mine?.serialNo ?? null,
    myStatus: mine?.status ?? null,
    ahead,
  };
};

export const updateStatus = async (actor, id, status) => {
  if (!allowed[actor.role].includes(status)) throw httpError(403, "Access denied");
  const found = await findById(id);
  if (!found) throw httpError(404, "Appointment not found");
  await assertOwnQueue(actor, found.doctorId);

  const updated = await moveStatus(actor.id, id, previous[status], status);
  notifyQueue(updated.doctorId, updated.appointmentDate);
  return updated;
};