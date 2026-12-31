<script lang="ts">
  import type { Role } from '$lib/couleur/fiche';

  let { role }: { role: Role } = $props();
</script>

<span
  class="font-titre text-encre inline-block rounded-full bg-[#F4F5F6] px-[7px] text-[11px] leading-[1.45] font-semibold tracking-[.04em] shadow-[0_0_0_1px_rgba(21,24,27,.18)]"
>
  {role}
</span>
