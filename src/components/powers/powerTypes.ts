export interface UnifiedCategoryMeta {
  id: string;
  description: string;
  defaultTitle?: string;
  isCustom?: boolean;
}

export function isInteractiveChild(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('input, textarea, select, button'));
}
