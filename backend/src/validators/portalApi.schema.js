import { z } from "zod";

export const portalResponseItemSchema = z.object({
    status: z.string(),
    retrieved_at: z.string().or(z.date()),
    data: z.record(z.any()).nullable(),
});

export const portalApiEnvelopeSchema = z.record(portalResponseItemSchema);

export const discrepancySchema = z.object({
    field: z.string(),
    bidder_declared: z.any(),
    api_returned: z.any(),
    discrepancy_type: z.enum([
        "NAME_MISMATCH",
        "NUMBER_MISMATCH",
        "STATUS_INVALID",
        "EXPIRED",
        "DATE_MISMATCH",
        "NONE",
    ]),
    severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL", "NONE"]),
});

export const govApiVerificationContractSchema = z.object({
    verification_id: z.string(),
    type: z.string(),
    api: z.string(),
    identifier: z.string(),
    status: z.enum(["VERIFIED", "MISMATCH", "NOT_FOUND", "FAILED", "PENDING"]),
    api_response: z.record(z.any()).nullable(),
    discrepancy: discrepancySchema.nullable().optional(),
});
