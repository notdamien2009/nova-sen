/**
 * Golden Steps Routines picture set — original artwork.
 * 48×48 grid, 2.5px rounded stroke in ink, one accent fill (class "a")
 * and optional white fill (class "w"). Colours come from the category.
 */
export const ICONS: Record<string, string> = {
  // ---------- School transitions ----------
  "school-find-seat":
    '<path class="a" d="M13 9h16v20H13z"/><path class="w" d="M13 29h24v5H13z"/><path d="M15 34v8M35 34v8"/>',
  "school-get-maths-book":
    '<rect class="a" x="9" y="6" width="30" height="36" rx="4"/><path d="M15 7v34M21 17h12M27 11v12M21 31h12M21 36h12"/>',
  "school-get-pencil":
    '<path class="a" d="M9 29L30 8l10 10-21 21-13 3z"/><path d="M26 12l10 10M9 29l10 10M7 37l4 4"/>',
  "school-look-board":
    '<rect class="a" x="6" y="7" width="36" height="25" rx="3"/><path d="M12 32l-3 9M36 32l3 9M13 14h21M13 21h13M18 36h12"/>',
  "school-get-lunch":
    '<rect class="a" x="6" y="17" width="36" height="23" rx="5"/><path d="M17 17v-5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5M6 25h36"/><rect class="w" x="21" y="23" width="6" height="7" rx="2"/>',
  "school-walk-with-staff":
    '<circle class="a" cx="14" cy="9" r="4"/><circle class="w" cx="33" cy="16" r="3.5"/><path d="M14 15v12l-7 13M14 27l7 13M14 17l10 8 8-3M33 22v10l-5 9M33 32l6 8"/>',
  "school-pickup":
    '<path d="M24 7v34M17 41h14"/><path class="a" d="M7 9h27l8 8-8 8H7z"/><circle class="w" cx="20" cy="17" r="4"/>',

  "school-meet-staff":
    '<circle class="a" cx="20" cy="13" r="6"/><path class="w" d="M7 39v-5a13 13 0 0 1 26 0v5z"/><path d="M32 20l5-6M38 23l5-2M37 10v3"/>',
  "school-hang-coat":
    '<path d="M24 6a4 4 0 0 1 4 4l-4 4v4M10 25l14-7 14 7"/><path class="a" d="M17 23l7 4 7-4 9 7-6 9-4-3v7H18v-7l-4 3-6-9z"/>',
  "school-put-bag-away":
    '<path d="M7 8h34v33H7zM7 15h34"/><rect class="a" x="15" y="23" width="18" height="14" rx="3"/><path d="M20 23v-3h8v3M20 31h8"/>',
  "school-check-timetable":
    '<rect class="a" x="8" y="8" width="32" height="32" rx="4"/><path d="M8 17h32M16 6v6M32 6v6M15 26l4 4 6-8M29 26h5M28 33h6"/>',
  "school-put-work-away":
    '<path class="w" d="M15 8h20v23H15z"/><path d="M19 13h10M19 18h8"/><path class="a" d="M6 25h11l4 4h21l-3 12H9z"/>',
  "school-eat-lunch":
    '<circle class="a" cx="24" cy="25" r="12"/><path class="w" d="M18 30l3-10 9 9z"/><path d="M7 12v9M4 12v6a3 3 0 0 0 6 0v-6M7 21v17M40 12c-3 3-4 8-4 11h4v15"/>',
  "school-clear-lunch":
    '<rect class="a" x="7" y="10" width="31" height="20" rx="4"/><circle class="w" cx="17" cy="20" r="5"/><path d="M27 16v8M31 16v8M18 38h23M36 34l5 4-5 4"/>',
  "school-go-quiet":
    '<path class="a" d="M6 39V18l18-11 18 11v21z"/><path class="w" d="M15 34a9 9 0 0 1 18 0z"/><path d="M22 19a3 3 0 0 0 5 3M9 39h30"/>',
  "school-ready-return":
    '<rect class="w" x="5" y="15" width="15" height="18" rx="3"/><rect class="a" x="28" y="15" width="15" height="18" rx="3"/><path d="M18 24h14M27 20l5 4-5 4"/>',
  "school-wait-together":
    '<circle class="a" cx="12" cy="21" r="4"/><circle class="w" cx="25" cy="21" r="4"/><path d="M5 39v-2a7 7 0 0 1 14 0v2M19 39v-2a7 7 0 0 1 14 0v2"/><circle class="a" cx="35" cy="12" r="7"/><path d="M35 8v4l2 1"/>',
  "school-new-room":
    '<path class="a" d="M24 7h15v34H24z"/><path d="M21 41h21M34 24h1M5 26h14M14 21l5 5-5 5"/><rect class="w" x="28" y="12" width="7" height="6" rx="1"/>',
  "school-pack-bag":
    '<path class="a" d="M10 25h28v12a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z"/><path class="w" d="M13 25l6-9h11l5 9z"/><path d="M24 5v13M20 14l4 4 4-4M18 32h12"/>',
  "school-see-mum":
    '<circle class="a" cx="14" cy="15" r="6"/><circle class="w" cx="32" cy="23" r="4"/><path d="M5 40v-6a9 9 0 0 1 18 0v6M26 40v-3a6 6 0 0 1 12 0v3"/><path class="a" d="M35 14c-8-5-2-10 0-6 2-4 8 1 0 6z"/>',
  "school-meet-grownup":
    '<circle class="a" cx="13" cy="13" r="5"/><circle class="w" cx="33" cy="22" r="4"/><path d="M5 40v-7a8 8 0 0 1 16 0v7M27 40v-3a6 6 0 0 1 12 0v3M19 31l5 4 6-5M27 12l4 3 7-7"/>',
  "school-get-bus":
    '<rect class="a" x="5" y="12" width="38" height="23" rx="5"/><path class="w" d="M9 16h23v9H9zM35 16h5v9h-5z"/><path d="M17 16v9M24 16v9"/><circle class="w" cx="14" cy="36" r="4"/><circle class="w" cx="34" cy="36" r="4"/>',

  "school-get-equipment":
    '<rect class="a" x="6" y="27" width="36" height="13" rx="4"/><path class="w" d="M12 27V9h7v18zM23 27V14l3-6 3 6v13zM32 27v-9h5v9z"/><path d="M12 15h3M12 21h3M13 34h22"/>',
  "school-get-pe-kit":
    '<path class="a" d="M8 40l2-20 5-7h18l5 7 2 20z"/><path d="M10 20h28M14 20l-5 15M34 20l5 15"/><path class="w" d="M19 23l-5 3 3 5 3-1v6h8v-6l3 1 3-5-5-3z"/>',
  "school-change-for-pe":
    '<path class="a" d="M9 8h30v29H9z"/><path class="w" d="M18 14l-5 4 4 6 3-2v10h8V22l3 2 4-6-5-4z"/><path d="M6 41h36M24 9v3"/>',
  "school-go-pe-space":
    '<rect class="a" x="7" y="8" width="34" height="31" rx="4"/><path d="M24 8v31M7 15h7v17H7M41 15h-7v17h7"/><circle class="w" cx="24" cy="23.5" r="5"/>',
  "school-meet-group":
    '<circle class="a" cx="12" cy="15" r="4"/><circle class="w" cx="24" cy="11" r="5"/><circle class="a" cx="36" cy="15" r="4"/><path d="M5 38v-6a7 7 0 0 1 12-5M31 27a7 7 0 0 1 12 5v6M17 38v-9a7 7 0 0 1 14 0v9"/>',

  // ---------- Core routine cards ----------
  wake: '<path class="a" d="M12 32a12 12 0 0 1 24 0z"/><path d="M6 32h36M11 38h26M24 8v5M12.7 13.7l3.5 3.5M35.3 13.7l-3.5 3.5M6 24h4M38 24h4"/>',
  toilet:
    '<path class="a" d="M10 22h28v2a14 12 0 0 1-28 0z"/><path d="M14 22V9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13M18 35l-2 6h16l-2-6"/>',
  dress:
    '<path class="a" d="M17 8l-9 5 3 8 5-2v21h16V19l5 2 3-8-9-5c-1 3-4 5-7 5s-6-2-7-5z"/>',
  breakfast:
    '<path class="a" d="M6 22h36a18 14 0 0 1-36 0z"/><path d="M18 40h12M16 16c0-3 3-3 3-6M24 16c0-3 3-3 3-6M32 16c0-3 3-3 3-6"/>',
  teeth:
    '<g transform="rotate(-40 24 24)"><rect class="w" x="3" y="27" width="40" height="7" rx="3.5"/><path class="a" d="M29 27v-9h14v9z"/><path d="M32 18v-4M35.5 18v-4M39 18v-4"/></g>',
  shoes:
    '<path class="a" d="M6 36V22h10l4 4c4 2 10 2 15 4 4 1 7 3 7 6z"/><path d="M5 38h38M17 27l3-3M21 30l3-3"/>',
  leave:
    '<path d="M12 42V8h22v34M7 42h34"/><path class="a" d="M12 8l14 4v30H12z"/><circle cx="22" cy="27" r="1.4"/><path d="M38 20l4 4-4 4"/>',
  bag: '<path d="M24 3v4a3 3 0 0 1-3 3"/><path class="a" d="M12 24a12 12 0 0 1 24 0v15a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z"/><path d="M19 15a5 5 0 0 1 10 0M18 30h12v6H18z"/>',
  snack:
    '<path class="a" d="M24 15c-4-3-14-2-14 10 0 9 6 16 10 16 2 0 3-1 4-1s2 1 4 1c4 0 10-7 10-16 0-12-10-13-14-10z"/><path d="M24 15c0-4 2-7 5-9M26 11c3-3 7-3 9-1-2 3-6 3-9 1z"/>',
  rest: '<path class="a" d="M14 36a8 8 0 0 1-1-16 11 11 0 0 1 21-3 9.5 9.5 0 0 1 1 19z"/><path d="M19 28c1.5 1.5 3.5 1.5 5 0"/>',
  homework:
    '<rect class="a" x="11" y="6" width="28" height="36" rx="3"/><path d="M11 12H7M11 20H7M11 28H7M11 36H7M18 16h14M18 24h14M18 32h8"/>',
  play: '<rect class="a" x="7" y="26" width="15" height="15" rx="3"/><rect class="w" x="26" y="26" width="15" height="15" rx="3"/><rect class="a" x="16.5" y="8" width="15" height="15" rx="3"/><path d="M12 33.5h5M33.5 30v7M22 15.5h4"/>',
  tidy: '<path class="a" d="M7 20h34l-4 20H11z"/><path d="M14 20l6-10M34 20l-6-10M17 26v8M24 26v8M31 26v8"/>',
  dinner:
    '<circle class="a" cx="25" cy="24" r="11"/><circle class="w" cx="25" cy="24" r="6"/><path d="M8 9v8a3 3 0 0 0 3 3v19M11 9v7M14 9v8a3 3 0 0 1-3 3M42 9c-3 2-4 6-4 12h4v18"/>',
  bath: '<path class="a" d="M6 24h36v4a10 10 0 0 1-10 10H16A10 10 0 0 1 6 28z"/><path d="M10 24V11a4 4 0 0 1 8 0M14 38l-2 4M34 38l2 4"/><circle cx="26" cy="17" r="2"/><circle cx="33" cy="12" r="3"/><circle cx="35" cy="19.5" r="1.5"/>',
  pjs: '<path class="a" d="M16 8l-8 6v12h6v14h20V26h6V14l-8-6c-1 3-3 4-8 4s-7-1-8-4z"/><path class="w" d="M27 18a4 4 0 1 0 4 5.5 3.2 3.2 0 0 1-4-5.5z"/>',
  story:
    '<path class="a" d="M24 15c-4-3-10-4-16-3v25c6-1 12 0 16 3 4-3 10-4 16-3V12c-6-1-12 0-16 3z"/><path d="M24 15v25"/><path class="w" d="M33 4l1.4 3 3 .4-2.2 2.1.6 3L33 11l-2.8 1.5.6-3-2.2-2.1 3-.4z"/>',
  lights:
    '<path class="a" d="M16 7h16l7 17H9z"/><path d="M24 24v12M15 41h18M24 36v5M18 28l-2 3M30 28l2 3"/>',
  sleep:
    '<circle class="a" cx="22" cy="27" r="14"/><path d="M15 26c1.5 1.5 3.5 1.5 5 0M24 26c1.5 1.5 3.5 1.5 5 0M19 33h6M32 5h9l-9 9h9"/>',
  coat: '<path class="a" d="M17 7h14l9 7-3 27H11L8 14z"/><path d="M17 7l7 11 7-11M24 18v23M19.5 27h.01M19.5 34h.01"/>',
  "bag-out":
    '<path class="a" d="M7 21a10 10 0 0 1 20 0v17a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M12 13a5 5 0 0 1 10 0M12 29h10M31 25h12M38 20l5 5-5 5"/>',
  water:
    '<path d="M11 7h26l-4 34H15z"/><path class="a" d="M12.6 20h22.8l-2.4 21H15z"/><path class="w" d="M24 25c-2 3-3 4.5-3 6a3 3 0 0 0 6 0c0-1.5-1-3-3-6z"/>',
  hug: '<path class="a" d="M24 40S8 30 8 18a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 12-16 22-16 22z"/><path d="M15 17a4 4 0 0 1 4-3"/>',

  // ---------- Personal care ----------
  "extra-wash-hands":
    '<rect class="a" x="6" y="25" width="26" height="15" rx="6"/><path d="M12 31h8"/><circle cx="30" cy="15" r="4.5"/><circle cx="39" cy="8.5" r="2.8"/><circle class="w" cx="40" cy="21" r="3.2"/><circle cx="21" cy="12" r="2"/>',
  "extra-brush-hair":
    '<rect class="a" x="7" y="6" width="20" height="24" rx="10"/><path d="M23 28l14 13M12 12v2M17 11v2M22 12v2M12 19v2M17 18v2M22 19v2M17 25v2"/>',
  "extra-shower":
    '<path d="M10 42V13a5 5 0 0 1 5-5h9a5 5 0 0 1 5 5v2"/><path class="a" d="M20 21h18a9 6 0 0 0-18 0z"/><path d="M23 26l-1 4M29 26v4M35 26l1 4M25 34l-1 4M33 34l1 4"/>',
  "extra-wash-face":
    '<circle class="a" cx="21" cy="27" r="13"/><path d="M16 25h.01M26 25h.01M17 32c2 2 6 2 8 0"/><circle cx="37" cy="12" r="3.5"/><circle cx="30.5" cy="7" r="2"/><circle cx="41" cy="20" r="1.8"/>',
  "extra-use-deodorant":
    '<rect class="a" x="15" y="17" width="16" height="25" rx="3.5"/><path d="M18 17v-5h10v5M23 12V8h6M34 9h3M35 4l2.5-1.5M35 14l2.5 1.5M19 25h8"/>',
  "extra-put-on-glasses":
    '<circle class="a" cx="14" cy="26" r="7.5"/><circle class="a" cx="34" cy="26" r="7.5"/><path d="M21.5 25c1.7-1.7 3.3-1.7 5 0M6.5 25L5 15M41.5 25L43 15"/>',
  "extra-comb-hair":
    '<rect class="a" x="5" y="12" width="38" height="9" rx="3"/><path d="M9 21v13M14 21v13M19 21v13M24 21v13M29 21v13M34 21v13M39 21v13"/>',
  "extra-trim-nails":
    '<path class="a" d="M17 42V14a7 7 0 0 1 14 0v28"/><path class="w" d="M19.5 16a4.5 4.5 0 0 1 9 0v5h-9z"/><path d="M36 6l4-3M37 11h5M36 16l4 2"/>',

  // ---------- Learning ----------
  "extra-maths":
    '<rect class="a" x="7" y="7" width="34" height="34" rx="7"/><path d="M13 17.5h9M17.5 13v9M27 17.5h9M14 35l7-7M21 35l-7-7M27 29h9M27 34h9"/>',
  "extra-english":
    '<path d="M7 35l8-24 8 24M10 27h10"/><circle cx="32.5" cy="29.5" r="5.5"/><path d="M38 24v11"/><rect class="a" x="6" y="39" width="36" height="4" rx="2"/>',
  "extra-science":
    '<path d="M18 7h12M20.5 7v11L10 37a3 3 0 0 0 2.6 5h22.8a3 3 0 0 0 2.6-5L27.5 18V7"/><path class="a" d="M15.3 29h17.4l5.3 8a3 3 0 0 1-2.6 5H12.6a3 3 0 0 1-2.6-5z"/><circle class="w" cx="21" cy="35" r="1.8"/><circle class="w" cx="28" cy="33" r="1.2"/>',
  "extra-reading":
    '<path class="a" d="M24 13c-4-3-10-4-16-3v26c6-1 12 0 16 3 4-3 10-4 16-3V10c-6-1-12 0-16 3z"/><path d="M24 13v26M12 17c3 0 6 .5 8 1.5M12 23c3 0 6 .5 8 1.5M36 17c-3 0-6 .5-8 1.5M36 23c-3 0-6 .5-8 1.5"/>',
  "extra-writing":
    '<rect class="a" x="7" y="6" width="24" height="35" rx="3"/><path d="M13 14h12M13 20h12M13 26h6"/><path class="w" d="M40 15L28 37l-3.5 4 1-5.2L37.4 13.6z"/>',
  "extra-online-lesson":
    '<rect class="a" x="9" y="9" width="30" height="21" rx="3"/><path d="M4 35h40l-3 5H7z"/><path class="w" d="M21 15v9l7.5-4.5z"/>',
  "extra-art":
    '<path class="a" d="M24 7C14 7 7 14.5 7 24s7 17 15.5 17c3 0 4-2 3-4s0-5 3-5H34c4.5 0 8-3.5 8-8.5C42 14.5 34 7 24 7z"/><circle class="w" cx="15.5" cy="22" r="2.6"/><circle class="w" cx="21.5" cy="14.5" r="2.6"/><circle class="w" cx="31" cy="16" r="2.6"/>',
  "extra-music":
    '<path d="M18 34V12l20-4v22M18 18.5l20-4"/><circle class="a" cx="13" cy="34" r="5.5"/><circle class="a" cx="33" cy="30" r="5.5"/>',
  "extra-project-work":
    '<path class="a" d="M24 5a13 13 0 0 0-7.5 23.6c1.3 1 2 2.7 2 4.4h11c0-1.7.7-3.4 2-4.4A13 13 0 0 0 24 5z"/><path d="M19 38h10M21 42h6M20 21l4 4 4-4M24 25v8"/>',
  "extra-learning-break":
    '<rect class="a" x="10" y="7" width="26" height="34" rx="3"/><path d="M16 7v34"/><path d="M23 18v12M29 18v12"/>',
  "extra-library-visit":
    '<path class="a" d="M5 18L24 7l19 11z"/><path d="M7 41h34M10 18v18M18 18v18M30 18v18M38 18v18M7 36h34"/>',
  "extra-revision":
    '<rect x="13" y="5" width="27" height="19" rx="3"/><rect class="a" x="7" y="15" width="28" height="26" rx="3"/><path d="M14 28l4.5 4.5L28 23"/>',

  // ---------- Home jobs ----------
  "extra-make-bed":
    '<path d="M6 11v30M42 29v12M6 35h36"/><path class="a" d="M6 22h28a8 8 0 0 1 8 8v5H6z"/><rect class="w" x="9.5" y="15.5" width="11" height="6.5" rx="3.2"/>',
  "extra-feed-pets":
    '<path class="a" d="M7 30h34l-3.5 10h-27z"/><path d="M14 30c0-4 4.5-7 10-7s10 3 10 7"/><circle cx="17" cy="12" r="2.6"/><circle cx="24" cy="8.5" r="2.6"/><circle cx="31" cy="12" r="2.6"/><ellipse cx="24" cy="17" rx="3.4" ry="2.4"/>',
  "extra-walk-dog":
    '<path class="a" d="M15 15h18a6 6 0 0 1 6 6v9a15 12 0 0 1-30 0v-9a6 6 0 0 1 6-6z"/><path class="w" d="M15 15c-5.5 0-9 4.5-9 11 0 3 2 5 4.5 5L15 24zM33 15c5.5 0 9 4.5 9 11 0 3-2 5-4.5 5L33 24z"/><circle cx="19.5" cy="26" r="1.5"/><circle cx="28.5" cy="26" r="1.5"/><path d="M21.5 32h5l-2.5 2.5zM24 34.5v2"/><path d="M33 40c4 1 8-1 9-5"/>',
  "extra-wash-dishes":
    '<circle class="a" cx="20" cy="27" r="13"/><circle class="w" cx="20" cy="27" r="6.5"/><circle cx="37" cy="12" r="3.5"/><circle cx="41.5" cy="21" r="2"/><circle cx="31" cy="6.5" r="1.8"/>',
  "extra-laundry":
    '<rect class="a" x="8" y="5" width="32" height="38" rx="4.5"/><circle class="w" cx="24" cy="27" r="10"/><path d="M8 13h32M13.5 9h4M17.5 28c2-2.2 4.3 2.2 6.5 0s4.3 2.2 6.5 0"/>',
  "extra-fold-clothes":
    '<rect class="a" x="7" y="29" width="34" height="10" rx="2.5"/><rect class="w" x="9.5" y="19" width="29" height="10" rx="2.5"/><rect class="a" x="12" y="9" width="24" height="10" rx="2.5"/><path d="M24 9v4"/>',
  "extra-vacuum":
    '<path d="M30 5v29M25 5h8"/><rect class="a" x="21" y="15" width="14" height="13" rx="3.5"/><path class="a" d="M13 34h23a4 4 0 0 1 4 4v3H9v-3a4 4 0 0 1 4-4z"/>',
  "extra-set-table":
    '<rect class="a" x="5" y="11" width="38" height="26" rx="4"/><circle class="w" cx="24" cy="24" r="7.5"/><path d="M11.5 16v16M11.5 16v5h0M36.5 16c-1.5 1-2 3-2 7h2v9"/>',
  "extra-clear-table":
    '<path class="a" d="M6 31h28l-2.5 7h-23z"/><path d="M8 26.5h24M10 22h20M39 26V8M34 13l5-5 5 5"/>',
  "extra-water-plants":
    '<path class="a" d="M9 22h21v17a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z"/><path d="M30 26l9-9M37 13l4 4M9 27c-4 0-4-6 0-6M13.5 22c0-6 12-6 12 0M42 23v2.5M38.5 27v2.5M44 29v2.5"/>',
  "extra-take-bins-out":
    '<path class="a" d="M12 15h24l-3 23H15z"/><path d="M9 10h30v5H9zM20 21v11M28 21v11"/><circle class="w" cx="16" cy="40" r="2.6"/><circle class="w" cx="32" cy="40" r="2.6"/>',
  "extra-clean-room":
    '<path d="M35 5L23 25"/><path class="a" d="M23 25l-10 6-5 11 14-2 8-10z"/><path d="M39 23l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2zM10 9l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/>',

  // ---------- Food & drink ----------
  "extra-lunch":
    '<circle class="a" cx="21" cy="28" r="14"/><circle class="w" cx="21" cy="28" r="7.5"/><circle cx="39" cy="10" r="4"/><path d="M39 2.5v1.5M45.5 10H44M43.6 5.4l1.2-1.2"/>',
  "extra-prepare-lunch":
    '<rect class="a" x="5" y="20" width="31" height="19" rx="4.5"/><circle class="w" cx="31" cy="29.5" r="2"/><path d="M13 17L41 8l-3.5 6.5L16 20"/>',
  "extra-cook-a-meal":
    '<path class="a" d="M5 22h29v6a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8z"/><path d="M34 25h9M13 16c0-3 3-3 3-6M21 16c0-3 3-3 3-6M29 16c0-3 3-3 3-6"/>',
  "extra-choose-a-snack":
    '<circle class="a" cx="13" cy="31" r="7.5"/><rect class="a" x="27" y="23.5" width="15" height="15" rx="3.5"/><path d="M19.5 10a5 5 0 1 1 7 4.5c-1.5.8-2.5 2-2.5 3.5M24 22h.01"/>',
  "extra-make-a-sandwich":
    '<path class="a" d="M7 37L24 9l17 28z"/><path d="M11.5 30h25M13 34c4-2.5 7 2.5 11 0s7 2.5 11 0"/>',
  "extra-eat-fruit":
    '<circle class="a" cx="14" cy="33" r="7.5"/><circle class="a" cx="33" cy="34.5" r="7.5"/><path d="M14 25.5c2-8 6.5-14 13-17.5M33 27c-1-8-3-14.5-6-19M27 8c4.5 0 8.5 2 9.5 5.5-4.5 1-7.5-.5-9.5-5.5z"/>',
  "extra-pack-lunch":
    '<path class="a" d="M12 15h24l2.5 27h-29z"/><path d="M12 15l3-7h18l3 7M19.5 23c0 3.5 9 3.5 9 0"/>',
  "extra-make-tea":
    '<path class="a" d="M7 18h25v14a8 8 0 0 1-8 8h-9a8 8 0 0 1-8-8z"/><path d="M32 22h3a4 4 0 0 1 0 8h-3M15 7c0 3-2 3-2 6M23 7c0 3-2 3-2 6"/>',

  // ---------- Going out ----------
  "extra-car-journey":
    '<path class="a" d="M5 33v-7a2 2 0 0 1 2-2h34a2 2 0 0 1 2 2v7z"/><path d="M12 24l4-9h15l6 9"/><circle class="w" cx="14" cy="34" r="4.5"/><circle class="w" cx="34" cy="34" r="4.5"/><path d="M23.5 15v9"/>',
  "extra-bus-ride":
    '<rect class="a" x="10" y="5" width="28" height="33" rx="5"/><path d="M10 22h28M15 11h18M14.5 38v4M33.5 38v4"/><circle class="w" cx="16" cy="30" r="2"/><circle class="w" cx="32" cy="30" r="2"/>',
  "extra-train-ride":
    '<rect class="a" x="11.5" y="5" width="25" height="31" rx="8"/><rect class="w" x="16" y="11" width="16" height="10" rx="2.5"/><circle cx="18" cy="28.5" r="1.6"/><circle cx="30" cy="28.5" r="1.6"/><path d="M16.5 36L12 43M31.5 36L36 43M14 40h20"/>',
  "extra-shopping":
    '<path d="M3 8h6l5 23h22l4-15H11.5"/><path class="a" d="M11.5 16H40l-4 15H14.5z"/><circle cx="17" cy="39" r="3"/><circle cx="33" cy="39" r="3"/>',
  "extra-doctor-appointment":
    '<rect class="a" x="5" y="14" width="38" height="27" rx="4.5"/><path d="M17 14v-4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4"/><path class="w" d="M21 21h6v5h5v6h-5v5h-6v-5h-5v-6h5z"/>',
  "extra-dentist-appointment":
    '<path class="a" d="M15 7c-5.5 0-8.5 4.5-7.5 10.5.8 5 3 8 3.8 14 .8 6.2 2.7 9.5 4.7 9.5 3 0 3-10 8-10s5 10 8 10c2 0 3.9-3.3 4.7-9.5.8-6 3-9 3.8-14C41.5 11.5 38.5 7 33 7c-4 0-5.5 2-9 2s-5-2-9-2z"/><path d="M16 14c1.5-1.5 3.5-2 5-1.5"/>',
  "extra-visit-family":
    '<path class="a" d="M7 22L24 7l17 15v19H7z"/><path class="w" d="M24 36s-7-4.5-7-9a3.5 3.5 0 0 1 7-1.2 3.5 3.5 0 0 1 7 1.2c0 4.5-7 9-7 9z"/>',
  "extra-meet-friends":
    '<circle class="w" cx="16" cy="15" r="5.5"/><circle class="a" cx="32" cy="15" r="5.5"/><path class="w" d="M5 39a11 11 0 0 1 22 0z"/><path class="a" d="M21 39a11 11 0 0 1 22 0z"/>',
  "extra-wait":
    '<path d="M11 6h26M11 42h26"/><path class="a" d="M14.5 6h19c0 8.5-9.5 12-9.5 18s9.5 9.5 9.5 18h-19c0-8.5 9.5-12 9.5-18S14.5 14.5 14.5 6z"/><path class="w" d="M19 38c1-3 3-4.5 5-6 2 1.5 4 3 5 6z"/>',
  "extra-cross-the-road":
    '<rect class="a" x="15.5" y="3" width="17" height="33" rx="5.5"/><circle class="w" cx="24" cy="11" r="3.6"/><circle class="w" cx="24" cy="19.5" r="3.6"/><circle class="w" cx="24" cy="28" r="3.6"/><path d="M24 36v8M17 44h14"/>',
  "extra-go-to-school":
    '<path class="a" d="M8 23h32v18H8z"/><path d="M5 23l19-11 19 11M24 12V3l8 3-8 3M20 41v-9h8v9M12.5 28h3M32.5 28h3"/>',
  "extra-return-home":
    '<path class="a" d="M10 23L24 11l14 12v18H10z"/><path d="M5 25L24 8l19 17M20 41V31h8v10"/>',

  // ---------- Play & move ----------
  "extra-walk":
    '<path class="a" d="M14 6c-4 0-5.5 5-5.5 9.5S10.5 23 14 23s4.5-3.5 4.5-7.5S17.5 6 14 6z"/><path class="a" d="M33 17c-3.5 0-4.5 5-4.5 9.5S30 34 33 34s5-3.5 5-7.5S36.5 17 33 17z"/><rect x="10" y="26" width="7.5" height="5.5" rx="2.7"/><rect x="29.5" y="37" width="7.5" height="5.5" rx="2.7"/>',
  "extra-run":
    '<path class="a" d="M14 35V22h8l3 4c4 2 8 2 12 4 3 1 6 3 6 5z"/><path d="M13 37h31M3 22h6M1.5 28.5h8M5 35h4M24 29l2.5-2.5M28.5 31l2.5-2.5"/>',
  "extra-cycle":
    '<circle class="a" cx="12" cy="31" r="8"/><circle class="a" cx="36" cy="31" r="8"/><path d="M12 31l8-14h12.5L36 31M20 17l6 14H12M30 11h5.5M17.5 13h5.5M26 31l6.5-14"/>',
  "extra-swim":
    '<circle class="a" cx="31" cy="13" r="5.5"/><path d="M8 24l10-6.5 6.5 6.5M5 32c3-2.2 6-2.2 9.5 0s6 2.2 9.5 0 6-2.2 9.5 0 6 2.2 9.5 0M5 40c3-2.2 6-2.2 9.5 0s6 2.2 9.5 0 6-2.2 9.5 0 6 2.2 9.5 0"/>',
  "extra-dance":
    '<circle class="a" cx="25" cy="9" r="4.5"/><path d="M25 14l-2 12 6.5 6 2 10M23 26l-8 6-2 9M24 17.5l-10-5M24.5 17.5L34 10"/><path class="a" d="M38 22v8.5a2.5 2.5 0 1 1-2-2.4V22l5-1.5"/>',
  "extra-stretch":
    '<circle class="a" cx="24" cy="12" r="4.5"/><path d="M24 17v12M24 29l-7.5 13M24 29l7.5 13M11 5l13 13M37 5L24 18"/>',
  "extra-football":
    '<circle class="a" cx="24" cy="24" r="17"/><path class="w" d="M24 16.5l6.5 4.5-2.5 7.5h-8L17.5 21z"/><path d="M24 7v9.5M30.5 21l9.5-3M28 28.5l5 8.5M20 28.5l-5 8.5M17.5 21L8 18"/>',
  "extra-play-outside":
    '<circle class="a" cx="19" cy="18" r="11"/><path d="M19 29v13M10 42h30M19 33l-4-3M19 30l4-4"/><circle cx="38" cy="10" r="4"/>',

  // ---------- Quiet & calm ----------
  "extra-take-a-break":
    '<circle class="a" cx="24" cy="24" r="17"/><path d="M20 17v14M28 17v14"/>',
  "extra-listen-to-music":
    '<path class="a" d="M7 18h7.5L24 10v28l-9.5-8H7z"/><path d="M30 18c2.3 2.3 2.3 9.7 0 12M35.5 13c5.5 5.5 5.5 16.5 0 22"/>',
  "extra-draw":
    '<path class="a" d="M34 5l9 9-18 18-11 2 2-11z"/><path d="M30 9l9 9M5 42c4-4 6.5 2 10.5-2s6.5 2 10.5-2"/>',
  "extra-read-a-book":
    '<path class="a" d="M12 7h23a2 2 0 0 1 2 2v31H14a4 4 0 0 1-4-4V9a2 2 0 0 1 2-2z"/><path d="M10 36a4 4 0 0 1 4-4h23"/><path class="w" d="M28 7v12l-3-2.2-3 2.2V7"/>',
  "extra-sit-quietly":
    '<circle class="a" cx="24" cy="10" r="4.5"/><path d="M24 15v11M13 22l11 4 11-4"/><path class="a" d="M9 37c4-6 10-8.5 15-8.5S35 31 39 37z"/>',
  "extra-use-headphones":
    '<path d="M8 30v-6a16 16 0 0 1 32 0v6"/><rect class="a" x="5.5" y="27" width="10" height="14" rx="3.5"/><rect class="a" x="32.5" y="27" width="10" height="14" rx="3.5"/>',
  "extra-ask-for-help":
    '<path class="a" d="M14 27V14a2.6 2.6 0 0 1 5.2 0v9V10a2.6 2.6 0 0 1 5.2 0v13V12a2.6 2.6 0 0 1 5.2 0v12-7a2.6 2.6 0 0 1 5.2 0v12c0 7.5-5.3 13-12.5 13-5 0-8-2.6-10.2-6l-5-8a2.6 2.6 0 0 1 4.3-3z"/>',
  "extra-choose-an-activity":
    '<rect class="w" x="7" y="7" width="15" height="15" rx="3.5"/><rect class="a" x="26" y="7" width="15" height="15" rx="3.5"/><rect class="w" x="7" y="26" width="15" height="15" rx="3.5"/><rect class="w" x="26" y="26" width="15" height="15" rx="3.5"/><path d="M30 14.5l2.5 2.5 4.5-5"/>',

  // ---------- Grown-up tasks ----------
  "extra-start-work":
    '<rect class="a" x="5" y="14" width="38" height="25" rx="4.5"/><path d="M17 14v-4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M5 25h38"/><rect class="w" x="21" y="22" width="6" height="6" rx="1.5"/>',
  "extra-check-emails":
    '<rect class="a" x="5" y="11" width="38" height="26" rx="3.5"/><path d="M6.5 13.5L24 26l17.5-12.5"/>',
  "extra-meeting":
    '<path class="a" d="M6 8h22a2.5 2.5 0 0 1 2.5 2.5v12A2.5 2.5 0 0 1 28 25H16l-6 5v-5H6a2.5 2.5 0 0 1-2.5-2.5v-12A2.5 2.5 0 0 1 6 8z"/><path d="M35 16h7a2.5 2.5 0 0 1 2.5 2.5v12A2.5 2.5 0 0 1 42 33h-2v5l-6-5h-9a2.5 2.5 0 0 1-2.5-2.5V29"/>',
  "extra-take-notes":
    '<rect class="a" x="9" y="9" width="25" height="33" rx="3"/><path d="M15 5v8M21.5 5v8M28 5v8M15 21h13M15 27h13M15 33h7"/><path d="M41 18l-6 16"/>',
  "extra-finish-work":
    '<path d="M10 43V5"/><path class="a" d="M10 7h27l-5 8.5 5 8.5H10z"/><path class="w" d="M19 7h9v8.5h-9zM28 15.5h-9V24h9z"/>',
  "extra-plan-tomorrow":
    '<rect class="a" x="9" y="7" width="30" height="35" rx="3.5"/><path d="M18 7V4h12v3M15.5 18l2.5 2.5 4.5-4.5M26 18h7M15.5 29l2.5 2.5 4.5-4.5M26 29h7"/>',
  "extra-pay-bills":
    '<rect class="a" x="3" y="11" width="32" height="22" rx="3.5"/><path d="M3 18h32M9 27h8"/><circle class="w" cx="36" cy="32" r="8.5"/><path d="M38.5 28.5c-.6-.7-1.5-1-2.5-1-1.7 0-2.6 1-2.6 2.2 0 2.8 5.2 1.6 5.2 4.4 0 1.2-1 2.2-2.6 2.2-1 0-2-.4-2.6-1.1"/>',
  "extra-check-calendar":
    '<rect class="a" x="5" y="9" width="38" height="33" rx="4.5"/><path d="M5 18h38M15 5v8M33 5v8"/><rect class="w" x="12" y="24" width="8" height="7" rx="1.8"/><path d="M27 27.5h9M27 34.5h9M13 36h6"/>',

  // ---------- Changes ----------
  "extra-change-of-plan":
    '<circle class="a" cx="24" cy="24" r="18"/><path d="M14.5 20.5a10.5 10.5 0 0 1 18-4.5M33.5 27.5a10.5 10.5 0 0 1-18 4.5M33 9.5V16h-6.5M15 38.5V32h6.5"/>',
  "extra-something-different":
    '<circle class="a" cx="12" cy="24" r="7.5"/><rect class="w" x="29" y="16.5" width="15" height="15" rx="3"/><path d="M20 19.5h7.5l-3-3M27.5 28.5H20l3 3"/>',
  "extra-activity-cancelled":
    '<rect class="a" x="7" y="7" width="34" height="34" rx="7"/><path d="M17 17l14 14M31 17L17 31"/>',
  "extra-choose-an-alternative":
    '<path d="M24 3v41M17 44h14"/><path class="a" d="M24 9h14l4.5 4.5L38 18H24z"/><path class="w" d="M24 22H10l-4.5 4.5L10 31h14z"/>',
  "extra-free-time":
    '<path class="a" d="M24 5c-7.5 0-12.5 5.5-12.5 12.5 0 8.5 7.5 14.5 12.5 16.5 5-2 12.5-8 12.5-16.5C36.5 10.5 31.5 5 24 5z"/><path d="M24 34l-2 3h4zM24 37c-3.5 3 3.5 4 0 7.5M18 13a6 6 0 0 1 4-3"/>',

  // ---------- Bedtime ----------
  "extra-put-toys-away":
    '<path class="a" d="M7 24h34v17H7z"/><path d="M5 19h38v5H5zM20 31h8"/><circle cx="16" cy="12.5" r="4.5"/><path d="M26 17l4.5-9 4.5 9z"/>',
  "extra-close-curtains":
    '<rect x="8" y="7" width="32" height="34" rx="2"/><path class="a" d="M8 7h14c-2.5 10-2.5 22 0 34H8zM40 7H26c2.5 10 2.5 22 0 34h14z"/><path d="M4 6h40"/>',
  "extra-choose-a-story":
    '<rect class="a" x="7" y="9" width="9" height="31" rx="2"/><rect class="w" x="18" y="13" width="9" height="27" rx="2"/><path class="a" d="M29.5 14.5l7.2-2 6.8 26-7.2 2z"/><path d="M5 40h38M11.5 15v4M22.5 19v4"/>',
  "extra-set-alarm":
    '<circle class="a" cx="24" cy="26" r="14.5"/><path d="M24 17.5V26l5.5 4M7.5 12l6.5-5.5M40.5 12L34 6.5M14 40l-3 3M34 40l3 3"/>',
  "extra-say-goodnight":
    '<path class="a" d="M26 7a17 17 0 1 0 15 23A13.5 13.5 0 0 1 26 7z"/><path class="w" d="M37 6l1.3 3.2 3.2 1.3-3.2 1.3L37 15l-1.3-3.2-3.2-1.3 3.2-1.3z"/><path d="M17 27c1.5 1.5 3.5 1.5 5 0"/>',
  "extra-put-clothes-away":
    '<path d="M24 15a4.5 4.5 0 1 1 4.5-4.5"/><path class="a" d="M24 15L5.5 31.5A2.2 2.2 0 0 0 7 35.5h34a2.2 2.2 0 0 0 1.5-4z"/>',

  // ---------- Symbols for your own cards ----------
  star: '<path class="a" d="M24 5.5l5.6 11.6 12.8 1.6-9.4 8.8 2.4 12.7L24 34l-11.4 6.2L15 27.5l-9.4-8.8 12.8-1.6z"/>',
  heart:
    '<path class="a" d="M24 40S8 30 8 18a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 12-16 22-16 22z"/>',
  home: '<path class="a" d="M8 22L24 8l16 14v19H8z"/><path d="M20 41V30h8v11"/>',
  smile:
    '<circle class="a" cx="24" cy="24" r="17"/><path d="M18 20h.01M30 20h.01M17 28c3.5 4.5 10.5 4.5 14 0"/>',
  sun: '<circle class="a" cx="24" cy="24" r="8.5"/><path d="M24 5v5M24 38v5M5 24h5M38 24h5M10.6 10.6l3.5 3.5M33.9 33.9l3.5 3.5M37.4 10.6l-3.5 3.5M14.1 33.9l-3.5 3.5"/>',
  leaf: '<path class="a" d="M9 39C7 21 19 8 41 7c0 21-12 33-32 32z"/><path d="M9 39l19-19"/>',
  paw: '<ellipse class="a" cx="24" cy="31" rx="9.5" ry="8.5"/><circle class="a" cx="11.5" cy="20" r="4"/><circle class="a" cx="19.5" cy="11.5" r="4"/><circle class="a" cx="28.5" cy="11.5" r="4"/><circle class="a" cx="36.5" cy="20" r="4"/>',
  car: '<path class="a" d="M5 33v-7a2 2 0 0 1 2-2h34a2 2 0 0 1 2 2v7z"/><path d="M12 24l4-9h15l6 9"/><circle class="w" cx="14" cy="34" r="4.5"/><circle class="w" cx="34" cy="34" r="4.5"/>',
  gift: '<rect class="a" x="7" y="18" width="34" height="23" rx="3"/><path d="M5 13h38v5H5zM24 13v28M24 13c-3-6-11-7-11-2s8 2 11 2c3 0 11 3 11-2s-8-4-11 2z"/>',
  ball: '<circle class="a" cx="24" cy="24" r="17"/><path d="M7.5 20c8 3 25 3 33 0M7.5 28c8-3 25-3 33 0"/>',
  phone:
    '<rect class="a" x="13" y="5" width="22" height="38" rx="5"/><path d="M21 37h6"/>',
  people:
    '<circle class="w" cx="16" cy="15" r="5.5"/><circle class="a" cx="32" cy="15" r="5.5"/><path class="w" d="M5 39a11 11 0 0 1 22 0z"/><path class="a" d="M21 39a11 11 0 0 1 22 0z"/>',
};

export type CategoryId =
  | "popular"
  | "morning"
  | "care"
  | "food"
  | "learning"
  | "play"
  | "calm"
  | "home"
  | "out"
  | "bedtime"
  | "changes"
  | "grownup"
  | "mine";

/** Each category: soft tile background and the stronger accent fill. */
export const CATEGORY_COLOURS: Record<
  string,
  { tile: string; accent: string }
> = {
  morning: { tile: "#FFF1D6", accent: "#FFC64D" },
  care: { tile: "#DDF3FF", accent: "#7CC8F2" },
  food: { tile: "#FFE4DC", accent: "#FF9C7D" },
  learning: { tile: "#E7E6FF", accent: "#9C97F5" },
  play: { tile: "#DDF6E8", accent: "#6FD3A0" },
  calm: { tile: "#E2F4F1", accent: "#8DD5C8" },
  home: { tile: "#F3E9FF", accent: "#C7A2F5" },
  out: { tile: "#FFEFD9", accent: "#F7B267" },
  bedtime: { tile: "#E3E7FB", accent: "#8E9CE8" },
  changes: { tile: "#FFE6EF", accent: "#F59BBB" },
  grownup: { tile: "#E8EEF5", accent: "#9DB2CC" },
  "school-arrival": { tile: "#E5F1FC", accent: "#8CBEEF" },
  "school-learning": { tile: "#EDE9FE", accent: "#AA9BED" },
  "school-pe": { tile: "#DDF6E8", accent: "#6FD3A0" },
  "school-lunch": { tile: "#FDEBDC", accent: "#F4AE76" },
  "school-travel": { tile: "#E2F4EC", accent: "#82C9A7" },
  mine: { tile: "#FFF3C4", accent: "#FFD54A" },
};

/** Symbols offered when a parent creates their own card. */
export const CUSTOM_ICON_CHOICES = [
  "star",
  "heart",
  "home",
  "smile",
  "sun",
  "leaf",
  "paw",
  "car",
  "gift",
  "ball",
  "phone",
  "people",
];
