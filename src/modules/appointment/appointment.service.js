import { and, desc, eq,ne } from "drizzle-orm";
import { db } from "../../config/db.js";
import { appointment, auditLog,user } from "../../db/schema.js";
import { getSlots, getSerialNo } from "../doctor/doctor.service.js";
import { httpError } from "../../utils/httpError.js";

const log = (tx, actorId, action, entityId) =>
  tx.insert(auditLog).values({ actorId, action, entity: "appointment", entityId });

export const book = async (patientId, { doctorId, date, slotTime }) => {
  const free = await getSlots(doctorId, date);
  if (!free.includes(slotTime)) throw httpError(409, "Slot is not available");

  const serialNo = await getSerialNo(doctorId, date, slotTime);

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(appointment)
      .values({ doctorId, patientId, appointmentDate: date, slotTime, serialNo })
      .returning();
    await log(tx, patientId, "BOOKED", created.id);
    return created;
  });
};

export const listMine = (patientId) =>
  db
    .select()
    .from(appointment)
    .where(eq(appointment.patientId, patientId))
    .orderBy(desc(appointment.appointmentDate));

export const cancel = (patientId, id) =>
  db.transaction(async (tx) => {
    const [updated] = await tx
      .update(appointment)
      .set({ status: "CANCELLED" })
      .where(
        and(
          eq(appointment.id, id),
          eq(appointment.patientId, patientId),
          eq(appointment.status, "BOOKED")
        )
      )
      .returning();
    if (!updated) throw httpError(404, "Booking not found");
    await log(tx, patientId, "CANCELLED", id);
    return updated;
  });

  export const listForDay = (doctorId, date) =>
  db
    .select({
      id: appointment.id,
      serialNo: appointment.serialNo,
      slotTime: appointment.slotTime,
      status: appointment.status,
      patientId: appointment.patientId,
      patientName: user.name,
    })
    .from(appointment)
    .innerJoin(user, eq(appointment.patientId, user.id))
    .where(
      and(
        eq(appointment.doctorId, doctorId),
        eq(appointment.appointmentDate, date),
        ne(appointment.status, "CANCELLED")
      )
    )
    .orderBy(appointment.serialNo);

export const findById = async (id) => {
  const [found] = await db.select().from(appointment).where(eq(appointment.id, id));
  return found;
};

export const moveStatus = (actorId, id, from, to) =>
  db.transaction(async (tx) => {
    const [updated] = await tx
      .update(appointment)
      .set({ status: to })
      .where(and(eq(appointment.id, id), eq(appointment.status, from)))
      .returning();
    if (!updated) throw httpError(409, "Status has already changed");
    await log(tx, actorId, to, id);
    return updated;
  });