import type { SchemaTypeDefinition } from "sanity";
import { blockContentType } from "./schemas/blockContentType";
import { eventSchema } from "./schemas/event.schema";
import { expressionType } from "./schemas/expressions.schema";
import { partnershipTrackSchema } from "./schemas/partnershipTrack.schema";
import { projectSchema } from "./schemas/project.schema";
import { projectCategorySchema } from "./schemas/projectCategory.schema";
import { serviceSchema } from "./schemas/service.schema";
import { siteSettingsSchema } from "./schemas/siteSettings.schema";
import { socialSchema } from "./schemas/social.schema";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    blockContentType,
    projectSchema,
    projectCategorySchema,
    partnershipTrackSchema,
    serviceSchema,
    siteSettingsSchema,
    expressionType,
    eventSchema,
    socialSchema,
  ],
};
