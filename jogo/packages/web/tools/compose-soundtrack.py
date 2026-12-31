"""Procedural original synth cues, built offline (NumPy + FFmpeg)."""
import math, subprocess
from pathlib import Path
import numpy as np

out = Path(__file__).resolve().parents[1] / 'public' / 'audio'
out.mkdir(exist_ok=True)
r = 24000
# bpm, tonal root, minor, instrumentation intensity; arrangement is deterministic per room.
cues = {
 'title':(80,48,0,2),'home':(74,48,0,1),'city':(102,45,1,3),'tutorial':(87,50,0,2),
 'shop':(97,51,0,2),'roster':(85,47,1,2),'tournaments':(123,46,1,4),'modes':(111,52,1,3),
 'ranked':(126,43,1,4),'engineer':(109,41,1,3),'pets':(100,55,0,2),'cards':(90,45,1,2),
 'drones':(116,53,1,3),'mine':(94,40,1,3),'profile':(77,51,0,1),'mastery':(104,48,0,3),
 'skins':(115,49,1,3),'observatory':(69,53,0,1),'academy':(108,50,0,3),'contracts':(96,54,1,2),
 'power':(121,44,1,4),'museum':(67,47,0,1),'portal':(99,42,1,3),'pantheon':(78,46,1,3),
 'nexus':(91,49,1,2),'guild':(110,45,0,3),'online':(114,50,1,3),'story':(77,52,1,2),
 'command':(86,43,0,2),'vespera':(83,47,1,2),'surface':(93,48,1,3),'freight':(98,46,0,2),
 'samples':(79,54,1,1),'projects':(107,49,0,3),'decor':(70,56,0,1),'orbit':(75,55,1,1),
 'shipyard':(112,48,1,3),'expedition':(105,44,1,3),'transit':(113,54,0,3),
 'battle':(130,45,1,4),'duel':(136,42,1,4),'tutorial-result':(88,52,0,1)
}

def frequency(m): return 440 * 2 ** ((m-69)/12)
def stream(name,y):
    peak = max(1., np.max(abs(y))*.97)
    pcm=np.rint(32767*np.clip(y/peak,-1.,1.)).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(r),'-ac','2','-i','-','-c:a','libopus','-b:a','51k',str(out/(name+'.ogg'))],input=pcm,check=True)

def cue(name,bpm,root,minor,intensity):
    seed = sum((i+1)*ord(c) for i,c in enumerate(name)); gen=np.random.default_rng(seed)
    beat=60/bpm; bars=8; y=np.zeros((round(bars*4*beat*r),2))
    def mix(start,signal,pan=0):
        k=(round(start*r)+np.arange(len(signal)))%len(y)
        y[k,0]+=signal*math.sqrt((1-pan)/2); y[k,1]+=signal*math.sqrt((1+pan)/2)
    def voice(m,start,dur,mode,vol,pan):
        t=np.arange(round(dur*r))/r; w=2*np.pi*frequency(m)*t
        a=np.minimum(t/(.18 if mode=='pad' else .012),1)*np.minimum((dur-t)/(.33 if mode=='pad' else .1),1)
        if mode=='pad': wave=(np.sin(w)+.28*np.sin(w*1.003+.6)+.14*np.sin(2*w))*a*(.8+.2*np.sin(t*2.1))
        elif mode=='bass': wave=(np.sin(w)+.33*np.sin(2*w)+.12*np.sin(3*w))*a*np.exp(-t*3)
        else: wave=(np.sin(w+.7*np.sin(2*w)*np.exp(-t*13))+.14*np.sin(3*w))*np.exp(-t*4.7)*a
        mix(start,vol*wave,pan)
        if mode=='lead':mix(start+beat*.75,vol*wave*.25,-pan)
    thirds = [0,2,3,5,7,8,10] if minor else [0,2,4,5,7,9,11]
    prog = ([0,5,2,6],[0,3,5,4],[0,2,5,3],[0,4,3,5])[seed%4]
    motif = gen.integers(0,5,6); rhythm=([.5,1.25,2,3,3.5],[.25,1,1.75,2.5,3.25],[0,.75,1.5,2.75,3.5])[seed%3]
    for bar in range(bars):
        chord=[thirds[(prog[bar%4]+d)%7]+12*((prog[bar%4]+d)//7) for d in (0,2,4,6)]
        begin=bar*4*beat
        for j,n in enumerate(chord): voice(root+n,begin+.04*j,beat*4.21,'pad',.085 if j<3 else .036,(-.67,-.20,.29,.65)[j])
        for j,k in enumerate(rhythm if intensity>1 else rhythm[::2]):
            ix=(int(motif[(j+bar%4)%6])+int(bar>=4))%5
            voice(root+12+chord[ix%4]+(12 if ix==4 and intensity>2 else 0),begin+beat*k,beat*1.04,'lead',.11 if j==0 else .075,(-1)**j*.35)
        for j,k in enumerate([0,1.5,2.5,3.5] if intensity>=3 else [0,2.5]):
            voice(root-12+chord[0 if j%2==0 else 2]%12,begin+beat*k,beat*.94,'bass',.19,.01)
        if intensity>1:
            for k in ([0,1.5,2,3.25] if intensity>=3 else [0,2]):
                t=np.arange(round(.24*r))/r; mix(begin+beat*k,.21*np.sin(2*np.pi*(47*t+3.6*(1-np.exp(-22*t))))*np.exp(-t*23))
            for k in ([.5,1,1.5,2.5,3,3.5] if intensity>=3 else [1.5,3.5]):
                t=np.arange(round(.11*r))/r; noise=np.diff(gen.normal(0,1,len(t)+1)); mix(begin+beat*k,.026*np.exp(-t*54)*noise,.4*(1-2*(k>2)))
    stream(name, np.tanh(y*1.48)*.9)

for name,params in cues.items(): cue(name,*params)
for name,pitches in {'emote':[65,72,77],'equip':[55,62,67],'impact':[47,39],'confirm':[60,64,67,72]}.items():
    y=np.zeros((round(.46*r),2)); gen=np.random.default_rng(len(name))
    for i,n in enumerate(pitches):
        t=np.arange(int(.2*r))/r; w=2*np.pi*frequency(n)*t
        wave=.30*(np.sin(w+.75*np.sin(2*w))+.18*np.sin(3*w))*np.exp(-t*20)*np.minimum(t/.009,1)*np.minimum((.2-t)/.022,1)
        if name=='impact': wave+=gen.uniform(-.21,.21,len(t))*np.minimum(t/.006,1)*np.exp(-t*37)
        o=int(i*r*.057); y[o:o+len(wave),:]+=wave[:,None]*[.9,.85]
    stream('fx-'+name,y)
