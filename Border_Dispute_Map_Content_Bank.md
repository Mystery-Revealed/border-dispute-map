# Border Dispute Map — Content Bank
### All student-facing copy for the app. 5th-grade reading level. TEKS 7.4C, 7.21A, 7.21B.

**Structure notes for the build (Pattern B):** One self-contained HTML file. One SVG map of Texas/Mexico/the U.S. Southwest, c. 1846–1850, over a parchment texture. Three toggle tabs above the map switch between layers; only one layer's zones/lines are visible+interactive at a time, with a short crossfade/transition between them. Clicking a shaded zone, a claim line, or a marker opens the fixed story card (fork Battle Map of the Revolution's `#card` component and focus/ESC/close behavior). Layer 3 ends with a button-triggered animated reveal (the "money moment" — Texas's old claim line pulls back to today's shape). No storage; all state in memory.

**Data shape sketch** (Opus can refine): `{layers:[{id, tabLabel, introLine, zones:[{id, kind:'zone'|'line'|'marker'|'hoverstate', label, hoverLabel, card:{title, img, alt, text:[...]}}]}]}`

**Geography notes for the build** (so Opus doesn't have to re-research — plot approximately, not survey-precise):
- **Nueces River:** runs roughly SW→NE, mouth at Corpus Christi Bay (~27.8°N, 97.4°W), headwaters up near Uvalde/Cotulla.
- **Rio Grande:** mouth near Brownsville/Matamoros (~25.9°N, 97.1°W), runs NW through Laredo and Eagle Pass toward El Paso — this is today's actual TX–Mexico border.
- **The Nueces Strip:** the wedge of land between those two rivers, South Texas.
- **The Mexican Cession (1848):** all of modern California, Nevada, Utah; most of Arizona (the Gadsden Purchase strip along the far south came later in 1854 — leave it out); the western/southern part of New Mexico; a small SW corner of Colorado; a small SW corner of Wyoming.
- **Texas's pre-1850 claim:** followed the Rio Grande north from El Paso, cutting through the middle of New Mexico Territory (Texas claimed Santa Fe), continuing north into southern Colorado and a sliver of SE Wyoming, then back east — a long panhandle-shaped claim.
- **Post-Compromise Texas shape:** the claim above gets cut back to today's actual western/northern border (the vertical line near 103°W, the panhandle, the horizontal line near 36°30'N) — this is the "Texas gets its shape" reveal target.

---

## Title & intro

**Title:** Border Dispute Map
**Tagline:** One line. Two claims. Watch the map settle.
**Intro:** In 1846, nobody could agree where Texas ended. Mexico drew the line one place. Texas and the United States drew it somewhere else — over 100 miles farther south. That argument helped start a war. Use the three tabs to watch the border move from a fight into the shape of Texas you know today.
**Hint line (under the tabs):** Tap a shaded area, a line, or a marker for its story.

---

## Layer 1 — "The Disputed Strip"

**Tab label:** 1. The Disputed Strip
**Layer intro line (shown above the map):** Where did Texas end? Mexico and the United States gave two different answers.

### Zone/line: Mexico's Claim — the Nueces River
**Title:** Mexico's Claim: The Nueces River
**Body:**
1. Mexico said Texas had always ended at the Nueces River. That was the line used back when Texas was still part of Mexico.
2. In Mexico's eyes, everything south of the Nueces — all the way to the Rio Grande — was still Mexican land.
3. When U.S. troops crossed the Nueces in 1846, Mexico did not see a border crossing. Mexico saw an invasion.

### Zone/line: Texas's Claim — the Rio Grande
**Title:** Texas's Claim: The Rio Grande
**Body:**
1. Texas said its border ran all the way to the Rio Grande, more than 100 miles farther south than the Nueces.
2. Texas pointed to 1836, when Santa Anna signed a treaty after San Jacinto agreeing to the Rio Grande line.
3. When Texas joined the United States in 1845, the U.S. backed the Rio Grande claim too.

### Marker: The Spark — fighting on the strip
**Title:** The Spark: Fighting on the Strip
**Img:** vignette-river-marker.jpg
**Alt:** A weathered wooden boundary marker stands on a brushy South Texas riverbank, the disputed strip stretching away on both sides.
**Body:**
1. In spring 1846, U.S. troops marched to the Rio Grande and built a fort across the river from the Mexican town of Matamoros.
2. Mexico still called this Mexican soil. Soon, shots broke out between the two armies.
3. President Polk told Congress that Mexico had shed "American blood on American soil" — using the U.S. claim to ask for war. This was the U.S. side of the story: to Mexico, U.S. troops were the ones on foreign ground.
4. Congress agreed with Polk, and the U.S.–Mexican War began.

**Build note (framing):** Present Polk's line as a quote and a claim, not a settled fact — the card text above already does this ("using the U.S. claim," "this was the U.S. side of the story"). Don't let the UI state it as neutral narration.

---

## Layer 2 — "The Treaty"

**Tab label:** 2. The Treaty (1848)
**Layer intro line:** In 1848, a treaty ended the war and redrew the map of North America.

### Main zone: The Treaty of Guadalupe-Hidalgo
**Title:** The Treaty of Guadalupe-Hidalgo, 1848
**Img:** vignette-treaty-table.jpg
**Alt:** Two delegations sit at a long wooden table signing a treaty document by lamplight, national flags nearby.
**Body:**
1. The U.S.–Mexican War ended with a treaty signed in the town of Guadalupe Hidalgo.
2. Two big things changed on the map. First, the border question was settled — the Rio Grande became the official line between Texas and Mexico.
3. Second, Mexico gave up a huge piece of land in the north: more than half of everything Mexico had held before the war.
4. That land became most or all of California, Nevada, Utah, and Arizona, plus parts of New Mexico, Colorado, and Wyoming. The U.S. paid Mexico $15 million for it — but the deal was made under the pressure of a war Mexico had just lost.

**Hover states (light up on hover, one-line tooltip each — no separate card needed):**
| Region | Hover tooltip |
|---|---|
| California | Became a state just two years later, in 1850, once gold was found. |
| Nevada | Stayed a territory until silver strikes helped it become a state in 1864. |
| Utah | Home to the Ute, Paiute, Shoshone, and Navajo nations long before 1848. |
| Arizona | Most of Arizona came from this treaty; a small southern strip was added later, in 1854. |
| New Mexico (part) | Became a U.S. territory in 1850 — and its eastern edge is exactly what Texas argued over next (see Layer 3). |
| Colorado (part) | Only the southwest corner came from this treaty; the rest joined the U.S. from other land deals. |
| Wyoming (part) | Just a small southwest corner — most of Wyoming came from the Louisiana Purchase. |

### Second card: What This Looked Like From Mexico
*(Fair-framing card — reachable from a "See Mexico's side" button/link on the main Treaty card, or shown as a linked second page of the same card.)*
**Title:** What This Looked Like From Mexico
**Body:**
1. For Mexico, this treaty was a hard loss, not just a line moving on a map.
2. Mexico gave up nearly half of its entire country — homes, ranches, and towns that Mexican families had lived in for generations.
3. Thousands of Mexican citizens now found themselves living inside U.S. borders overnight. The treaty promised to protect their property and rights — but many of those promises were broken in the years that followed.
4. Understanding both sides — a border settled for the U.S., a homeland cut in half for Mexico — is how we understand what 1848 really meant.

---

## Layer 3 — "The Deal"

**Tab label:** 3. The Deal (1850)
**Layer intro line:** Two years later, Texas made a deal that finally gave the state the shape we know today.

### Zone: Texas's Big Claim
**Title:** Texas's Big Claim
**Body:**
1. Even after 1848, Texas still claimed more land than just the border strip.
2. Texas said its territory reached north along the Rio Grande, past Santa Fe, almost to Wyoming — a long panhandle of land cutting straight through the brand-new New Mexico Territory.
3. Both Texas and New Mexico Territory claimed Santa Fe. By 1850, this argument was close to starting a second war.

### Zone/trigger: The Compromise of 1850
**Title:** The Compromise of 1850
**Body:**
1. Congress worked out a deal. Texas agreed to give up its claim to the Santa Fe panhandle land.
2. In exchange, the United States paid Texas $10 million — enough to pay off the debts left over from the Republic of Texas.
3. Texas kept the land that is Texas today.

**Reveal button label:** See the Trade
**Reveal caption (appears after the animation completes):** This is why the map looks like this. The line Texas traded away in 1850 is the same northern and western border Texas still has today.

---

## Footer
Made for 7th Grade Texas History · TEKS 7.4C, 7.21A, 7.21B

---

## Higgsfield asset list
1. **Base map texture** — blank aged parchment, no geography, no coastlines, no text (per [[higgsfield-image-workflow]] pattern: extreme close-up macro texture, edge-to-edge, explicitly exclude desk/table/books/quill/room/vignette framing). ~1100px wide target after compression.
2. **vignette-river-marker.jpg** — a weathered wooden boundary marker on a brushy South Texas riverbank, disputed strip visible on both sides, dawn/warm light, no text/logos. 16:9. Used on the Layer 1 "Spark" card.
3. **vignette-treaty-table.jpg** — two delegations at a long wooden table signing a treaty document by lamplight, Mexican and U.S. flags nearby, dignified, no gore. 16:9. Used on the Layer 2 Treaty card.

---
### Copy checklist (Fable phase)
- [x] Sentences short; hard words defined on first use (treaty, cession, panhandle, territory)
- [x] Polk's "American blood on American soil" framed as a claim/quote, not neutral fact
- [x] Mexican-perspective card present and substantive (standards' evenhandedness rule) — names the scale of loss and the broken property-rights promises
- [x] Compromise of 1850 explains the $10M as Republic-debt payoff, not just a land trade
- [x] No caricature; both nations' claims presented with their own reasoning intact
