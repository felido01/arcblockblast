import { useState, useEffect, useRef } from "react";

const C = ["#FF3B5C","#0A84FF","#30D158","#FFD60A","#BF5AF2","#FF9F0A"];
const rnd = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
const pad = n => String(n).padStart(2,"0");

/* ── responsive hook ─────────────────────────────── */
function useIsMobile() {
  const [mob, setMob] = useState(typeof window !== "undefined" ? window.innerWidth < 768 : false);
  useEffect(() => {
    const fn = () => setMob(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return mob;
}

/* ── favicon ─────────────────────────────────────── */
function useFavicon() {
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 32; canvas.height = 32;
    const ctx = canvas.getContext("2d");
    [["#FF3B5C",2,2],["#FFD60A",18,2],["#30D158",2,18],["#0A84FF",18,18]].forEach(([c,x,y]) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x,y,12,12,3); ctx.fill();
    });
    const link = document.createElement("link"); link.rel = "icon"; link.href = canvas.toDataURL();
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  },[]);
}

/* ── background particles ────────────────────────── */
function BgGrid() {
  const particles = useRef(
    Array.from({length:16},(_,i) => ({id:i,color:C[i%C.length],x:rnd(0,100),y:rnd(0,100),size:rnd(7,18),dur:rnd(20,40),delay:rnd(0,14)}))
  ).current;
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:0}}>
      {particles.map(p => (
        <div key={p.id} style={{position:"absolute",left:`${p.x}%`,top:`${p.y}%`,width:p.size,height:p.size,background:p.color,borderRadius:3,opacity:0.06,animation:`drift ${p.dur}s ${p.delay}s ease-in-out infinite alternate`}}/>
      ))}
    </div>
  );
}

/* ── live board preview ──────────────────────────── */
function LiveBoard() {
  const [cells,setCells] = useState(() =>
    Array.from({length:49},(_,i) => ({id:i,color:Math.random()>0.52?C[rnd(0,5)]:null,pop:false}))
  );
  useEffect(() => {
    const t = setInterval(() => {
      setCells(prev => {
        const next = prev.map(c => ({...c,pop:false}));
        if(Math.random()>0.5){
          const row=rnd(0,6);
          const full=next.slice(row*7,row*7+7).every(c=>c.color);
          if(full) for(let i=row*7;i<row*7+7;i++) next[i]={...next[i],color:null,pop:true};
        }
        const col=C[rnd(0,5)];
        const empty=next.map((c,i)=>!c.color?i:-1).filter(i=>i>=0);
        if(empty.length>0){const idx=empty[rnd(0,Math.min(2,empty.length-1))];next[idx]={...next[idx],color:col,pop:true};}
        return next;
      });
    },700);
    return () => clearInterval(t);
  },[]);
  return (
    <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4,width:"100%"}}>
      {cells.map(cell => (
        <div key={cell.id} style={{aspectRatio:"1",background:cell.color?`${cell.color}bb`:"rgba(255,255,255,0.04)",borderRadius:8,border:cell.color?`1px solid ${cell.color}`:"1px solid rgba(255,255,255,0.07)",boxShadow:cell.color?`0 0 12px ${cell.color}44,inset 0 1px 0 rgba(255,255,255,0.2)`:"none",transition:"all 0.32s cubic-bezier(0.34,1.56,0.64,1)",transform:cell.pop?"scale(1.15)":"scale(1)"}}/>
      ))}
    </div>
  );
}

/* ── glass card ──────────────────────────────────── */
function Glass({children,style={},hover=false,glow=null,onClick}) {
  const [h,setH] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={()=>hover&&setH(true)}
      onMouseLeave={()=>hover&&setH(false)}
      style={{
        background:"rgba(255,255,255,0.045)",
        backdropFilter:"blur(24px)",WebkitBackdropFilter:"blur(24px)",
        border:`1px solid ${h?"rgba(255,255,255,0.16)":"rgba(255,255,255,0.08)"}`,
        borderRadius:24,
        boxShadow:glow&&h?`0 0 40px ${glow}28,0 16px 48px rgba(0,0,0,0.35)`:"0 8px 32px rgba(0,0,0,0.22)",
        transform:hover&&h?"translateY(-4px)":"none",
        transition:"all 0.2s cubic-bezier(0.34,1.2,0.64,1)",
        ...style
      }}
    >{children}</div>
  );
}

/* ── pill ────────────────────────────────────────── */
function Pill({children,color="#30D158"}) {
  return (
    <div style={{display:"inline-flex",alignItems:"center",gap:7,background:`${color}14`,border:`1px solid ${color}2e`,borderRadius:100,padding:"6px 14px"}}>
      <div style={{width:6,height:6,borderRadius:"50%",background:color,boxShadow:`0 0 6px ${color}`,animation:"glow 2s ease-in-out infinite"}}/>
      <span style={{fontSize:11,fontWeight:700,color,fontFamily:"'Syne',sans-serif",letterSpacing:"0.06em"}}>{children}</span>
    </div>
  );
}

/* ── button ──────────────────────────────────────── */
function Btn({children,onClick,color="#FFD60A",textColor="#000",style={},href,fullWidth=false}) {
  const [h,setH] = useState(false);
  const base = {
    background:color,border:`1.5px solid ${color}`,borderRadius:14,cursor:"pointer",
    fontFamily:"'Syne',sans-serif",fontWeight:700,color:textColor,
    transition:"all 0.15s",transform:h?"scale(1.03)":"scale(1)",
    boxShadow:h?`0 0 28px ${color}55`:`0 0 16px ${color}28`,
    display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8,
    textDecoration:"none",width:fullWidth?"100%":"auto",
    ...style
  };
  if(href) return <a href={href} target="_blank" rel="noreferrer" onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)} style={base}>{children}</a>;
  return <button onClick={onClick} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)} style={base}>{children}</button>;
}

/* ── hamburger icon ──────────────────────────────── */
function Hamburger({open, onClick}) {
  return (
    <button onClick={onClick} style={{background:"none",border:"none",cursor:"pointer",padding:8,display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",gap:0,width:40,height:40}}>
      <span style={{display:"block",width:22,height:2,background:"#fff",borderRadius:2,transition:"all 0.3s cubic-bezier(0.34,1.56,0.64,1)",transform:open?"translateY(6px) rotate(45deg)":"none",marginBottom:4}}/>
      <span style={{display:"block",width:22,height:2,background:"#fff",borderRadius:2,transition:"all 0.25s",opacity:open?0:1,transform:open?"scaleX(0)":"scaleX(1)",marginBottom:4}}/>
      <span style={{display:"block",width:22,height:2,background:"#fff",borderRadius:2,transition:"all 0.3s cubic-bezier(0.34,1.56,0.64,1)",transform:open?"translateY(-6px) rotate(-45deg)":"none"}}/>
    </button>
  );
}

/* ── mobile drawer ───────────────────────────────── */
function MobileMenu({open, onClose, onConnect, address}) {
  return (
    <>
      {/* backdrop */}
      <div
        onClick={onClose}
        style={{position:"fixed",inset:0,zIndex:89,background:"rgba(0,0,0,0.5)",backdropFilter:"blur(4px)",opacity:open?1:0,pointerEvents:open?"all":"none",transition:"opacity 0.3s"}}
      />
      {/* drawer */}
      <div style={{
        position:"fixed",top:66,left:0,right:0,zIndex:90,
        background:"rgba(8,8,18,0.97)",
        backdropFilter:"blur(28px)",WebkitBackdropFilter:"blur(28px)",
        borderBottom:"1px solid rgba(255,255,255,0.08)",
        padding:"24px 20px 28px",
        transform:open?"translateY(0)":"translateY(-110%)",
        transition:"transform 0.4s cubic-bezier(0.34,1.2,0.64,1)",
        display:"flex",flexDirection:"column",gap:12,
      }}>
        <Pill color="#30D158">Arc Testnet Live</Pill>

        <div style={{height:1,background:"rgba(255,255,255,0.06)",margin:"4px 0"}}/>

        <a href="https://faucet.circle.com" target="_blank" rel="noreferrer" style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 16px",background:"rgba(191,90,242,0.08)",border:"1px solid rgba(191,90,242,0.2)",borderRadius:14,textDecoration:"none"}}>
          <span style={{fontFamily:"'Syne',sans-serif",fontWeight:700,color:"#BF5AF2",fontSize:15}}>Faucet</span>
          <span style={{color:"rgba(191,90,242,0.5)",fontSize:13}}>→</span>
        </a>

        <a href="https://discord.gg/buildonarc" target="_blank" rel="noreferrer" style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 16px",background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:14,textDecoration:"none"}}>
          <span style={{fontFamily:"'Syne',sans-serif",fontWeight:700,color:"rgba(255,255,255,0.7)",fontSize:15}}>Discord</span>
          <span style={{color:"rgba(255,255,255,0.2)",fontSize:13}}>→</span>
        </a>

        <a href="https://docs.arc.network" target="_blank" rel="noreferrer" style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 16px",background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:14,textDecoration:"none"}}>
          <span style={{fontFamily:"'Syne',sans-serif",fontWeight:700,color:"rgba(255,255,255,0.7)",fontSize:15}}>Docs</span>
          <span style={{color:"rgba(255,255,255,0.2)",fontSize:13}}>→</span>
        </a>

        <div style={{height:1,background:"rgba(255,255,255,0.06)",margin:"4px 0"}}/>

        {address ? (
          <div style={{display:"flex",alignItems:"center",gap:10,padding:"14px 16px",background:"rgba(48,209,88,0.06)",border:"1px solid rgba(48,209,88,0.15)",borderRadius:14}}>
            <div style={{width:8,height:8,borderRadius:"50%",background:"#30D158",boxShadow:"0 0 8px #30D158"}}/>
            <span style={{fontFamily:"monospace",fontSize:14,color:"rgba(255,255,255,0.6)"}}>{address.slice(0,6)}...{address.slice(-4)}</span>
          </div>
        ) : (
          <Btn onClick={()=>{onConnect();onClose();}} style={{padding:"15px",fontSize:15,borderRadius:14}} fullWidth>
            Connect Wallet
          </Btn>
        )}
      </div>
    </>
  );
}

/* ── stat card ───────────────────────────────────── */
function Stat({label,value,color}) {
  return (
    <Glass style={{padding:"16px 18px",flex:"1 1 100px",minWidth:100}} hover glow={color}>
      <div style={{fontSize:10,color:"rgba(255,255,255,0.28)",letterSpacing:"0.12em",fontWeight:600,marginBottom:7}}>{label}</div>
      <div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:800,color}}>{value}</div>
    </Glass>
  );
}

/* ── step card ───────────────────────────────────── */
function Step({n,title,desc,color,delay}) {
  return (
    <Glass style={{padding:"26px 22px",flex:"1 1 200px",animation:`fadeUp 0.6s ${delay}s both`}} hover glow={color}>
      <div style={{width:40,height:40,borderRadius:12,background:`${color}18`,border:`1px solid ${color}35`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:14,color,marginBottom:14}}>{n}</div>
      <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:800,color:"#fff",margin:"0 0 8px"}}>{title}</h3>
      <p style={{fontSize:13,color:"rgba(255,255,255,0.38)",lineHeight:1.7,margin:0}}>{desc}</p>
    </Glass>
  );
}

/* ── connect modal ───────────────────────────────── */
function Modal({onClose,onConnect,connecting}) {
  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,zIndex:200,background:"rgba(0,0,0,0.75)",backdropFilter:"blur(18px)",display:"flex",alignItems:"center",justifyContent:"center",padding:16,animation:"fadeIn 0.2s"}}>
      <Glass onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:380,padding:28,borderRadius:28,background:"rgba(8,8,18,0.96)",border:"1px solid rgba(255,255,255,0.12)",animation:"scaleIn 0.25s cubic-bezier(0.34,1.56,0.64,1)"}}>
        <div style={{textAlign:"center",marginBottom:24}}>
          <div style={{width:56,height:56,borderRadius:16,background:"rgba(255,214,10,0.1)",border:"1px solid rgba(255,214,10,0.22)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,margin:"0 auto 12px"}}>⬡</div>
          <h2 style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:21,color:"#fff",margin:"0 0 5px"}}>Connect Wallet</h2>
          <p style={{fontSize:13,color:"rgba(255,255,255,0.3)"}}>Arc Testnet · Circle USDC</p>
        </div>
        {[{name:"MetaMask",icon:"🦊"},{name:"WalletConnect",icon:"🔗"},{name:"Coinbase Wallet",icon:"🔵"}].map(w=>(
          <button key={w.name} onClick={onConnect} disabled={connecting} style={{width:"100%",padding:"14px 16px",marginBottom:8,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.09)",borderRadius:14,cursor:"pointer",display:"flex",alignItems:"center",gap:13,transition:"background 0.15s"}}>
            <span style={{fontSize:20}}>{w.icon}</span>
            <span style={{fontFamily:"'Syne',sans-serif",fontWeight:700,color:"#fff",fontSize:14,flex:1,textAlign:"left"}}>{connecting?"Connecting...":w.name}</span>
            <span style={{color:"rgba(255,255,255,0.2)",fontSize:13}}>→</span>
          </button>
        ))}
        <div style={{marginTop:16,padding:14,background:"rgba(191,90,242,0.08)",border:"1px solid rgba(191,90,242,0.18)",borderRadius:12,textAlign:"center"}}>
          <p style={{fontSize:12,color:"rgba(191,90,242,0.85)",lineHeight:1.65,margin:0}}>
            Need test USDC?{" "}
            <a href="https://faucet.circle.com" target="_blank" rel="noreferrer" style={{color:"#BF5AF2",fontWeight:700}}>Claim free from the faucet</a>
          </p>
        </div>
      </Glass>
    </div>
  );
}

/* ══ MAIN ════════════════════════════════════════════ */
export default function BlockBlast() {
  useFavicon();
  const mob = useIsMobile();
  const [menuOpen,setMenuOpen] = useState(false);
  const [showModal,setShowModal] = useState(false);
  const [connecting,setConnecting] = useState(false);
  const [address,setAddress] = useState(null);
  const [countdown,setCountdown] = useState({h:14,m:22,s:0});

  // close menu on resize to desktop
  useEffect(() => { if(!mob) setMenuOpen(false); },[mob]);
  // lock scroll when menu open
  useEffect(() => { document.body.style.overflow = menuOpen?"hidden":""; return ()=>{document.body.style.overflow="";} },[menuOpen]);

  useEffect(() => {
    const t = setInterval(() => {
      setCountdown(c => {
        let {h,m,s}=c; s--;
        if(s<0){s=59;m--;} if(m<0){m=59;h--;} if(h<0){h=23;m=59;s=59;}
        return {h,m,s};
      });
    },1000);
    return ()=>clearInterval(t);
  },[]);

  const handleConnect = async() => {
    setConnecting(true);
    await new Promise(r=>setTimeout(r,1200));
    setAddress("0x"+Math.random().toString(16).slice(2,10)+"4f2a");
    setConnecting(false);
    setShowModal(false);
  };

  return (
    <div style={{background:"#06060f",minHeight:"100vh",color:"#fff",fontFamily:"'DM Sans',sans-serif",overflowX:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        @keyframes drift{from{transform:translateY(0) rotate(0deg);}to{transform:translateY(-28px) rotate(18deg);}}
        @keyframes glow{0%,100%{opacity:1;}50%{opacity:0.35;}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(28px);}to{opacity:1;transform:translateY(0);}}
        @keyframes fadeIn{from{opacity:0;}to{opacity:1;}}
        @keyframes scaleIn{from{opacity:0;transform:scale(0.9);}to{opacity:1;transform:scale(1);}}
        @keyframes shimmer{0%{background-position:-200% center;}100%{background-position:200% center;}}
        @keyframes floatY{0%,100%{transform:translateY(0);}50%{transform:translateY(-10px);}}
        button{outline:none;border:none;}
        ::-webkit-scrollbar{width:4px;}
        ::-webkit-scrollbar-track{background:#06060f;}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:4px;}
      `}</style>

      {/* ── NAV ─────────────────────────────────────────── */}
      <nav style={{position:"sticky",top:0,zIndex:100,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 clamp(16px,5vw,64px)",height:66,background:"rgba(6,6,15,0.88)",backdropFilter:"blur(28px)",WebkitBackdropFilter:"blur(28px)",borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
        {/* Logo */}
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:3}}>
            {["#FF3B5C","#FFD60A","#30D158","#0A84FF"].map((c,i)=>(
              <div key={i} style={{width:9,height:9,background:c,borderRadius:2,boxShadow:`0 0 7px ${c}88`}}/>
            ))}
          </div>
          <span style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:19,letterSpacing:"-0.01em"}}>Block<span style={{color:"#FFD60A"}}>Blast</span></span>
        </div>

        {/* Desktop right */}
        {!mob && (
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <Pill color="#30D158">Arc Testnet</Pill>
            <Btn href="https://faucet.circle.com" color="#BF5AF2" textColor="#fff" style={{padding:"9px 18px",fontSize:13,borderRadius:12}}>Faucet</Btn>
            {address ? (
              <Glass style={{padding:"8px 16px",borderRadius:100,display:"flex",alignItems:"center",gap:8,cursor:"default"}}>
                <div style={{width:7,height:7,borderRadius:"50%",background:"#30D158",boxShadow:"0 0 8px #30D158"}}/>
                <span style={{fontSize:13,fontFamily:"monospace",color:"rgba(255,255,255,0.6)"}}>{address.slice(0,6)}...{address.slice(-4)}</span>
              </Glass>
            ):(
              <Btn onClick={()=>setShowModal(true)} style={{padding:"9px 22px",fontSize:13,borderRadius:12}}>Connect Wallet</Btn>
            )}
          </div>
        )}

        {/* Mobile right */}
        {mob && (
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            {address && (
              <div style={{width:8,height:8,borderRadius:"50%",background:"#30D158",boxShadow:"0 0 8px #30D158"}}/>
            )}
            <Hamburger open={menuOpen} onClick={()=>setMenuOpen(o=>!o)}/>
          </div>
        )}
      </nav>

      {/* Mobile drawer */}
      <MobileMenu open={menuOpen} onClose={()=>setMenuOpen(false)} onConnect={()=>setShowModal(true)} address={address}/>

      {/* ── HERO ─────────────────────────────────────────── */}
      <section style={{position:"relative",minHeight:"92vh",display:"flex",alignItems:"center",padding:`${mob?"48px":"60px"} clamp(16px,6vw,80px)`,overflow:"hidden"}}>
        <BgGrid/>
        <div style={{position:"absolute",top:"20%",left:"40%",width:560,height:560,background:"radial-gradient(circle,#FF3B5C09,#0A84FF06 55%,transparent 70%)",pointerEvents:"none",zIndex:0}}/>
        <div style={{position:"absolute",bottom:0,left:0,right:0,height:160,background:"linear-gradient(transparent,#06060f)",pointerEvents:"none",zIndex:1}}/>

        <div style={{maxWidth:1200,margin:"0 auto",width:"100%",display:"flex",alignItems:"center",gap:mob?32:52,flexDirection:mob?"column":"row",position:"relative",zIndex:2}}>

          {/* Left text */}
          <div style={{flex:"1 1 360px",width:"100%",animation:"fadeUp 0.7s 0.1s both",textAlign:mob?"center":"left"}}>
            <div style={{marginBottom:20,display:"flex",justifyContent:mob?"center":"flex-start"}}>
              <Pill color="#FFD60A">Now live on Arc Testnet</Pill>
            </div>

            <h1 style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:mob?"clamp(36px,10vw,52px)":"clamp(40px,5.5vw,80px)",lineHeight:1.04,letterSpacing:"-0.03em",marginBottom:20}}>
              The block puzzle<br/>
              <span style={{background:"linear-gradient(90deg,#FF3B5C,#FFD60A 38%,#30D158 68%,#0A84FF)",backgroundSize:"200% auto",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",animation:"shimmer 4s linear infinite"}}>built on-chain.</span>
            </h1>

            <p style={{fontSize:mob?14:16,color:"rgba(255,255,255,0.36)",lineHeight:1.72,maxWidth:mob?"100%":460,marginBottom:32,marginLeft:mob?"auto":"0",marginRight:mob?"auto":"0"}}>
              Claim free test USDC from the faucet, connect your wallet, and compete. Every score is recorded on Arc Testnet. No real money involved.
            </p>

            <div style={{display:"flex",gap:10,flexDirection:mob?"column":"row",marginBottom:40,alignItems:mob?"stretch":"flex-start"}}>
              <Btn onClick={()=>setShowModal(true)} style={{padding:"15px 32px",fontSize:15,borderRadius:16}} fullWidth={mob}>Play Now</Btn>
              <Btn href="https://faucet.circle.com" color="#BF5AF2" textColor="#fff" style={{padding:"15px 24px",fontSize:15,borderRadius:16}} fullWidth={mob}>Get Test USDC</Btn>
            </div>

            <div style={{display:"flex",gap:8,flexWrap:"wrap",justifyContent:mob?"center":"flex-start"}}>
              <Stat label="PLAYERS" value="—" color="#FF3B5C"/>
              <Stat label="GAMES PLAYED" value="—" color="#0A84FF"/>
              <Stat label="USDC PAID OUT" value="—" color="#30D158"/>
            </div>
          </div>

          {/* Right preview */}
          <div style={{flex:"1 1 300px",width:"100%",maxWidth:mob?"100%":360,display:"flex",flexDirection:"column",alignItems:"center",gap:14,animation:"fadeUp 0.7s 0.28s both"}}>
            <Glass style={{padding:18,borderRadius:28,width:"100%",animation:"floatY 5s ease-in-out infinite"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginBottom:14}}>
                <div>
                  <p style={{fontSize:9,color:"rgba(255,255,255,0.25)",letterSpacing:"0.12em",marginBottom:3}}>SCORE</p>
                  <p style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:26,color:"#fff",lineHeight:1}}>—</p>
                </div>
                <div style={{textAlign:"right"}}>
                  <p style={{fontSize:9,color:"rgba(255,255,255,0.25)",letterSpacing:"0.12em",marginBottom:3}}>BEST</p>
                  <p style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:19,color:"#FFD60A",lineHeight:1}}>—</p>
                </div>
              </div>
              <LiveBoard/>
              <div style={{display:"flex",gap:8,marginTop:12,justifyContent:"center"}}>
                {["#FF3B5C","#0A84FF","#30D158"].map((c,i)=>(
                  <div key={i} style={{flex:1,aspectRatio:"1",maxWidth:54,background:`${c}14`,border:`1px solid ${c}40`,borderRadius:11,display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <div style={{width:18,height:18,background:c,borderRadius:4,boxShadow:`0 0 10px ${c}88,inset 0 1px 0 rgba(255,255,255,0.3)`}}/>
                  </div>
                ))}
              </div>
            </Glass>

            <Glass style={{padding:"16px 22px",borderRadius:20,width:"100%",textAlign:"center"}}>
              <p style={{fontSize:9,color:"rgba(255,255,255,0.25)",letterSpacing:"0.14em",marginBottom:10}}>DAILY RESET IN</p>
              <div style={{display:"flex",justifyContent:"center",gap:16}}>
                {[{v:countdown.h,l:"HRS"},{v:countdown.m,l:"MIN"},{v:countdown.s,l:"SEC"}].map(({v,l})=>(
                  <div key={l} style={{textAlign:"center"}}>
                    <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:26,color:"#FFD60A",lineHeight:1,minWidth:36}}>{pad(v)}</div>
                    <div style={{fontSize:9,color:"rgba(255,255,255,0.22)",letterSpacing:"0.12em",marginTop:4}}>{l}</div>
                  </div>
                ))}
              </div>
            </Glass>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────── */}
      <section style={{padding:`72px clamp(16px,6vw,80px)`}}>
        <div style={{maxWidth:1100,margin:"0 auto"}}>
          <div style={{marginBottom:44,animation:"fadeUp 0.6s both",textAlign:mob?"center":"left"}}>
            <Pill color="#0A84FF">How it works</Pill>
            <h2 style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:"clamp(26px,4vw,44px)",marginTop:14,letterSpacing:"-0.025em"}}>
              Three steps.<br/><span style={{color:"rgba(255,255,255,0.2)"}}>Zero real money.</span>
            </h2>
          </div>
          <div style={{display:"flex",gap:14,flexDirection:mob?"column":"row"}}>
            <Step n="01" title="Claim test USDC" desc="Open the Faucet, connect your wallet, and receive free test USDC on Arc Testnet. Takes under a minute." color="#BF5AF2" delay={0}/>
            <Step n="02" title="Connect and enter" desc="Connect your EVM wallet. The app detects Arc Testnet and switches automatically if needed." color="#0A84FF" delay={0.1}/>
            <Step n="03" title="Play and compete" desc="Blast blocks, clear rows, build your score. Submit on-chain when the board fills and take your place on the leaderboard." color="#30D158" delay={0.2}/>
          </div>
        </div>
      </section>

      {/* ── LEADERBOARD ──────────────────────────────────── */}
      <section style={{padding:`0 clamp(16px,6vw,80px) 90px`}}>
        <div style={{maxWidth:660,margin:"0 auto"}}>
          <div style={{display:"flex",alignItems:mob?"flex-start":"flex-end",justifyContent:"space-between",flexDirection:mob?"column":"row",gap:14,marginBottom:26}}>
            <div>
              <Pill color="#FF3B5C">Leaderboard</Pill>
              <h2 style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:"clamp(24px,3.5vw,38px)",marginTop:12,letterSpacing:"-0.02em"}}>Top scores</h2>
            </div>
            <Glass style={{padding:"10px 18px",textAlign:"center",borderRadius:16,flexShrink:0,alignSelf:mob?"flex-start":"auto"}}>
              <p style={{fontSize:9,color:"rgba(255,255,255,0.25)",letterSpacing:"0.1em",marginBottom:4}}>RESETS IN</p>
              <p style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:17,color:"#FFD60A"}}>{pad(countdown.h)}:{pad(countdown.m)}:{pad(countdown.s)}</p>
            </Glass>
          </div>

          {[1,2,3,4,5].map(rank=>(
            <Glass key={rank} style={{padding:"13px 16px",borderRadius:14,marginBottom:7,background:rank===1?"rgba(255,214,10,0.04)":"rgba(255,255,255,0.025)",border:rank===1?"1px solid rgba(255,214,10,0.14)":"1px solid rgba(255,255,255,0.05)"}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontFamily:"'Syne',sans-serif",fontSize:12,color:"rgba(255,255,255,0.16)",width:24,textAlign:"center",flexShrink:0}}>#{rank}</span>
                <span style={{flex:1,fontSize:13,color:"rgba(255,255,255,0.18)",fontStyle:"italic"}}>No entries yet</span>
                <span style={{fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:15,color:"rgba(255,255,255,0.14)",flexShrink:0}}>—</span>
                <span style={{fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:12,color:"rgba(48,209,88,0.3)",minWidth:60,textAlign:"right",flexShrink:0}}>— USDC</span>
              </div>
            </Glass>
          ))}

          <p style={{fontSize:12,color:"rgba(255,255,255,0.18)",textAlign:"center",marginTop:14}}>Be the first to play and claim the top spot.</p>

          <div style={{textAlign:"center",marginTop:22}}>
            <Btn onClick={()=>setShowModal(true)} style={{padding:"15px 40px",fontSize:15,borderRadius:16}} fullWidth={mob}>Start playing</Btn>
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────── */}
      <footer style={{borderTop:"1px solid rgba(255,255,255,0.06)",padding:"24px clamp(16px,5vw,64px)"}}>
        <div style={{maxWidth:1200,margin:"0 auto",display:"flex",alignItems:mob?"flex-start":"center",justifyContent:"space-between",flexDirection:mob?"column":"row",gap:16}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:3}}>
              {["#FF3B5C","#FFD60A","#30D158","#0A84FF"].map((c,i)=><div key={i} style={{width:7,height:7,background:c,borderRadius:2}}/>)}
            </div>
            <span style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:15}}>Block<span style={{color:"#FFD60A"}}>Blast</span></span>
          </div>
          <p style={{fontSize:12,color:"rgba(255,255,255,0.16)"}}>Built on Arc Testnet · Powered by Circle USDC</p>
          <div style={{display:"flex",gap:20}}>
            {[["Discord","https://discord.gg/buildonarc"],["Faucet","https://faucet.circle.com"],["Docs","https://docs.arc.network"]].map(([l,h])=>(
              <a key={l} href={h} target="_blank" rel="noreferrer" style={{color:"rgba(255,255,255,0.22)",fontSize:13,textDecoration:"none"}}>{l}</a>
            ))}
          </div>
        </div>
      </footer>

      {showModal && <Modal onClose={()=>setShowModal(false)} onConnect={handleConnect} connecting={connecting}/>}
    </div>
  );
}