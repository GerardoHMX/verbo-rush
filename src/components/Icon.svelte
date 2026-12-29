<script module lang="ts">
  const PATHS = {
    present: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 11v2', past: 'M20 12H4M11 5l-7 7 7 7', future: 'M4 12h16M13 5l7 7-7 7',
    perfect: 'M4 13l5 5L20 6', conditional: 'M12 21v-8L5 5M12 13l7-8M5 10V5h5M14 5h5v5',
    close: 'M5 5l14 14M19 5L5 19', home: 'M4 11l8-7 8 7v9H4z', book: 'M5 4h14v16H5zM9 4v16',
    user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c1-5 4-7 8-7s7 2 8 7', play: 'M7 4l13 8-13 8z',
    sound: 'M4 9v6h4l5 4V5L8 9zM17 9c1.500 2 1.500 4 0 6', mic: 'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11c0 9 14 9 14 0M12 18v3',
    learn: 'M2 9l10-5 10 5-10 5zM6 11v6c3 3 9 3 12 0v-6',
    share: 'M15.5 5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M3.5 12a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M15.5 19a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M8.2 10.700l7.600-4.400M8.2 13.300l7.600 4.400',
    /** El de Safari, solo para explicar qué botón hay que pulsar. */
    iosShare: 'M12 15V3M7 8l5-5 5 5M5 12v9h14v-9', download: 'M12 3v12M7 10l5 5 5-5M4 20h16', next: 'M9 5l7 7-7 7',
    copy: 'M9 9h11v11H9zM5 15H4V4h11v1', medal: 'M8 3l4 7 4-7M12 10a5 5 0 1 0 0 10 5 5 0 0 0 0-10', meaning: 'M4 5h16v11H11l-5 4v-4H4z', check: 'M4 13l5 5L20 6',
  }
  export type IconName = keyof typeof PATHS
</script>
<script lang="ts">
  let { name, size = 24 }: { name: IconName; size?: number } = $props()
</script>
<svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={name === 'play' || name === 'share' ? 'currentColor' : 'none'}
  stroke="currentColor" stroke-width="2.5" stroke-linecap="square" stroke-linejoin="miter"><path d={PATHS[name]} /></svg>
