import { TEMPLATES_CATALOG, type TemplateDefinition } from './catalog';

export * from './catalog';
export * from './standardComponents';

export function getTemplateById(id: string): TemplateDefinition | undefined {
  return TEMPLATES_CATALOG.find((t) => t.id === id);
}

export function getTemplatesByLevel(level: 0 | 1 | 2 | 3 | 4 | 5): TemplateDefinition[] {
  return TEMPLATES_CATALOG.filter((t) => t.level === level);
}
