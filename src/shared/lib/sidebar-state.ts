export const SIDEBAR_COOKIE_NAME = "legalcontigo_sidebar_state_v1"

const SIDEBAR_EXPANDED_VALUE = "expanded"
const SIDEBAR_COLLAPSED_VALUE = "collapsed"

export function getSidebarDefaultOpen(cookieValue?: string) {
  return cookieValue !== SIDEBAR_COLLAPSED_VALUE
}

export function serializeSidebarState(open: boolean) {
  return open ? SIDEBAR_EXPANDED_VALUE : SIDEBAR_COLLAPSED_VALUE
}