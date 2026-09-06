import { z } from "zod";

export const eligibilityCriterionSchema = z.object({
    criterion_id: z.string(),
    field: z.string(),
    operator: z.enum(["gte", "lte", "eq", "gt", "lt", "contains", "in", "ne"]),
    value: z.any(),
    mandatory: z.boolean().default(true),
    note: z.string().optional(),
});

export const tenderDataSchema = z.object({
    tender_id: z.string(),
    organization: z.string(),
    issuer: z.string().optional(),
    title: z.string().optional(),
    eligibility_criteria: z.array(eligibilityCriterionSchema),
    required_documents: z.array(z.string()),
});
