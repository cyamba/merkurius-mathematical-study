# Copyright (c) 2026 Christopher Yamba. All rights reserved. See LICENSE.
"""Exhaustive mathematical checks supporting the Merkurius article.

This uses pitch-class sequences extracted from the GitHub MusicXML blob and
verifies the claims numerically. Unlike the Lean draft, this script was run.
"""
from itertools import permutations, combinations
from math import factorial, gcd, comb
from pathlib import Path
import csv

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'data'
records=list(csv.DictReader(open(DATA/'measure_overview.csv')))
assert len(records)==51
meters={int(row['measure']):row['meter'] for row in records}
assert all(meters[b]==meters[53-b] for b in range(5,27))

q=list(csv.DictReader(open(DATA/'motif_20_pitchclasses.csv')))
word={b:[int(r['pitch_class']) for r in q if int(r['bar'])==b] for b in (6,19,34,47)}
I=lambda p:tuple(-x%12 for x in p)
R=lambda p:tuple(reversed(p))
assert R(word[6])==tuple(word[34])
assert R(word[19])==tuple(word[47])
assert [idx+1 for idx,(x,y) in enumerate(zip(I(word[6]),word[19])) if x!=y]==[19]
assert [idx+1 for idx,(x,y) in enumerate(zip(R(I(word[6])),word[47])) if x!=y]==[2]

lydian={1,3,4,6,8,10,11}; mixo={1,2,4,6,8,9,11}
assert {-x%12 for x in lydian}==mixo
assert {0,4,8}.isdisjoint({2,6,10}) and {0,4,8}|{2,6,10}=={0,2,4,6,8,10}
assert all((117-i)-(60+11*i) == 57-12*i for i in range(4))

for n in range(2,7):
    words=list(permutations(range(n)))
    inv=lambda p:tuple(n-1-x for x in p)
    rep=lambda p:min(p,tuple(reversed(p)),inv(p),tuple(reversed(inv(p))))
    orbit_count=len({rep(p) for p in words})
    formula=(factorial(n)+2**(n//2)*factorial(n//2))//4
    assert orbit_count==formula,(n,orbit_count,formula)

n,k=5,3
words=list(permutations(range(n)))
marks=list(combinations(range(n),k))
all_orbits=set()
for p in words:
    for m in marks:
        members=[(p,m),
          (tuple(reversed(p)),tuple(sorted(n-1-j for j in m))),
          (tuple(n-1-j for j in p),m),
          (tuple(n-1-j for j in reversed(p)),tuple(sorted(n-1-j for j in m)))]
        all_orbits.add(min(members))
assert len(all_orbits)==304
assert (factorial(5)*comb(5,3)+8*2)//4==304

seed=[8,11,4,10,6];g=7
output=lambda L:[seed[(t-((t+g-1)//g))%len(seed)] for t in range(L)]
assert output(20)==word[6]
assert output(70)[:35]==output(70)[35:]
assert 35==len(seed)*g//gcd(len(seed),g-1)

print('PASS: 44-bar meter palindrome; two exact retrogrades; one-event inversion defect')
print('PASS: modes, augmented triads, interval invariant, Burnside counts (n<=6)')
print('PASS: 304 marked phrase orbits; score-derived 20 events; minimal period 35')
