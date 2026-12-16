import { z } from "zod";

import { novaskillData } from "./novaskill-data";

const { min, max, initial } = novaskillData.staffing.managerSelection;

export const novaskillSearchSchema = z.object({
  managers: z.number().int().transform((value) => Math.min(max, Math.max(min, value))).default(initial).catch(initial),
  period: z.enum(["june", "july", "august"]).default("august").catch("august"),
  funnel: z.enum(["warm", "hot"]).default("warm").catch("warm"),
});