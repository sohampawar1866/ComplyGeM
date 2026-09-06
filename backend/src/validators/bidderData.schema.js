import { z } from "zod";

export const extractedDocumentSchema = z.object({
    doc_type: z.string(),
    source_file: z.string().optional(),
    ocr_confidence: z.number().min(0).max(1).optional(),
    extracted_fields: z.record(z.any()),
});

export const declaredAttributesSchema = z.object({
    is_msme: z.boolean().default(false),
    is_startup_india: z.boolean().default(false),
    annual_turnover_inr: z.number().default(0),
    local_content_percent_claimed: z.number().default(0),
    similar_work_experience_years: z.number().optional(),
});

export const bidderDataSchema = z.object({
    bidder_id: z.string(),
    documents: z.array(extractedDocumentSchema),
    declared_attributes: declaredAttributesSchema,
});
