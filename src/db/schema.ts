import { pgTable, serial, text, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";

export const scans = pgTable("scans", {
  id: serial("id").primaryKey(),
  scanType: text("scan_type").notNull(), // message | url | upi | voice | risk
  inputText: text("input_text").notNull(),
  risk: text("risk").notNull().default("low"), // low | medium | high
  score: integer("score").notNull().default(0), // 0-100
  indicators: jsonb("indicators").$type<string[]>().default([]),
  advice: text("advice"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const evidenceItems = pgTable("evidence_items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull().default("general"),
  incidentDate: text("incident_date"),
  description: text("description").notNull(),
  referenceId: text("reference_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const appSettings = pgTable("app_settings", {
  id: serial("id").primaryKey(),
  displayName: text("display_name").default("Priya Sharma"),
  email: text("email").default("priya.sharma@example.in"),
  language: text("language").default("en"),
  emailAlerts: boolean("email_alerts").default(true),
  smsAlerts: boolean("sms_alerts").default(false),
  weeklyReport: boolean("weekly_report").default(true),
  threatAlerts: boolean("threat_alerts").default(true),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type ScanRow = typeof scans.$inferSelect;
export type EvidenceRow = typeof evidenceItems.$inferSelect;
