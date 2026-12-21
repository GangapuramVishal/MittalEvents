<template>
  <div
    class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[440px] overflow-hidden md:h-[600px]"
    aria-hidden="true"
    style="
      -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 45%, transparent 100%);
      mask-image: linear-gradient(to bottom, #000 0%, #000 45%, transparent 100%);
    "
  >
    <NuxtImg
      src="/images/page-backdrop.jpg"
      alt=""
      format="webp"
      quality="70"
      width="1600"
      height="1067"
      sizes="sm:640px md:1024px lg:1600px xl:2000px"
      loading="eager"
      fetchpriority="high"
      class="h-full w-full object-cover object-[85%_40%] opacity-60 md:object-[75%_35%]"
    />
  </div>
</template>
