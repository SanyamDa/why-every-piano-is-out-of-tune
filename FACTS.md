# Fact sheet: Why every piano is slightly out of tune on purpose

**[computed]** = produced by `model.js` on this page and checked in node against published values (see "Model checks").

Units and symbols: a *cent* is 1/1200 of an octave (1/100 of an equal-tempered semitone); Hz = vibrations per second; B = the stiffness (inharmonicity) coefficient of a string. A4 = 440 Hz is the page's reference pitch (a choice; the arithmetic does not depend on it).

## Sources opened

1. **Benson** = D. J. Benson, *Music: A Mathematical Offering* (Cambridge UP; author's free PDF); the sections cited below were read. https://homepages.abdn.ac.uk/d.j.benson/pages/html/music.pdf
2. **Ellis/Helmholtz** = H. Helmholtz, *On the Sensations of Tone*, 3rd English ed. (1895), with A. J. Ellis's Appendix XX. Archive.org scan; text read, and the page image of p. 485 checked by eye. https://archive.org/details/onsensationsofto00helmrich
3. **Railsback 1938**, "Scale Temperament as Applied to Piano Tuning," JASA 9, 274. doi 10.1121/1.1902056 . ABSTRACT ONLY (paywalled).
4. **Young 1952**, "Inharmonicity of Plain Wire Piano Strings," JASA 24, 267-273. doi 10.1121/1.1906888 . ABSTRACT ONLY.
5. **Fletcher 1964**, "Normal Vibration Frequencies of a Stiff Piano String," JASA 36, 203-209. doi 10.1121/1.1918933 . ABSTRACT ONLY.
6. **Fletcher, Blackham & Stratton 1962**, "Quality of Piano Tones," JASA 34, 749-761. doi 10.1121/1.1918192 . ABSTRACT ONLY.
7. **Hinrichsen 2012**, "Entropy-based tuning of musical instruments," Rev. Bras. Ensino Fis. 34. doi 10.1590/s1806-11172012000200004 . Read in full as https://arxiv.org/abs/1203.5101
8. **Giordano 2015**, "Explaining the Railsback stretch in terms of the inharmonicity of piano tones and sensory dissonance," JASA 138, 2359-2366. doi 10.1121/1.4931439 . ABSTRACT ONLY.
9. **McDermott, Lehr & Oxenham 2010**, "Individual Differences Reveal the Basis of Consonance," Current Biology 20, 1035-1041. doi 10.1016/j.cub.2010.04.019 . ABSTRACT ONLY (PubMed 20493704).
10. **Mulder 1978**, "A striving toward equal temperament: Prince Tsai-yu in 1595 at Peking, and Simon Stevin shortly thereafter at Amsterdam," JASA 64, S151. doi 10.1121/1.2003911 . Meeting abstract (that is the whole item).
11. **Malina 2010**, "Amateur and Pioneer: Simon Stevin (ca. 1548-1620) about Music Theory," Bridges 2010, 311-316. Read in full. https://archive.bridgesmathart.org/2010/bridges2010-311.pdf

## Pure intervals, cents and the comma

| Claim on the page | Source |
|---|---|
| Octave 2:1, fifth 3:2, major third 5:4 are the pure ratios. A fifth is seven piano keys up and a major third four, counting black and white; a major chord is a note (its root) plus its major third and its fifth; sharps and flats mark the black keys. | Benson 5.2, 5.12; Hinrichsen §2 |
| A cent is 1/100 of an equal-tempered semitone, 1200 to the octave. | Hinrichsen Fig. 1 caption; Benson 5.4 |
| Pure fifth 701.955 cents, pure major third 386.314 cents. | [computed] |
| Twelve fifths up and seven octaves down returns "almost exactly where you started"; the difference, the Pythagorean comma, is 3^12/2^19 = 1.013643, 23.460 cents. | Benson 5.2-5.3, 5.14 (23.4600104); [computed] |
| 1.5^12 = 129.75 against 2^7 = 128. | [computed] 129.746 |
| It can never close: 3^12 is odd and 2^19 is even. More generally no stack of pure fifths equals a stack of octaves ("the Pythagorean spiral never joins up"). | arithmetic; Benson 5.3 |
| Four pure fifths less two octaves is 21.506 cents wider than a pure major third (81:80, the syntonic comma). | Benson 5.8, exercise; Malina p. 314; [computed] |
| In equal temperament each fifth is 1.955 cents narrow, each major third 13.686 cents wide. | [computed]; Ellis p. 485 ("2 cents too close"); Benson 5.14 ("about 14 cents sharper"); Malina p. 314 |
| While the ring is open, the thirds from E♭, B♭ and F straddle the break and have no fixed size, so the page shows "?" for them, gives no average, and switches off those three chords (F, B♭, E♭). | arithmetic: they need positions 13 to 15 of a 13-note chain |
| However the ring is closed, the twelve major-third errors add to 12 x 21.506 - 4 x 23.460 = 164.24 cents, an average of 13.686. Each fifth is counted in four thirds. "Average" counts wide as plus and narrow as minus. | [computed]; proof in one line; checked on 2,000 random closed rings |
| Ring drawn with the leftover 15 times too large: true angle on a ring seven octaves round is 23.46/8400 x 360 = 1.0 degree; drawn 15.1 degrees. Each piece's own change is exaggerated by the same factor. | [computed] |

## Beats

| Claim | Source |
|---|---|
| A string sounds a series of partials near 1, 2, 3... times the lowest. | Hinrichsen §2 eq. 1 |
| In a fifth, partial 3 of the low note and partial 2 of the high note nearly meet; beats per second = the difference (3 x low - 2 x high). Third: 5 and 4. | Ellis p. 491 (worked examples: 200:301 beats 2; 400:501 beats 4); [computed] reproduces both |
| Listeners judge an interval by these coinciding partials; beats are how tuners judge it. | Hinrichsen §4 |
| A3-E4 in equal temperament: 660.00 against 659.26, 0.74 beats per second (0.745). A3-C#4: 1100.00 against 1108.73, 8.73 per second. | [computed] |
| Start C against end C (C4 and the comma above): 3.57 beats per second between the lowest partials. | [computed] |

## Tunings compared

| Claim | Source |
|---|---|
| Quarter-comma meantone: fifths 696.578 cents, major thirds pure where the chain allows; wolf fifth 737.637 (35.68 wide); four thirds 41.059 wide. | Benson 5.12 (great diesis 41.059); Ellis p. 484 (696.6); [computed] |
| Pythagorean with the whole comma in one fifth: that fifth is 678.495 cents, 23.46 narrow; eight thirds 21.51 wide, four 1.95 narrow. | [computed] |
| The wolf is usually placed at G#-Eb; it could go elsewhere. "Wolf": "it was howling like a wolf". | Benson 5.12 ("C#-Ab, or wherever else it may happen to be placed"); Ellis p. 549 (Eb:G#); Malina p. 315 |
| Meantone tunings (as a family) were popular in the 15th and 16th centuries. The page does not date the quarter-comma version on its own. | Malina p. 315 ("A popular method of the 15th and 16th centuries... was the meantone temperament") |
| In any meantone every key sounds like every other until the wolf is reached; equal temperament makes all keys essentially equivalent. (Page wording: "you can start a tune on any note, and every major chord is a little off.") | Benson 5.12, 5.14 |

## Stiff strings (the separate, second reason)

| Claim | Source |
|---|---|
| A real string is part-way between an ideal string and a stiff bar, so its partials run sharp: f_n proportional to n sqrt(1 + B n^2). | Hinrichsen §3 eq. 3; Fletcher 1964 abstract (f_n = n f1 [(1+Bn^2)/(1+B)]^(1/2), agreed with an upright piano) |
| Middle C's second partial is about 1.2 cents sharp of an ideal string's; from there up, inharmonicity doubles every eight semitones; about the same in the six pianos measured. (Page: "a rule published in 1952 from measurements of six pianos".) Below middle C it is less in large pianos. | Young 1952 abstract |
| B at middle C = 3.47 x 10^-4; partial 8 is 18.7 cents sharp, partial 16 is 73 cents sharp, measured against whole multiples of the string's own first partial. | [computed] from Young's 1.2 cents and Fletcher's formula |
| Octave from middle C: lower partial 2 meets upper partial 1 at 0.90 cents wide; 4 with 2 at 1.95; 6 with 3 at 3.68. | [computed] |
| With stiff strings the two series cannot be matched exactly; the compromise is to raise the upper note slightly ("stretch"). 4:2 and 6:3 are matching schemes in use; the amount is partly taste. | Hinrichsen §4 ("not strictly defined but rather a matter of taste") |
| Pianos measured straight after tuning show a marked stretching of octaves, more at the ends of the keyboard. | Railsback 1938 abstract |
| Predicting the least-rough tuning from measured piano tones gives much the same stretch as Railsback's. | Giordano 2015 abstract |
| Adding up 2:1-matched octaves from middle C: top C (C8) lands about 31 cents sharp in this model. | [computed] 30.6; model result, not a measurement |
| Synthetic tones below middle C needed inharmonic partials to sound piano-like to a jury. | Fletcher et al. 1962 abstract |

## Real tuning and history

| Claim | Source |
|---|---|
| Ellis, *Sensations of Tone* p. 485: three Broadwood grands by "best tuners"; line 5 (cents above C) 0 101 199 299 399 500 598 696 800 899 999 1100 1200; line 3: 0 99 200 305 411 497 602 707 805 902 1003 1102 1206. Ellis calls line 5 the best. Largest departure 4 cents (line 5), 11 cents (line 3). | page image checked; [computed] differences |
| "It takes a quick man three years to learn how to tune a piano well in equal temperament by estimation of ear." 2 cents "lies on the very boundary of perception by ear". | Ellis p. 485, page image checked. Ellis wrote the sentence himself and credits the information: "as I learn from Mr. A. J. Hipkins". Hipkins was "of Messrs. J. Broadwood and Sons'" (same book, Appendix XX). The page says Ellis wrote it on Hipkins's word. |
| Tuners set one octave by fifths and fourths, then copy it out in octaves. | Ellis pp. 485, 491 |
| Equal temperament on English pianos "did not become a trade usage till 1846"; some Hamburg organs are reported equal long before. | Ellis pp. 548-549 (Ellis's account, via Hipkins and Schmahl) |
| Zhu Zaiyu (Tsai-yu), a Ming prince, computed the 12th root of 2 by abacus "correct to nine decimals", late 1500s; Simon Stevin computed the figures shortly after, about 1600, in a treatise unprinted until the 19th century. | Mulder 1978; Malina 2010 p. 311 |
| Meantone, popular 1400s-1500s, spread its excess to fifths between little-used notes; one far-out fifth "was howling like a wolf". | Malina p. 315 |
| Whether Bach meant the *Well-Tempered Clavier* for equal temperament: Benson calls that "a common misconception", thinks an irregular temperament likelier, and notes there is evidence the other way. | Benson 5.13, footnote 16 |

## Questions

| Claim | Source |
|---|---|
| Singers and unfretted strings can adjust as they go; keyboards had to fix each pitch. | Malina p. 314 |
| Retuning every chord to pure makes pitch drift: after one common chord loop, by 81:80 (21.5 cents) down. | Benson 5.11 |
| 53 pure fifths overshoot 31 octaves by 3.6 cents. | Benson 5.3 ("the 53rd is closer"); [computed] 3.615 |
| Beats are not the whole of consonance: across 250+ listeners, liking for harmonic spectra tracked liking for consonant chords; dislike of beats did not consistently. | McDermott et al. 2010 abstract |

## Simplifications stated on the page

- Tones are synthesised: 8 whole-number partials per note, level falling as 1/n, slow fade, no hammer noise. Obj. 45.4 uses 8 stiff-string partials from the formula. Real piano partials are uneven (Hinrichsen §4).
- Obj. 45.2's loudness band is |cos(pi x beat rate x t)|: two partials of equal strength.
- The hammer, strings, ring and keyboard are illustrations. The wire in Obj. 45.4 is drawn far too thick, and the page says so (label on wide screens, caption on phones).
- Obj. 45.1-45.3 use exact whole-number partials (no stiffness), so the two causes stay apart. Said in the note under Obj. 45.2.
- Obj. 45.4 uses Young's rule, which describes strings from middle C upward.

## Model checks (`node`, all pass)

Comma 23.4600104 (Benson), syntonic comma 21.506 (Benson), great diesis 41.059 (Benson), meantone fifth 696.6 (Ellis), equal fifth 1.954-1.955 narrow (Farey via Ellis p. 548), Ellis's beat examples 200:301 = 2 and 400:501 = 4, Young's 1.2 cents.

## Order on the page

Obj. 45.4 asks for a prediction. That partials run sharp, the partial chart, the octave lab and the section on stretched octaves all stay hidden until the reader answers or skips. Keep the text above the question free of the direction of the effect.

## Not claimed

No "key characters" or emotional effects as fact; no claim that equal temperament was one person's invention; no claim that simple ratios fully explain consonance.
