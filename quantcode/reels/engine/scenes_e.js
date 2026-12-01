/* ================= REEL E : Zinsen steigen ================= */
SC.E1=(r)=>{
  const lab=abs(r,'left:0;width:1080px;top:300px;text-align:center;font:500 32px "JetBrains Mono";letter-spacing:6px;color:#9aa4af','US-NOTENBANK · MEDIENDEBATTE');
  const big=abs(r,'left:0;width:1080px;top:380px;text-align:center;font:700 190px/1 "Space Grotesk";color:#fff;opacity:0','Zinsen');
  const arrow=svg(r,'left:390px;top:620px;opacity:0','<path d="M150 20 L270 150 L190 150 L190 330 L110 330 L110 150 L30 150 Z" fill="#60a5fa" fill-opacity=".25" stroke="#60a5fa" stroke-width="8" stroke-linejoin="round"/>',300,350);
  const q=abs(r,'left:0;width:1080px;top:1020px;text-align:center;font:700 120px/1.05 "Space Grotesk";color:#60a5fa;opacity:0;text-shadow:0 0 50px rgba(96,165,250,.45)','Und dann?');
  return (lt,d)=>{
    fade(lab,P(lt,.05,.4),16);
    const k=P(lt,.1,.6);big.style.opacity=clamp(k*5);big.style.transform='scale('+lerp(.6,1,eb(k))+')';
    const a=P(lt,.8,1.5);arrow.style.opacity=clamp(a*4);arrow.style.transform='translateY('+(((1-eo(a))*120)-Math.abs(Math.sin(lt*3))*18)+'px)';
    const x=P(lt,d*.55,d*.55+.5);q.style.opacity=clamp(x*5);q.style.transform='scale('+lerp(.7,1,eb(x))+')translateY('+Math.sin(lt*5)*4+'px)';
  };
};
SC.E2=(r)=>{
  const tag=abs(r,'left:0;width:1080px;top:290px;text-align:center;font:500 28px "JetBrains Mono";letter-spacing:5px;color:#9aa4af','BEISPIEL · KREDIT 100.000 € · ERFUNDEN');
  const sc=.16;
  const rows=[{y:400,v:3000,l:'bei 3 % Zinsen',c:'#fb923c'},{y:730,v:5000,l:'bei 5 % Zinsen',c:'#f87171'}].map(o=>{
    const lb=abs(r,'left:90px;top:'+o.y+'px;font:500 36px "JetBrains Mono";letter-spacing:3px;color:#9aa4af;opacity:0',o.l);
    const bar=abs(r,'left:90px;top:'+(o.y+60)+'px;height:130px;width:0;border-radius:20px;background:'+o.c);
    const val=abs(r,'left:90px;top:'+(o.y+82)+'px;font:700 72px "Space Grotesk";color:#fff;opacity:0','');
    return {o,lb,bar,val};
  });
  const sub=abs(r,'left:0;width:1080px;top:1020px;text-align:center;font:700 54px/1.15 "Space Grotesk";color:#e8ebee;opacity:0','Zinsen <span style="color:#f87171">pro Jahr</span> – mehr Kosten für Kreditnehmer');
  return (lt,d)=>{
    fade(tag,P(lt,.05,.4),16);
    rows.forEach((x,i)=>{const t0=i?d*.45:.3;const p=ei(P(lt,t0,t0+1.1));fade(x.lb,P(lt,t0-.1,t0+.3),16);
      const w=x.o.v*sc*p;x.bar.style.width=w+'px';x.val.style.left=(90+w+24)+'px';x.val.style.opacity=clamp(p*3);x.val.textContent=Math.round(x.o.v*p).toLocaleString('de-DE')+' €';});
    fade(sub,P(lt,d*.8,d*.8+.5),24);
  };
};
SC.E3=(r)=>{
  const hd=abs(r,'left:0;width:1080px;top:290px;text-align:center;font:500 30px "JetBrains Mono";letter-spacing:5px;color:#9aa4af','SPAREN WIRD ATTRAKTIVER');
  const c1=card(r,'left:84px;top:380px;width:912px;height:270px;padding:36px 50px;border-color:#1f4a3d;background:#0e1f1a;opacity:0','<div class="mono" style="font-size:26px;letter-spacing:4px;color:#9aa4af">KONTO &amp; ANLEIHEN</div><div style="font-size:72px;font-weight:700;color:#14b8a6;line-height:1.1;white-space:nowrap">mehr Zinsen ↑</div>');
  const vs=abs(r,'left:0;width:1080px;top:690px;text-align:center;font:700 54px "Space Grotesk";color:#6b747e;opacity:0','konkurrieren mit');
  const c2=card(r,'left:84px;top:790px;width:912px;height:270px;padding:36px 50px;border-color:#1f3a5a;background:#0e1624;opacity:0','<div class="mono" style="font-size:26px;letter-spacing:4px;color:#9aa4af">AKTIEN</div><div style="font-size:72px;font-weight:700;color:#60a5fa;line-height:1.1;white-space:nowrap">müssen mehr überzeugen</div>');
  return (lt,d)=>{
    fade(hd,P(lt,.05,.4),16);
    const a=P(lt,.4,.9);c1.style.opacity=clamp(a*4);c1.style.transform='translateX('+((1-eo(a))*120)+'px)';
    fade(vs,P(lt,d*.45,d*.45+.4),16);
    const b=P(lt,d*.55,d*.55+.5);c2.style.opacity=clamp(b*4);c2.style.transform='translateX('+(-(1-eo(b))*120)+'px)';
  };
};
SC.E4=(r)=>{
  const hd=abs(r,'left:0;width:1080px;top:290px;text-align:center;font:500 30px "JetBrains Mono";letter-spacing:5px;color:#9aa4af','DIE WIPPE');
  const plank=abs(r,'left:140px;top:700px;width:800px;height:30px;border-radius:15px;background:#e8ebee;transform-origin:400px 15px');
  const lt1=abs(plank,'left:-10px;top:-140px;width:260px;text-align:center;font:700 64px "Space Grotesk";color:#60a5fa','ZINS');
  const rt1=abs(plank,'left:550px;top:-140px;width:260px;text-align:center;font:700 40px "Space Grotesk";color:#f87171','ANLEIHE-<br>KURS');
  const fulc=svg(r,'left:480px;top:730px','<path d="M60 0 L120 140 L0 140 Z" fill="#232830" stroke="#3b4450" stroke-width="4"/>',120,150);
  const chip=abs(r,'left:60px;width:960px;top:1000px;text-align:center;opacity:0','<span style="display:inline-block;background:#12161b;border:2px solid #f8717155;border-radius:999px;padding:18px 44px;font:700 46px \'Space Grotesk\';color:#f87171">Wachstumsaktien: oft empfindlicher</span>');
  return (lt,d)=>{
    fade(hd,P(lt,.05,.4),16);
    const ang=-lerp(0,13,eb(P(lt,d*.12,d*.12+1.0)));plank.style.transform='rotate('+ang+'deg)';
    lt1.style.transform='rotate('+(-ang)+'deg)';rt1.style.transform='rotate('+(-ang)+'deg)';
    pop(chip,P(lt,d*.68,d*.68+.5));
  };
};
SC.E5=cta('TENDENZEN, KEINE GARANTIE · ERFUNDENE BEISPIELZAHLEN');
