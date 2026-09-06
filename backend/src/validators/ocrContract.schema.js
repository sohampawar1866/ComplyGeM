import { z } from "zod";

export const boundingBoxSchema = z.object({
    x1: z.number(),
    y1: z.number(),
    x2: z.number(),
    y2: z.number(),
});

export const parsedTextChunkSchema = z.object({
    chunk_id: z.string(),
    page: z.number().int().positive(),
    text: z.string(),
    bounding_box: boundingBoxSchema.optional(),
});

export const bidderDocOcrOutputSchema = z.object({
    document_id: z.string(),
    document_type: z.string(),
    filename: z.string(),
    pages: z.number().int().positive().default(1),
    parsed_text_chunks: z.array(parsedTextChunkSchema),
});

export const tenderDocOcrOutputSchema = z.object({
    tender_id: z.string(),
    issuer: z.string(),
    title: z.string(),
    full_text: z.string(),
});
