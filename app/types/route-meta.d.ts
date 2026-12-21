import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    /**
     * SiteHeader appearance at scroll-top:
     * - 'overlay': transparent over a dark page hero (ivory text), switching
     *   to the light blurred bar once scrolled.
     * - 'solid' (default): light blurred bar from the start.
     */
    headerTheme?: 'overlay' | 'solid'
    /** Renders the faded decorative image behind the top of the page (child pages only). */
    pageBackdrop?: boolean
  }
}

export {}
