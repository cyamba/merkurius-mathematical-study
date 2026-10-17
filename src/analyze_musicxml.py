# Copyright (c) 2026 Christopher Yamba. All rights reserved. See LICENSE.
"""Audit the current Merkurius MusicXML source directly (Python standard library).

Usage:
    python src/analyze_musicxml.py [path/to/Merkurius.musicxml]

Defaults to score/Merkurius.musicxml, the transcription the article analyses
(Git blob c6fe237bc0952471dbdc89f48d41c83b6e8f7c73).
"""
import sys
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree as ET

SCORE=Path(__file__).resolve().parents[1]/'score'/'Merkurius.musicxml'
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}


def extract_score(path):
    root=ET.parse(path).getroot()
    part=root.find('part')
    assert part is not None,'Missing part element'
    result={}; meter='4/4'
    for measure in part.findall('measure'):
        bar=int(measure.get('number'))
        time=measure.find('attributes/time')
        if time is not None:
            meter=f"{time.findtext('beats')}/{time.findtext('beat-type')}"
        onset=0; last_onset=0; events=[]
        for item in measure:
            tag=item.tag
            if tag=='backup':onset-=int(item.findtext('duration','0'));continue
            if tag=='forward':onset+=int(item.findtext('duration','0'));continue
            if tag!='note':continue
            duration=int(item.findtext('duration','0'))
            chord=item.find('chord') is not None
            tick=last_onset if chord else onset
            pitch=item.find('pitch')
            staff=int(item.findtext('staff','1'))
            if pitch is not None:
                step=pitch.findtext('step'); alter=int(pitch.findtext('alter','0'))
                octave=int(pitch.findtext('octave'))
                value=12*(octave+1)+PC[step]+alter
                events.append((staff,tick,value,duration))
            last_onset=tick
            if not chord:onset+=duration
        result[bar]={'meter':meter,'events':events}
    return result


def run(path):
    score=extract_score(path)
    assert len(score)==51,f'Expected 51 measures, got {len(score)}'
    def pc_seq(bar,staff):
        return [(pitch%12) for s,on,pitch,dur in score[bar]['events'] if s==staff]
    def reverse(xs):return list(reversed(xs))
    def invert(xs):return [(-x)%12 for x in xs]
    mismeters=[b for b in range(5,27) if score[b]['meter']!=score[53-b]['meter']]
    assert not mismeters,f'Unexpected meter mismatches {mismeters}'
    p6=pc_seq(6,2);p19=pc_seq(19,1)
    assert reverse(p6)==pc_seq(34,2)
    assert reverse(p19)==pc_seq(47,1)
    assert [i+1 for i,(x,y) in enumerate(zip(invert(p6),p19)) if x!=y]==[19]
    p4=pc_seq(4,2)
    assert invert(p4)==pc_seq(17,1)
    assert reverse(p4)==pc_seq(36,2)
    def vertical(bar):
        upper={tick:pitch for s,tick,pitch,dur in score[bar]['events'] if s==1}
        lower={tick:pitch for s,tick,pitch,dur in score[bar]['events'] if s==2}
        return [(upper[t]-lower[t])%12 for t in sorted(upper.keys()&lower.keys())]
    assert vertical(1)==[9]*8
    assert vertical(3)==[9,8,8,9,9,9,9,9]
    for bar in [13,26,40]:assert vertical(bar)==[2]*10,(bar,vertical(bar))
    assert vertical(27)==[4]+[2]*9
    evcount=Counter({s:sum(1 for d in score.values() for (st,*_) in d['events'] if st==s) for s in (1,2)})
    assert (evcount[1],evcount[2])==(457,473),(evcount[1],evcount[2])
    print(f'PASS: {len(score)} measures, {evcount[1]} upper and {evcount[2]} lower pitched note-events')
    print('PASS: palindrome 5–48; motifs 4/17/36 and 6/19/34/47; harmonic checks')
    print('NOTABLE: inversion defect at event 19 of bar 19 (relative to bar 6)')
    return score

if __name__=='__main__':
    if len(sys.argv)>2:
        print(__doc__.strip());sys.exit(2)
    run(Path(sys.argv[1]) if len(sys.argv)==2 else SCORE)
