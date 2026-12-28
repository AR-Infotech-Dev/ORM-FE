import { createContext, useContext } from 'react'

export const ModuleMenuContext = createContext(null)

export function useModuleMenu (fallback = {}) {
  const menu = useContext(ModuleMenuContext)

  return {
    title:
      menu?.plural_label?.trim() ||
      menu?.menu_name?.trim() ||
      menu?.menuName?.trim() ||
      fallback.title,
    formLabel: menu?.label?.trim(),
    menu_link: menu?.menu_link?.trim(),
    module_name: menu?.module_name?.trim(),
    description: menu?.module_description?.trim() || fallback.description
  }
}
