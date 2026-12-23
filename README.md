# *Merkurius*: a mathematical study

*Merkurius* (1996) is a piece for solo piano by Christopher Yamba, from *Planeterna*, a cycle of
works named after planets and moons of the solar system. This repository reads the score as a
mathematical object. Its meter, motifs, harmony and counterpoint turn out to be built from a
small set of exact symmetries.

**Read the article:** [*The Symmetry Architecture of Merkurius*](paper/Merkurius_Mathematical_Analysis.pdf) (PDF, 18 pages, edition 1.2)

![Bars 5 to 26 and bars 48 down to 27 have identical time signatures, column by column.](paper/figures/01_meter_palindrome.png)

## Watch and listen

Four versions, each with the score on screen. Click a picture to play it on YouTube, or
[play all four in order](https://www.youtube.com/playlist?list=PLE5gI5cpWfco).

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://youtu.be/4FjGE0QK_YU"><img src="https://i.ytimg.com/vi/4FjGE0QK_YU/maxresdefault.jpg" alt="Watch on YouTube: Merkurius for piano"></a><br>
      <b>Piano, the original (1996).</b> The score moves with the music, above a map of every note.<br>
      <a href="https://youtu.be/4FjGE0QK_YU">▶ Watch on YouTube</a> · <a href="https://musescore.com/user/37966796/scores/42342861">Score on MuseScore</a>
    </td>
    <td width="50%" valign="top">
      <a href="https://youtu.be/TRKUFrRogeQ"><img src="https://i.ytimg.com/vi/TRKUFrRogeQ/maxresdefault.jpg" alt="Watch on YouTube: Day: Merkurius for orchestra"></a><br>
      <b>Day, for orchestra.</b> Quick, dry and glittering. The wide leaps are split between players.<br>
      <a href="https://youtu.be/TRKUFrRogeQ">▶ Watch on YouTube</a> · <a href="https://musescore.com/user/37966796/scores/42369891">Score on MuseScore</a>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://youtu.be/37_ScI3t7xE"><img src="https://i.ytimg.com/vi/37_ScI3t7xE/maxresdefault.jpg" alt="Watch on YouTube: Night: Merkurius for orchestra"></a><br>
      <b>Night, for orchestra.</b> At half speed, with strings that hold on to some of the notes.<br>
      <a href="https://youtu.be/37_ScI3t7xE">▶ Watch on YouTube</a> · <a href="https://musescore.com/user/37966796/scores/42370353">Score on MuseScore</a>
    </td>
    <td width="50%" valign="top">
      <a href="https://youtu.be/SbCZ1ED1Qg4"><img src="https://i.ytimg.com/vi/SbCZ1ED1Qg4/maxresdefault.jpg" alt="Watch on YouTube: Chase: Merkurius for orchestra"></a><br>
      <b>Chase, for orchestra.</b> With brass, timpani and low strings.<br>
      <a href="https://youtu.be/SbCZ1ED1Qg4">▶ Watch on YouTube</a> · <a href="https://musescore.com/user/37966796/scores/42370395">Score on MuseScore</a>
    </td>
  </tr>
</table>

The four forms described below are easy to hear: each video names the one you are in. The
composition is Christopher Yamba's. The three orchestrations were made in December 2026 with an AI
assistant, Claude, from the piano score. The sound is sampled instruments.

## Read more

**On [christopheryamba.com](https://www.christopheryamba.com)**

- [Merkurius: the symmetry architecture of a piano piece from 1996](https://www.christopheryamba.com/posts/merkurius/),
  the story of this study in short form
- [The Planets: my piano pieces from 1996 are on MuseScore](https://www.christopheryamba.com/posts/the-planets-on-musescore/)
- [Music](https://www.christopheryamba.com/music/), with *Merkurius* and *Venus*

**On [Math Traveler](https://autodidactic-math-traveler.vercel.app)**, with edition 1.0 of the article

- [The article as a blog post](https://autodidactic-math-traveler.vercel.app/blog/merkurius/)
- [The article in the archive](https://autodidactic-math-traveler.vercel.app/archive/merkurius/)

The newest edition is always the [PDF in this repository](paper/Merkurius_Mathematical_Analysis.pdf).

## The piece

*Merkurius* was written in 1996, while Christopher Yamba studied composition with Peter Lyne at
Kapellsberg in Härnösand, Sweden. It belongs to *Planeterna* ("The Planets"), together with
*Charon* for piano and *Ganymedes* for piano, piccolo and cello. The composer did not yet know
Holst's *The Planets* when the cycle was written. Of the three works, *Merkurius* is perhaps the
most mathematical.

Thirty years later, while archiving old compositions, the composer found it more interesting to
analyse them than to file them away. This study is the first result. For more background, see
[docs/history.md](docs/history.md).

## What the analysis finds

Each finding below is checked by machine against the score (see [Verify it yourself](#verify-it-yourself)).

- **The whole piece is one 13-bar idea in four forms.** Bars 1 to 13 return upside down with the
  hands exchanged (bars 14 to 26), backwards (27 to 39), and upside down and backwards (40 to 50,
  with two bars left out). Bar 51 is a closing chord. Of the 37 derived bars, 27 are exact and six
  differ in one note. In the 1996 print, 22 are exact.

  ![Each column is one bar of the 13-bar model, each row one of its four forms](paper/figures/11_four_forms.png)
- **A 44-bar meter palindrome.** Bars 5 to 48 have the same sequence of time signatures forwards
  and backwards: bar *m* matches bar 53 − *m*. It follows from the four forms.
- **Motif families under inversion and retrograde.** A 20-note line on five pitch classes
  appears in two exact retrograde pairs (bars 6/34 and 19/47). The inversion that links the
  pairs differs at exactly one note. A second line, on four pitch classes, appears exactly as
  original, inversion and retrograde (bars 4/17/36).
- **Lydian into Mixolydian.** Chromatic inversion maps the full E Lydian collection onto
  E Mixolydian.
- **Counterpoint with a fixed interval.** In bar 1, one hand descends by semitones while the
  other rises by major sevenths. Because these steps are equal mod 12, the interval between the
  hands stays a major sixth (mod octaves) on every beat.
- **Whole-tone harmony from augmented triads.** Bars 13, 26 and 40 split a whole-tone
  collection into two complementary augmented triads.
- **Counting the design space.** Burnside's lemma counts the genuinely different orderings and
  rhythms; for example, there are 304 classes of marked five-note phrases. A modular formula
  explains a 35-event supercycle, formed where a five-note cycle meets a repeated note every
  seven events.

## Repository layout

```
paper/    the article: LaTeX source, PDF, and figures/ (PDF for print, PNG for the web)
score/    Merkurius itself: the analysed MusicXML, and original/ with photos of the score
data/     tables extracted from the score: bar-by-bar overview, the 20-note motif words
src/      Python: score audit, exhaustive checks of the mathematics, figure generator
lean/     Lean 4 + Mathlib statements of the main facts (draft, not yet compiled)
docs/     history of the piece and the Planeterna cycle; roadmap
```

## Verify it yourself

You need Python 3.11 or later. Both checks use only the standard library:

```bash
make check
```

- `src/analyze_musicxml.py` parses `score/Merkurius.musicxml` and re-derives the facts above
  from the notes: the 51 bars, the four forms, the meter palindrome, the note counts, the motif transformations
  (including the one-note deviation in bar 19) and the vertical intervals.
- `src/verify_math.py` checks the combinatorial claims exhaustively: the Burnside counts for
  n ≤ 6, the 304 marked phrase classes, and the period-35 supercycle.

Regenerating the figures needs numpy and matplotlib. Rebuilding the article needs LuaLaTeX
with the Linux Libertine O and Lato fonts.

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
make figures PYTHON=.venv/bin/python
make paper
```

## Status and caveats

- The analysis covers the MusicXML transcription of 22 December 2026, read from the complete
  original print in `score/original/`. The print confirms the one-note deviation in bar 19.
- In bars 15, 20, 24, 42 and 46 the print is doubtful, and the composer decided them by ear. Some
  of the choices offered came from the symmetries, so exactness there is not independent evidence.
- In bar 48 the print is clear. The composer revised six notes in 2026 so that the bar mirrors bar 5.
- The article also gives the result for the print before all these decisions: 22 of 37 bars exact.
- `lean/Merkurius.lean` has not yet been compiled against Mathlib. Only the Python checks have
  actually been run.
- The article keeps three things apart: what the score literally contains, what is
  interpretation, and what is mathematical extension. It makes no claim of historical novelty.

What comes next, including compositional techniques derived from *Merkurius* and new pieces:
[docs/roadmap.md](docs/roadmap.md).

## Copyright

*Merkurius* © 1996 Christopher Yamba. The study, including its text, figures, code, proofs and
data, © 2026 Christopher Yamba. **All rights reserved.**

This work is shared publicly as art and research, but it is **not open source**. You are welcome
to read it, study it privately and quote it briefly with attribution. Performing, recording,
republishing, adapting or reusing any part of it needs written permission; see
[LICENSE](LICENSE). To ask, contact [github.com/cyamba](https://github.com/cyamba).
