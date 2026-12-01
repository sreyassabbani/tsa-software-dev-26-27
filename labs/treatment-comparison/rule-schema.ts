export const treatmentRuleJsonSchema = {
    type: "object",
    properties: {
        separate: { type: "boolean" },
        order: { type: "string", enum: ["arrival", "reverse", "shuffle", "id", "category"] },
        positions: { type: "array", items: { type: "integer" } }
    },
    required: ["separate", "order", "positions"],
    additionalProperties: false
} as const
