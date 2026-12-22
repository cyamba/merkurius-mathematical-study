# *Merkurius* and the *Planeterna* cycle

## The cycle

*Planeterna* ("The Planets") is a series of compositions by Christopher Yamba, each named
after a body in the solar system. It was written while the composer studied composition with
Peter Lyne at Kapellsberg (Kapellsbergs musikskola) in Härnösand, Sweden.

- ***Merkurius*** (1996), for piano. Named after Mercury, the innermost planet. It is perhaps
  the most mathematical work in the cycle, and it is the subject of this study.
- ***Charon***, for piano. Named after Charon, Pluto's largest moon.
- ***Ganymedes***, for piano, piccolo and cello. Named after Ganymede, Jupiter's largest
  moon.

The cycle was conceived before the composer knew Gustav Holst's orchestral suite *The Planets*
(1914–16). The two works share a subject by coincidence; Holst's suite was not a model.

## *Merkurius*

*Merkurius* is a 51-bar piece for solo piano, composed in 1996. The composer recalls writing it
at about nineteen, in the notation program Music Time. Earlier work included a partly
handwritten piano concerto, begun at about sixteen.

The meter changes often (4/4, 5/4, 5/8, 6/8, 7/8), and the two hands are spread across a very
wide register. Beneath that surface, the analysis in this repository finds a small set of exact
symmetries: a 44-bar meter palindrome, motifs answered by their inversion and retrograde, and
harmony built from complementary augmented triads.

## The archive project

In 2026 the composer began going through old compositions to archive them. Each score is
photographed, converted to MusicXML by optical music recognition in
[simple-yamba-music-pipeline](https://github.com/cyamba/simple-yamba-music-pipeline), and
corrected by hand in MuseScore.

Analysing the pieces turned out to be more interesting than filing them away. The project asks
what mathematical structure these early works contain, and what new music could grow from
them. The new music would draw on what the composer has learnt in the thirty years since, in
mathematics, computer science, physics, AI, biology and bioinformatics. This repository is the
first of these studies. [roadmap.md](roadmap.md) describes what comes next.

## Sources in this repository

- `score/original/`: photographs of the original printed score: bars 1–10, 22–33, 34–45 and
  46–51. Bars 11 to 21 come from a
  scan of the same print whose file date is 13 March 2006.
- `score/Merkurius.musicxml`: the transcription that edition 1.2 of the article analyses, Git blob
  `39da0087325f6de8d492954d333f667a87471776`. It was read from the original print on 2026-12-21. On
  2026-12-22 the composer decided the doubtful bars 15, 20, 24, 42 and 46 by ear, and the tempo of 120,
  and revised six notes in bar 48 so that it mirrors bar 5. Edition 1.1 analysed the score with the printed bar 48
  (blob `f0243a02906bf7a5479bce1fe5ad229f060fcbcb`, in this repository's history).
  Edition 1.0 analysed an earlier transcription, assembled on 2026-10-08 (blob `c6fe237bc0952471dbdc89f48d41c83b6e8f7c73`
  in simple-yamba-music-pipeline, and in this repository's history).

The dates and circumstances above are the composer's own account. The digital files carry 2026
timestamps, which are not the composition date.

---

© 1996, 2026 Christopher Yamba. All rights reserved. See [LICENSE](../LICENSE).
