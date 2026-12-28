import { and, eq, ne } from "drizzle-orm";
import { db } from "../../config/db.js";
import { user, doctor, schedule, doctorLeave, appointment } from "../../db/schema.js";
import { httpError } from "../../utils/httpError.js";

export const createDoctor = async ({ email, specialty, fee }) => {
  const [account] = await db.select().from(user).where(eq(user.email, email));
  if (account?.role !== "DOCTOR") throw httpError(404, "Doctor account not found");

  const [created] = await db
    .insert(doctor)
    .values({ userId: account.id, specialty, fee })
    .returning();
  return created;
};

export const listDoctors = () =>
  db
    .select({ id: doctor.id, userId: doctor.userId, name: user.name, specialty: doctor.specialty, fee: doctor.fee })
    .from(doctor)
    .innerJoin(user, eq(doctor.userId, user.id));

export const setSchedule = async (doctorId, data) => {
  const [found] = await db.select().from(doctor).where(eq(doctor.id, doctorId));
  if (!found) throw httpError(404, "Doctor not found");

  const [saved] = await db
    .insert(schedule)
    .values({ doctorId, ...data })
    .onConflictDoUpdate({ target: [schedule.doctorId, schedule.dayOfWeek], set: data })
    .returning();
  return saved;
};

const toMinutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const toTime = (m) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export const getSlots = async (doctorId, date) => {
  const [leave] = await db
    .select()
    .from(doctorLeave)
    .where(and(eq(doctorLeave.doctorId, doctorId), eq(doctorLeave.leaveDate, date)));
  if (leave) return [];

  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  const [plan] = await db
    .select()
    .from(schedule)
    .where(and(eq(schedule.doctorId, doctorId), eq(schedule.dayOfWeek, day)));
  if (!plan) return [];

  const booked = await db
    .select({ slotTime: appointment.slotTime })
    .from(appointment)
    .where(
      and(
        eq(appointment.doctorId, doctorId),
        eq(appointment.appointmentDate, date),
        ne(appointment.status, "CANCELLED")
      )
    );
  const taken = new Set(booked.map((b) => b.slotTime.slice(0, 5)));

  const slots = [];
  for (let m = toMinutes(plan.startTime); m + plan.slotMinutes <= toMinutes(plan.endTime); m += plan.slotMinutes) {
    const slot = toTime(m);
    const isFuture = new Date(`${date}T${slot}:00+06:00`) > new Date();
    if (isFuture && !taken.has(slot)) slots.push(slot);
  }
  return slots;
};


export const getSerialNo = async (doctorId, date, slotTime) => {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  const [plan] = await db
    .select()
    .from(schedule)
    .where(and(eq(schedule.doctorId, doctorId), eq(schedule.dayOfWeek, day)));
  return (toMinutes(slotTime) - toMinutes(plan.startTime)) / plan.slotMinutes + 1;
};

export const findDoctor = async (id) => {
  const [found] = await db.select().from(doctor).where(eq(doctor.id, id));
  return found;
};