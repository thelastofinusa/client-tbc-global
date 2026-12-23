import type { SchemaTypeDefinition } from "sanity";
import { blockContentType } from "./schemas/blockContentType";
import { partnershipTrackSchema } from "./schemas/partnershipTrack.schema";
import { projectSchema } from "./schemas/project.schema";
import { projectCategorySchema } from "./schemas/projectCategory.schema";
import { serviceSchema } from "./schemas/service.schema";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    blockContentType,
    projectSchema,
    projectCategorySchema,
    partnershipTrackSchema,
    serviceSchema,
  ],
};
