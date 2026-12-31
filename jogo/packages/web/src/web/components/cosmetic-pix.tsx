import { useEffect, useState } from 'react';
import { money } from '../../shared/cosmetics';
import { client } from '@/lib/api';

type Payment=Awaited<ReturnType<typeof client.cosmetics.payment>>;
export function CosmeticPix({payment,error}:{payment:Payment;error:boolean}){
  const [now,setNow]=useState(Date.now), [copy,setCopy]=useState<'copied'|'failed'>();
  useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(timer);},[]);
  const seconds=Math.max(0,Math.ceil((payment.expiresAt-now)/1000));
  const remaining=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
  const qr=payment.qrCode;
  const image=payment.qrImage;
  return <section className="cos-pix" aria-label="Pagamento Pix">
    <header><small>PIX / MERCADO PAGO</small><strong>{money(payment.cents)}</strong></header>
    {payment.mode==='sandbox'&&<p className="cos-pix-test">AMBIENTE DE TESTE · Não pague com dinheiro real.</p>}
    {payment.status==='approved'?null:payment.status==='reversed'?<p role="status">Pagamento revertido. Os itens não estão disponíveis.</p>:payment.status==='closed'?<p role="status">Cobrança encerrada sem pagamento confirmado. Feche esta tela para tentar novamente.</p>:<>
      <p role="status">{seconds>0?'Aguardando confirmação do Mercado Pago.':'Tempo do QR encerrado. Aguarde a confirmação do status antes de tentar novamente.'}</p>
      {seconds>0&&qr&&<>
        {image&&<img className="cos-pix-qr" src={`data:image/${image.startsWith('iVBOR')?'png':'jpeg'};base64,${image}`} width={188} height={188} alt="QR Code Pix do Mercado Pago"/>}
        <label className="cos-pix-code">Pix Copia e Cola <input aria-label="Código Pix Copia e Cola" readOnly value={qr} onFocus={e=>e.target.select()}/></label>
        <div className="cos-pix-row"><button type="button" className="cos-primary" onClick={()=>void Promise.resolve().then(()=>navigator.clipboard.writeText(qr)).then(()=>setCopy('copied'),()=>setCopy('failed'))}>COPIAR CÓDIGO</button><small>Válido por {remaining}</small></div>
        {copy&&<p role="status">{copy==='copied'?'Código copiado.':'Não foi possível copiar. Selecione o código no campo acima.'}</p>}
      </>}
      {seconds>0&&!qr&&<p>O código ainda não está disponível.</p>}
      {error&&<p role="alert">Não foi possível consultar o Mercado Pago. A consulta será repetida automaticamente.</p>}
    </>}
  </section>;
}
