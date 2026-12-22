# Copyright (c) 2026 Christopher Yamba. All rights reserved. See LICENSE.
from pathlib import Path
from math import gcd, factorial, pi
from itertools import permutations
import csv
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, FancyArrowPatch
from matplotlib.lines import Line2D

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'data'
figdir=ROOT/'paper'/'figures'; figdir.mkdir(exist_ok=True)
NAVY='#142840'; BLUE='#366893'; TEAL='#117e83'; GOLD='#b67a29'; CRIMSON='#aa4654'; PURPLE='#785e9a'; LIGHT='#e9edf1'; INK='#202631'
COLORS={'4/4':NAVY,'5/4':PURPLE,'5/8':TEAL,'6/8':BLUE,'7/8':GOLD}
plt.rcParams.update({'font.family':'DejaVu Sans','axes.spines.top':False,'axes.spines.right':False,'pdf.fonttype':42,'axes.titlesize':12,'axes.labelsize':9,'font.size':9,'figure.facecolor':'white','savefig.facecolor':'white'})
def save(fig,name):
    fig.savefig(figdir/f'{name}.pdf',bbox_inches='tight',pad_inches=.15)
    fig.savefig(figdir/f'{name}.png',dpi=185,bbox_inches='tight',pad_inches=.15)
    plt.close(fig)

meter_str='4/4 4/4 4/4 5/4 4/4 5/4 5/8 7/8 5/8 6/8 7/8 6/8 5/8 4/4 4/4 4/4 5/4 4/4 5/4 5/8 7/8 5/8 6/8 7/8 6/8 5/8 5/8 6/8 7/8 6/8 5/8 7/8 5/8 5/4 4/4 5/4 4/4 4/4 4/4 5/8 6/8 7/8 6/8 5/8 7/8 5/8 5/4 4/4 4/4 4/4 4/4'
meters=meter_str.split(); assert len(meters)==51
nu=[8,8,8,3,8,3,0,8,18,8,9,6,10,8,8,8,20,8,20,10,8,18,8,7,8,10,10,6,9,10,18,8,0,3,8,3,8,8,8,10,8,7,8,18,8,10,20,8,8,8,7]
nl=[8,8,8,20,8,20,10,8,18,8,7,8,10,8,8,8,3,8,3,0,8,18,8,9,6,10,10,8,7,8,18,8,10,20,8,20,8,8,8,10,6,9,8,18,8,0,3,8,8,8,5]
assert len(nu)==len(nl)==51
assert all(meters[b-1]==meters[53-b-1] for b in range(5,27))
with open(DATA/'measure_overview.csv','w',newline='') as f:
    w=csv.writer(f); w.writerow(['measure','meter','upper_pitched_events','lower_pitched_events','motif_family','whole_tone_augmented'])
    for idx,(m,u,l) in enumerate(zip(meters,nu,nl),1):
        fam='five-note motif' if idx in [6,7,19,20,33,34,46,47] else 'four-note motif' if idx in [4,17,36] else ''
        w.writerow([idx,m,u,l,fam,'yes' if idx in [13,26,27,40] else ''])

# Figure 1 meter palindromic architecture
fig,ax=plt.subplots(figsize=(11.5,3.9));ax.set_xlim(0,23);ax.set_ylim(-.25,4.7);ax.axis('off')
for row,start,direction in [(0,5,1),(1,48,-1)]:
    for k in range(22):
        b=start+direction*k; x=k+.4; y=3.0 if row==0 else 1.35
        ax.add_patch(Rectangle((x,y),.88,.72,facecolor=COLORS[meters[b-1]],edgecolor='white',linewidth=.8))
        ax.text(x+.44,y+.38,str(b),ha='center',va='center',color='white',fontsize=8,fontweight='bold')
        ax.text(x+.44,y-.23,meters[b-1],ha='center',va='center',color=INK,fontsize=7)
ax.text(.4,4.2,'Measures 5 to 26  •  forwards',fontsize=11,color=NAVY,fontweight='bold')
ax.text(.4,2.22,'Measures 48 to 27  •  backwards',fontsize=11,color=NAVY,fontweight='bold')
ax.text(11.4,.45,'Perfect meter-level reflection:  m  ↔  53 − m',ha='center',fontsize=12,color=NAVY)
ax.plot([0.4,22.28],[2.8,2.8],color=LIGHT,linewidth=1)
save(fig,'01_meter_palindrome')

# Figure 2 note density
fig,ax=plt.subplots(figsize=(12,3.9));xs=np.arange(1,52)
ax.bar(xs-.19,nu,width=.38,color=BLUE,label='upper staff',alpha=.9)
ax.bar(xs+.19,nl,width=.38,color=TEAL,label='lower staff',alpha=.88)
ax.axvline(26.5,color=CRIMSON,linestyle='--',linewidth=1.6)
ax.set(xlim=(.1,51.9),ylim=(0,23.2),ylabel='Pitched note events per measure',xlabel='Measure')
ax.set_xticks(list(range(1,52,2)));ax.grid(axis='y',alpha=.2)
ax.legend(frameon=False,ncol=2,loc='upper right');ax.set_title('Registral exchange and contrapuntal density across all 51 measures',loc='left',pad=10)
save(fig,'02_density')

# Figure 3 motif piano roll verified from score
motifs={6:[8,8,11,4,10,6,8,11,11,4,10,6,8,11,4,4,10,6,8,11],
19:[4,4,1,8,2,6,4,1,1,8,2,6,4,1,8,8,2,6,8,1],
34:[11,8,6,10,4,4,11,8,6,10,4,11,11,8,6,10,4,11,8,8],
47:[1,8,6,2,8,8,1,4,6,2,8,1,1,4,6,2,8,1,4,4]}
assert list(reversed(motifs[6]))==motifs[34]
assert list(reversed(motifs[19]))==motifs[47]
for name,seq in motifs.items(): assert len(seq)==20
with open(DATA/'motif_20_pitchclasses.csv','w',newline='') as f:
    w=csv.writer(f);w.writerow(['bar','staff','position_1_based','pitch_class'])
    for b,seq in motifs.items():
        for ix,v in enumerate(seq,1): w.writerow([b,'lower' if b in [6,34] else 'upper',ix,v])
fig,axs=plt.subplots(4,1,figsize=(11.1,7.1),sharex=True,sharey=True,gridspec_kw={'hspace':.40})
labels={6:'m. 6  •  original  P',19:'m. 19  •  inversion-like (1 variant note)',34:'m. 34  •  retrograde R(P)',47:'m. 47  •  retrograde of m. 19'}
for ax,(b,seq) in zip(axs,motifs.items()):
    c=BLUE if b==6 else TEAL if b==19 else PURPLE if b==34 else GOLD
    for j,p in enumerate(seq):
        ax.add_patch(Rectangle((j+.5,p-.37),.9,.74,facecolor=c,alpha=.82,edgecolor='white',linewidth=.7))
    if b in [19,47]:
        j=18 if b==19 else 1;ax.add_patch(Rectangle((j+.5,seq[j]-.37),.9,.74,facecolor='none',edgecolor=CRIMSON,linewidth=2.6))
    for k in [7,14]:ax.axvline(k+.5,color=INK,alpha=.15,linestyle=':')
    ax.set(ylim=(-1,12.4),yticks=[0,2,4,6,8,10],ylabel='Pitch class');ax.set_xlim(.5,20.6);ax.grid(axis='y',alpha=.09)
    ax.text(.02,.91,labels[b],ha='left',va='top',transform=ax.transAxes,color=NAVY,fontweight='bold')
axs[-1].set_xticks(list(range(1,21)));axs[-1].set_xlabel('Sixteenth-note event (1–20)')
fig.suptitle('Four appearances of the 20-event motif; inversion differs at one event',x=.12,y=.995,ha='left',color=NAVY,fontsize=12)
save(fig,'03_motif_pianoroll')

# Figure 4 exact 4-note motif
four={4:[8,8,1,6,11,8,1,1,6,11,8,1,6,6,11,8,1,6,11,11],17:[4,4,11,6,1,4,11,11,6,1,4,11,6,6,1,4,11,6,1,1],36:[11,11,6,1,8,11,6,6,1,8,11,6,1,1,8,11,6,1,8,8]}
assert [(12-v)%12 for v in four[4]]==four[17]
assert list(reversed(four[4]))==four[36]
fig,axs=plt.subplots(3,1,figsize=(11.2,5.2),sharex=True,sharey=True)
for ax,(b,seq) in zip(axs,four.items()):
    ax.plot(range(1,21),seq,'-o',color=PURPLE if b==4 else BLUE if b==17 else TEAL,lw=1.4,ms=4)
    ax.set_yticks([1,4,6,8,11]);ax.set_ylim(0,12);ax.grid(axis='y',alpha=.2)
    ax.text(.02,.86,f'measure {b}: '+('P₄' if b==4 else 'I(P₄)' if b==17 else 'R(P₄)'),transform=ax.transAxes,fontsize=10,color=NAVY,fontweight='bold')
axs[-1].set_xticks(range(1,21));axs[-1].set_xlabel('Sixteenth-note index');fig.suptitle('A second, four-pitch-class motif with exact inversion and retrograde',x=.12,ha='left',color=NAVY)
save(fig,'04_four_note_family')

# Figure 5 opening interval invariant pitch trajectories
up=np.array([117,116,115,114]);lo=np.array([60,71,82,93]); assert np.all((up-lo)%12==9)
fig,axs=plt.subplots(1,2,figsize=(10.5,3.8),gridspec_kw={'width_ratios':[1.25,.75]})
x=np.arange(4)
axs[0].plot(x,up,'o-',color=BLUE,lw=2,label='Upper: −1 semitone/step')
axs[0].plot(x,lo,'s-',color=TEAL,lw=2,label='Lower: +11 semitones/step')
axs[0].set_xticks(x,['1','2','3','4']);axs[0].set_xlabel('Onset in opening four-note cell');axs[0].set_ylabel('MIDI pitch number');axs[0].legend(frameon=False,loc='center right',fontsize=8);axs[0].grid(alpha=.2)
axs[1].bar(x,(up-lo)%12,color=PURPLE,width=.65);axs[1].set(xticks=x,ylim=(0,12),yticks=[0,3,6,9,12],xlabel='Onset',ylabel='Upper − lower (mod 12)');axs[1].set_xticklabels(['1','2','3','4']);axs[1].grid(axis='y',alpha=.18)
fig.suptitle('Measure 1: contrary motion preserves a major-sixth pitch-class interval',x=.06,ha='left',color=NAVY)
save(fig,'05_contrary_interval')

# Figure 6 whole tone set partition by augmented triads
fig,axs=plt.subplots(1,2,figsize=(9.8,4.35)); pc_names=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B']
for ax,title,a,b in [(axs[0],'m. 13 • complementary augmented triads',{2,6,10},{0,4,8}), (axs[1],'m. 26 • same whole-tone partition',{0,4,8},{2,6,10})]:
    positions={p:(np.sin(2*pi*p/12),np.cos(2*pi*p/12)) for p in range(12)}
    for group,col in [(a,BLUE),(b,GOLD)]:
        vv=list(sorted(group)); xx=[positions[v][0] for v in vv]+[positions[vv[0]][0]];yy=[positions[v][1] for v in vv]+[positions[vv[0]][1]]
        ax.plot(xx,yy,color=col,lw=2.2,alpha=.8)
    for p,(x,y) in positions.items():
        c=BLUE if p in a else GOLD if p in b else LIGHT
        ax.add_patch(Circle((x,y),.13,color=c,zorder=3))
        ax.text(x,y,pc_names[p],ha='center',va='center',color='white' if p in a|b else INK,fontsize=8,fontweight='bold')
    ax.axis('off');ax.set_aspect('equal');ax.set_xlim(-1.26,1.26);ax.set_ylim(-1.18,1.28);ax.set_title(title,fontsize=10,color=NAVY)
fig.suptitle('Augmented triads (0,4,8) and (2,6,10) partition the whole-tone collection',ha='left',x=.05,color=NAVY)
save(fig,'06_whole_tone_partition')

# Figure 7 scale inversion, modalities
lyd=[1,3,4,6,8,10,11];mixo=[1,2,4,6,8,9,11];assert sorted((-p)%12 for p in lyd)==mixo
fig,axs=plt.subplots(1,3,figsize=(11.4,3.8));names=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B']
for ax,coll,title,col in zip(axs,[lyd,lyd,mixo],['E Lydian','Invert x ↦ −x (mod 12)','E Mixolydian'],[BLUE,PURPLE,TEAL]):
    if title.startswith('Invert'):
        ax.text(.5,.6,'I₀',ha='center',va='center',fontsize=38,transform=ax.transAxes,color=PURPLE)
        ax.text(.5,.33,'x  ↦  −x  (mod 12)',ha='center',va='center',fontsize=11,transform=ax.transAxes)
        ax.axis('off');continue
    for p in range(12):
        a=2*pi*p/12;x=np.sin(a);y=np.cos(a)
        ax.add_patch(Circle((x,y),.16,color=col if p in coll else LIGHT))
        ax.text(x,y,names[p],ha='center',va='center',fontsize=8,color='white' if p in coll else INK)
    ax.axis('off');ax.set(xlim=(-1.25,1.25),ylim=(-1.22,1.25),aspect='equal');ax.set_title(title,color=NAVY,fontweight='bold')
fig.suptitle('Chromatic inversion maps the full Lydian collection to Mixolydian',ha='left',x=.04,color=NAVY)
save(fig,'07_modal_inversion')

# Figure 8 35-period generation
P=np.array([8,11,4,10,6]);g=7;f=lambda t:t-((t+g-1)//g)
Y=[int(P[f(t)%len(P)]) for t in range(70)];assert Y[:35]==Y[35:]
fig,ax=plt.subplots(figsize=(12,3.2)); cmap={8:BLUE,11:TEAL,4:CRIMSON,10:GOLD,6:PURPLE}
for y,(l,r) in enumerate([(0,35),(35,70)]):
    for ix,j in enumerate(range(l,r)):
        ax.add_patch(Rectangle((ix,y),.91,.78,facecolor=cmap[Y[j]],edgecolor='white',linewidth=.65))
        ax.text(ix+.46,y+.38,str(Y[j]),ha='center',va='center',color='white',fontsize=8)
    for k in range(1,5):ax.axvline(7*k,0,1,color=INK,lw=.65,alpha=.4,linestyle='--')
ax.set(ylim=(-.15,2.10),xlim=(0,35));ax.set_yticks([.39,1.39],['cycle 1','cycle 2']);ax.invert_yaxis();ax.set_xlabel('Sixteenth-event position in 35-event supercycle');ax.set_title('Period 35: a five-note cycle meets a duplication every seven note-events',loc='left',color=NAVY)
save(fig,'08_duplication_period')

# Figure 9 abstract Burnside counts
N=list(range(3,9));F=lambda n:2**(n//2)*factorial(n//2)
counts=[(factorial(n)+F(n))//4 for n in N]
for n in N:
 if n<=6:
    arr=list(permutations(range(n)))
    def canon(v):
        rv=v[::-1]; iv=tuple(n-1-x for x in v);return min(v,rv,iv,iv[::-1])
    assert len({canon(v) for v in arr})==(factorial(n)+F(n))//4
fig,ax=plt.subplots(figsize=(9.2,4.0));ax.plot(N,[factorial(n) for n in N],'-o',label='labelled permutations n!',color=BLUE,lw=2)
ax.plot(N,counts,'-s',label='R/I-equivalence classes',color=PURPLE,lw=2)
for n,v in zip(N,counts):ax.annotate(str(v),(n,v),xytext=(5,-13),textcoords='offset points',fontsize=8)
ax.set_yscale('log');ax.set(xticks=N,xlabel='Number of distinct scale degrees n',ylabel='Count (logarithmic)');ax.grid(alpha=.2);ax.legend(frameon=False);ax.set_title('Burnside classes on abstract diatonic permutations',loc='left',color=NAVY)
save(fig,'09_burnside_counts')

# Figure 10 generative pipeline schematic
fig,ax=plt.subplots(figsize=(11.7,3.4));ax.set_xlim(0,13);ax.set_ylim(0,4);ax.axis('off')
stages=[(.3,'Choose pitch\ncollection',BLUE),(2.9,'Order unique\ndegrees (Sₙ)',TEAL),(5.5,'Apply T/I/R\ntransformations',PURPLE),(8.1,'Rhythm and\nduplication',GOLD),(10.7,'Distribute voices\nand register',CRIMSON)]
for x,lab,c in stages:
    ax.add_patch(Rectangle((x,1.05),2.0,1.55,facecolor=c,edgecolor='none',alpha=.95))
    ax.text(x+1,1.84,lab,ha='center',va='center',color='white',fontweight='bold',fontsize=10)
for x,_,_ in stages[:-1]:
    ax.annotate('',xy=(x+2.6,1.83),xytext=(x+2.02,1.83),arrowprops={'arrowstyle':'->','color':INK,'lw':1.4})
ax.text(6.5,3.28,'A generative architecture for families of mathematically related compositions',ha='center',color=NAVY,fontsize=12,fontweight='bold')
ax.text(6.5,.3,'Add constraints: harmonic interval invariants • symmetrical meter schedules • voice leading • perceptual variety',ha='center',color=INK,fontsize=9)
save(fig,'10_composition_generator')

print('Figures generated:',len(list(figdir.glob('*.pdf'))),'mirror true, five-note bar6 vs bar19 1 mismatch; note count table ready')

# Figure 11 the whole piece as four forms of measures 1 to 13. Departures as audited by src/analyze_musicxml.py
one={19,22,27,31,37,47}; other={29:'order',30:'2 added',43:'order',44:'up a tone,\n1 note',48:'partly free'}
rows=[('Original',{m:m for m in range(1,14)}),('Inversion,\nhands exchanged',{m:m+13 for m in range(1,14)}),
      ('Backwards',{m:40-m for m in range(1,14)}),('Inversion\nbackwards',{**{m:53-m for m in range(5,14)},1:50,2:49})]
fig,ax=plt.subplots(figsize=(11.8,5.3));ax.set_xlim(-2.1,13.2);ax.set_ylim(-1.25,5.0);ax.axis('off')
for r,(name,cells) in enumerate(rows):
    y=3.45-r*1.12;ax.text(-.15,y+.42,name,ha='right',va='center',fontsize=9.5,color=NAVY,fontweight='bold')
    for m in range(1,14):
        x=m-.95
        if m not in cells:
            ax.add_patch(Rectangle((x,y),.9,.84,facecolor='white',edgecolor='#b9c1cb',linestyle='--'));ax.text(x+.45,y+.42,'left out',ha='center',va='center',fontsize=7,color='#6c7583');continue
        b=cells[m];note=other.get(b,'1 note' if b in one else '')
        c=NAVY if r==0 else GOLD if b in other else BLUE if b in one else TEAL
        ax.add_patch(Rectangle((x,y),.9,.84,facecolor=c,edgecolor='white'))
        ax.text(x+.45,y+(.56 if note else .42),str(b),ha='center',va='center',color='white',fontsize=11,fontweight='bold')
        if note: ax.text(x+.45,y+.21,note,ha='center',va='center',color='white',fontsize=6.2)
for m in range(1,14): ax.text(m-.5,4.45,meters[m-1],ha='center',fontsize=8.5,color=INK)
ax.text(-.15,4.45,'Meter',ha='right',fontsize=9,color=INK)
for k,(c,t) in enumerate([(TEAL,'exact'),(BLUE,'one note differs'),(GOLD,'other small change')]):
    ax.add_patch(Rectangle((.05+k*2.9,-.62),.3,.3,facecolor=c));ax.text(.45+k*2.9,-.47,t,va='center',fontsize=9,color=INK)
ax.text(12.95,-.47,'Measure 51: closing chord',ha='right',va='center',fontsize=9,color=INK)
ax.text(.05,-1.05,'Read rows 1 and 2 from left to right, rows 3 and 4 from right to left: that is the order in which the piece is played.',fontsize=8.5,color='#6c7583')
save(fig,'11_four_forms')
