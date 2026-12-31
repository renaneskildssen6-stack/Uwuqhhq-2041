import { useEffect, useRef } from 'react';
import { audioPrefs, playEffect, useAudioEngine, useAudioPrefs, wakeAudio } from '@/game/audio';
import './game-audio.css';
export function GameAudio({visible}:{visible:boolean}){
  useAudioEngine();
  const prefs=useAudioPrefs(),dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{if(!visible)dialog.current?.close();},[visible]);
  return <>
    {visible&&<button data-audio-quiet className="ga-trigger" aria-label="Configurações de áudio" onClick={()=>{wakeAudio();dialog.current?.showModal();}}>♫ <span>ÁUDIO</span></button>}
    <dialog className="ga-dialog" ref={dialog} aria-label="Configurações de áudio" data-audio-quiet>
      <header><strong>MIXAGEM DO JOGO</strong><button onClick={()=>dialog.current?.close()}>FECHAR</button></header>
      <p>Trilha original por área. O som começa após a primeira interação.</p>
      <label>Música <output>{Math.round(prefs.music*100)}%</output><input type="range" min={0} max={100} value={Math.round(prefs.music*100)} onChange={e=>audioPrefs({music:Number(e.target.value)/100})}/></label>
      <label>Efeitos <output>{Math.round(prefs.effects*100)}%</output><input type="range" min={0} max={100} value={Math.round(prefs.effects*100)} onChange={e=>audioPrefs({effects:Number(e.target.value)/100})}/></label>
      <div><button aria-pressed={prefs.muted} onClick={()=>audioPrefs({muted:!prefs.muted})}>{prefs.muted?'REATIVAR SOM':'SILENCIAR TUDO'}</button><button disabled={prefs.muted||!prefs.effects} onClick={()=>playEffect('confirm')}>TESTAR EFEITO</button></div>
    </dialog>
  </>;
}
