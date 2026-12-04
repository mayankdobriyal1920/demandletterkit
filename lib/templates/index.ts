/**
 * Template content registry — all launch category templates.
 * Import individual templates here and add them to the TEMPLATE_CONTENTS array.
 * The publication gate (isTemplatePublishable) ensures no unpublished template
 * is rendered anywhere in the app.
 */
export { TEMPLATE_CONTENTS, getTemplateContent, getPublishedTemplateSlugs, isTemplatePublishable } from "./content";
export type { TemplateContent } from "./types";
