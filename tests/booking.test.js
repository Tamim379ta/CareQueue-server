import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test } from "vitest";
import { eq, inArray } from "drizzle-orm";
import { db } from "../src/config/db.js";
import { user, doctor, schedule, appointment, auditLog } from "../src/db/schema.js";
import { book, cancel } from "../src/modules/appointment/appointment.service.js";
import { updateStatus } from "../src/modules/queue/queue.service.js";

const ids = [randomUUID(), randomUUID(), randomUUID()];
const [doctorUser, patientA, patientB] = ids;
const date = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
let doctorId;
let winner;

const slot = (slotTime) => ({ doctorId, date, slotTime });

beforeAll(async () => {
  await db.insert(user).values(ids.map((id) => ({ id, name: "Test", email: `${id}@test.com` })));
  [{ id: doctorId }] = await db
    .insert(doctor)
    .values({ userId: doctorUser, specialty: "Test", fee: 100 })
    .returning();
  await db.insert(schedule).values({
    doctorId,
    dayOfWeek: new Date(`${date}T00:00:00Z`).getUTCDay(),
    startTime: "09:00",
    endTime: "10:00",
  });
});

afterAll(async () => {
  await db.delete(auditLog).where(inArray(auditLog.actorId, ids));
  await db.delete(appointment).where(eq(appointment.doctorId, doctorId));
  await db.delete(doctor).where(eq(doctor.id, doctorId));
  await db.delete(user).where(inArray(user.id, ids));
  await db.$client.end();
});

test("only one of two simultaneous bookings succeeds", async () => {
  const results = await Promise.allSettled([
    book(patientA, slot("09:00")),
    book(patientB, slot("09:00")),
  ]);
  const succeeded = results.filter((r) => r.status === "fulfilled");

  expect(succeeded).toHaveLength(1);
  winner = succeeded[0].value;
});

test("a cancelled slot can be booked again", async () => {
  await cancel(winner.patientId, winner.id);
  const again = await book(patientB, slot("09:00"));

  expect(again.serialNo).toBe(1);
});

test("receptionist cannot complete a consultation", async () => {
  const actor = { id: patientA, role: "RECEPTIONIST" };

  await expect(updateStatus(actor, randomUUID(), "COMPLETED")).rejects.toMatchObject({ status: 403 });
});