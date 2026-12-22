# Copyright (c) 2026 Christopher Yamba. All rights reserved. See LICENSE.
"""Audit the current Merkurius MusicXML source directly (Python standard library).

Usage:
    python src/analyze_musicxml.py [path/to/Merkurius.musicxml]

Defaults to score/Merkurius.musicxml, the transcription the article analyses
(Git blob f0243a02906bf7a5479bce1fe5ad229f060fcbcb).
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
        onset=0; last_onset=0; length=0; events=[]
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
            length=max(length,onset)
        result[bar]={'meter':meter,'length':length,'events':events}
    return result


# The plan of the piece: (derived bar, model bar, form). Bars 48 down to 40 use the model bars 5 to 13;
# the ending then goes on with model bars 2 and 1, so 4 and 3 are left out. Bar 51 is a closing chord.
PLAN=([(m+13,m,'I') for m in range(1,14)]+[(40-m,m,'R') for m in range(1,14)]
      +[(53-m,m,'RI') for m in range(5,14)]+[(49,2,'RI'),(50,1,'RI')])
# Notes of the model bar that the derived bar does not have, for every bar that is not exact.
DEPARTURES={19:1,22:1,27:1,29:4,30:0,31:1,37:1,43:6,44:1,47:1,48:6}


def transform(events,length,form,shift=0):
    """R reverses time. I maps pitch class p to -p (around C) and exchanges the hands. shift transposes."""
    out=Counter()
    for staff,on,pitch,dur in events:
        if 'I' in form: staff,pitch=3-staff,-pitch
        if 'R' in form: on=length-on-dur
        out[(staff,on,dur,(pitch+shift)%12)]+=1
    return out


def four_forms(score):
    for m in range(1,14):
        assert score[m]['meter']==score[m+13]['meter']==score[40-m]['meter'],m
    kept={'I':[0,0],'R':[0,0],'RI':[0,0]}; exact=0
    for bar,m,form in PLAN:
        model,target=score[m],score[bar]
        assert model['length']==target['length'],(bar,m)
        want=transform(model['events'],model['length'],form,2 if bar==44 else 0)
        have=transform(target['events'],target['length'],'')
        missing=sum((want-have).values())
        assert missing==DEPARTURES.get(bar,0),(bar,m,form,missing)
        if want==have: exact+=1; assert bar not in DEPARTURES
        else: assert bar in DEPARTURES,bar
        kept[form][0]+=sum(want.values())-missing; kept[form][1]+=sum(want.values())
        if bar in (29,43):  # same notes, some of them in another order
            assert Counter(k[3] for k in want.elements())==Counter(k[3] for k in have.elements())
    assert sorted(b for b,_,_ in PLAN)==list(range(14,51))
    return {'exact':exact,**{f:f'{a}/{b}' for f,(a,b) in kept.items()}}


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
    assert (evcount[1],evcount[2])==(457,470),(evcount[1],evcount[2])
    form=four_forms(score)
    print(f'PASS: {len(score)} measures, {evcount[1]} upper and {evcount[2]} lower pitched note-events')
    print('PASS: palindrome 5–48; motifs 4/17/36 and 6/19/34/47; harmonic checks')
    print(f"PASS: four forms of bars 1-13: {form['exact']} of 37 derived bars exact; notes kept I {form['I']}, R {form['R']}, RI {form['RI']}")
    print('NOTABLE: inversion defect at event 19 of bar 19 (relative to bar 6)')
    return score

if __name__=='__main__':
    if len(sys.argv)>2:
        print(__doc__.strip());sys.exit(2)
    run(Path(sys.argv[1]) if len(sys.argv)==2 else SCORE)
