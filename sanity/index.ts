import type { SchemaTypeDefinition } from "sanity";
import { blockContentType } from "./schemas/blockContentType";
import { serviceEventDetailsSchema } from "./schemas/documents/service.document";
import { serviceSchema } from "./schemas/service.schema";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [blockContentType, serviceSchema, serviceEventDetailsSchema],
};
