import { pgTable, text, serial, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sensorReadingsTable = pgTable("sensor_readings", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // "aqi" | "water_quality"
  location: text("location").notNull(),
  value: real("value").notNull(),
  parameter: text("parameter").notNull(), // "pm25", "pm10", "ph", "do", "bod", etc.
  unit: text("unit").notNull(),
  status: text("status").notNull(), // "good" | "moderate" | "poor" | "hazardous"
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
});

export const insertSensorReadingSchema = createInsertSchema(sensorReadingsTable).omit({ id: true, recordedAt: true });
export type InsertSensorReading = z.infer<typeof insertSensorReadingSchema>;
export type SensorReading = typeof sensorReadingsTable.$inferSelect;
