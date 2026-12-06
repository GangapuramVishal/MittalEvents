<!--
  Dev-only brand audit page.
  Rendered at /_/brand — shows brand tokens for contrast/size auditing.
  REMOVED before production per REQ-002 requirements.
-->
<script setup lang="ts">
// We render nothing here; this page just serves as a dev marker.
// The brand audit checklist concept from REQ-002 lists what to check manually.
</script>

<template>
  <div class="min-h-screen bg-ivory-50 text-ink-900 p-8">
    <h1 class="font-display text-2xl mb-6">Brand Audit — Mittal Events</h1>

    <div class="grid grid-cols-2 gap-6 mb-8">
      <div class="p-4 rounded-[2px] bg-ink-950 text-ivory-100">
        <h3 class="font-medium text-sm uppercase tracking-widest text-gold-300 mb-2">Gold Gradient</h3>
        <p class="text-xs">bg-gold-gradient: linear-gradient(135deg,#E3C87E,#C9A24B 55%,#A8813A)</p>
        <div class="h-6 w-full rounded-[2px] my-2 bg-gold-gradient"></div>
        <p class="text-caption">Verify gold text contrast: never gold body text on ivory</p>
      </div>

      <div class="p-4 rounded-[2px] bg-ink-950 text-ivory-100">
        <h3 class="font-medium text-sm uppercase tracking-widest text-gold-300 mb-2">Contrast Check</h3>
        <p class="text-xs">Gold-500 on ivory: ~2.9:1 — never use for body</p>
        <p class="text-xs">Body text: ink-800 / stone-600 on light; ivory-100 / stone-400 on dark</p>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-4 mb-8">
      <div class="p-3 rounded-[2px] bg-ivory-50 border border-ivory-200">
        <span class="text-xs text-stone-500 block">Radius</span>
        <div class="h-6 w-6 rounded-[2px] bg-gold-50"></div>
        <p class="text-caption mt-1">All interactive elements: 2px radius</p>
      </div>
      <div class="p-3 rounded-[2px] bg-ivory-50 border border-ivory-200">
        <span class="text-xs text-stone-500 block">Touch target</span>
        <div class="h-12 w-12 rounded-[2px]"></div>
        <p class="text-caption mt-1">Minimum 44×44px</p>
      </div>
      <div class="p-3 rounded-[2px] bg-ivory-50 border border-ivory-200">
        <span class="text-xs text-stone-500 block">Focus ring</span>
        <div class="h-6 w-6 rounded-[2px] outline-2 outline-gold-500 outline-offset-2"></div>
        <p class="text-caption mt-1">Focus-visible: 2px gold-500</p>
      </div>
    </div>

    <div class="mt-8 p-4 rounded-[2px] bg-ink-950 text-ivory-100 text-sm">
      <p>✅ Touch targets ≥ 44×44px</p>
      <p>✅ Radii: 2px only</p>
      <p>✅ Borders: 1px hairlines</p>
      <p>✅ Gold gradient only — never flat</p>
      <p>✅ No bounce, no confetti, no auto-play audio</p>
      <p>🗑️ REMOVE THIS PAGE before production</p>
    </div>
  </div>
</template>