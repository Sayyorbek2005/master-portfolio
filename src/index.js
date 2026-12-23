import React, {useEffect, useRef, useState} from 'react';
import marks from './marks.json';
import {createRoot} from 'react-dom/client';
import {words, paths, links, cards, groups, tones, accents, deep} from './data';

const ids = ['home','about','services','skills','work','contact'];
const services = [['code','UI/UX & Frontend','ui'],['db','db','back'],['spark','titleAI','ai'],['layers','serviceCRM','crmservice'],['cap','mentor','teaching'],['robot','agents','agentBody'],['plane','bots','botBody'],['globe','domain','launch']];
const skills = [['users','chat','chatBody'],['case','lead','leadBody'],['code','solve','solveBody']];
const tech=groups.flatMap(g=>g[1]);
function Icon({name}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
function Logo({name}) {
  return <i aria-hidden="true" className="logo" style={{'--src':'url('+name+'.svg)'}}/>
}
function Contacts({compact=false}) {
  return <div className={compact?'social':''} id={compact?undefined:'links'}>
    {Object.entries(links).map(([k,url])=><a key={k} href={url} aria-label={k} target={k==='Email'?undefined:'_blank'} rel="noopener noreferrer">
      <Logo name={k.toLowerCase()}/>{!compact && <>{k==='Email'?url.slice(7):k}<Icon name="arrow"/></>}
    </a>)}
  </div>
}
function Stats({t}){
 const [rate,setRate]=useState(1)
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const start=performance.now();
  let id;
  function animate(now){
    const n=Math.min(1,(now-start)/1100);
    setRate(1-(1-n)**3);
    if(n<1)id=requestAnimationFrame(animate)
  }
  id=requestAnimationFrame(animate);
  return ()=>cancelAnimationFrame(id)
 },[])
 return <div className="wrap stats">{[['case',4,'year'],['cap',100,'students'],['folder',cards.length,'shown'],['layers',tech.length,'hard']].map(([icon,num,key],i)=><div key={key}><i><Icon name={icon}/></i><div><strong>{Math.round(num*rate)}{i<2&&<span>+</span>}</strong><small>{t(key)}</small></div></div>)}</div>
}
function Tiles({items,t}){
 return <div className="tiles">{items.map(([icon,title,body])=><article key={title}><Icon name={icon}/><h3>{t(title)}</h3><p>{t(body)}</p></article>)}</div>
}
function SkillCard({group,t}){
 const [expanded,setExpanded]=useState(false);
 const [key,tools,icon,hue]=group;
 return <article className="skill" style={{'--hue':hue}}>
   <div className="skillTitle"><i><Icon name={icon}/></i><h3>{t(key)}</h3></div>
   <ul id={'tools-'+icon}>
     {tools.slice(0,expanded?tools.length:6).map(x=><li key={x}>
       {marks[x]?<Logo name={'marks/'+marks[x]}/>:<Icon name={icon}/>}
       {t(x)}
     </li>)}
   </ul>
   <button aria-controls={'tools-'+icon} aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
     {t(expanded?'less':'more')}<Icon name="down"/>
   </button>
 </article>
}
function Gallery({t}){
 const [filter,choose]=useState('all')
 const [entry,show]=useState(cards[0])
 const dialog=useRef(null)
 const image=c=> c[3]==='oson'?<div className="thumb oson"><img src={c[2]} alt=""/></div>:<div className={'thumb '+(c[3]==='portfolio'||c[3]==='biology'?'cover':'')}>{c[2]?<img src={c[2]} alt="" loading="lazy"/>:<strong>Master <span>CRM</span></strong>}</div>
 return <>
 <div className="filters">{['all','CRM','edu','food','own'].map(k=><button key={k} aria-pressed={filter===k} onClick={()=>choose(k)}>{t(k)}</button>)}</div>
 <div className="tiles projects">{cards.filter(c=>filter==='all'||c[1]===filter).map(c=><button key={c[0]} onClick={()=>{show(c);dialog.current.showModal()}}>{image(c)}<div className="caption"><small>{cards.indexOf(c)<7?'Team Work · ':''}{t(c[1])}</small><h3>{c[0]}</h3><Icon name="arrow"/></div></button>)}</div>
 <dialog ref={dialog}><button className="dismiss" aria-label={t('closeBtn')} onClick={()=>dialog.current.close()}>×</button>{image(entry)}<p>{cards.indexOf(entry)<7?t('team'):t('own')} · {t(entry[1])}</p><h3>{entry[0]}</h3><p>{t(entry[3])}</p><b>{entry[4]}</b>{entry[3]==='portfolio'&&<p><a href="#home" onClick={()=>dialog.current.close()}>{t('home')} ↗</a></p>}</dialog>
 </>
}
function App() {
  const [lang,setLang]=useState(Number(localStorage.lang)||0);
  const [color,setColor]=useState(Number(localStorage.accent)||0);
  const [light,setLight]=useState(localStorage.mode==='light');
  const [panel,setPanel]=useState('');
  const [current,setCurrent]=useState('home');
  const cv=useRef(null);
  const t=k=>words[k]?.[lang]||k;
  const [soft,setSoft]=useState(false);
  useEffect(()=>{
    document.documentElement.lang=['uz','ru','en','tg'][lang];
    document.body.classList.toggle('light',light);
    document.body.style.setProperty('--accent',accents[color]);
    document.body.style.setProperty('--deep',deep[color]);
    localStorage.lang=lang;
    localStorage.mode=light?'light':'dark';
    localStorage.accent=color;
  },[lang,color,light]);
  useEffect(()=>{
    function update(){
      const visible=ids.filter(k=>document.getElementById(k).getBoundingClientRect().top<window.innerHeight*.33);
      setCurrent(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-3?'contact':visible.pop()||'home');
    }
    function escape(e){if(e.key==='Escape')setPanel('')}
    update();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('keydown',escape);
    return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('keydown',escape)}
  },[]);
  function control(id,content){
    return <button key={id} id={id} title={t(id)} aria-expanded={panel===id} onClick={()=>setPanel(panel===id?'':id)}>{content}</button>
  }
  function select(i){
    if(panel==='language')setLang(i);
    else setColor(i);
    document.getElementById(panel).focus();
    setPanel('');
  }
  return <div onClick={()=>setPanel('')}>
    <header><div className="wrap bar">
      <a className="brand" href="#home"><svg viewBox="0 0 48 38"><path d="M19 3H39L33 11H17L14 15H38L24 35H3L9 27H25L28 23H4Z" fill="currentColor"/></svg>Sayyorbek<span>.</span></a>
      <nav className={panel==='menu'?'open':''}>{ids.map(id=><a key={id} className={current===id?'on':''} href={'#'+id}>{t(id)}</a>)}</nav>
      <aside onClick={e=>e.stopPropagation()}>
        {control('language',<><Icon name="globe"/>{['UZ','RU','EN','TG'][lang]}<Icon name="down"/></>)}
        {control('colors',<Icon name="colors"/>)}
        <button id="theme" title={t('theme')} aria-pressed={light} onClick={()=>{setLight(!light);setPanel('')}}><Icon name={light?'moon':'sun'}/></button>
        {control('menu',<Icon name="menu"/>)}
        {panel==='language' && <div id="popup">{['O‘zbekcha','Русский','English','Тоҷикӣ'].map((v,i)=><button key={v} onClick={()=>select(i)}>{v}{lang===i?' ✓':''}</button>)}</div>}
        {panel==='colors' && <div id="popup">{t('colors')}<strong className="tone">{tones[color][lang]}</strong><div className="swatches">{deep.map((v,i)=><button key={v} style={{background:v}} aria-label={tones[i][lang]} title={tones[i][lang]} aria-pressed={color===i} onClick={()=>select(i)}>{i===color?'✓':''}</button>)}</div></div>}
      </aside>
    </div></header>
    <main>
      <section className="wrap hero" id="home">
        <div className="intro">
          <div className="hello"><i/> Sayyorbek Xoliqov</div>
          <h1>Full-Stack<br/><span>Developer</span>.</h1>
          <p>{t('intro')}</p>
          <div className="actions"><a href="#work" className="primary">{t('works')}<Icon name="arrow"/></a><a href="#contact">{t('talk')}<Logo name="telegram"/></a></div>
          <Contacts compact/>
        </div>
        <div className="photo"><img src="Sayyorbek.jpg" alt="Sayyorbek Xoliqov"/><div className="badge"><Icon name="spark"/>{t('titleAI')}</div></div>
      </section>
      <Stats t={t}/>
      <section className="wrap about section" id="about"><div><label>01 / {t('about')}</label><h2>{t('who')}</h2></div><div><p>{t('bio')}</p><button className="line" onClick={()=>cv.current.showModal()}>{t('cv')} <Icon name="arrow"/></button></div></section>
      <section className="wrap section" id="services"><label>02 / {t('services')}</label><h2>{t('what')}</h2><Tiles items={services} t={t}/></section>
      <section className="wrap section" id="skills"><label>03 / {t('skills')}</label><h2>{t('skillTitle')}</h2>
      <div className="filters">{['hard','soft'].map((k,i)=><button key={k} aria-pressed={soft===!!i} onClick={()=>setSoft(!!i)}>{t(k)}</button>)}</div>
      {soft?<Tiles items={skills} t={t}/>:<div className="skillGrid">{groups.map(g=><SkillCard key={g[0]} group={g} t={t}/>)}</div>}
      </section>
      <section className="wrap section" id="work"><label>04 / {t('work')}</label><h2>{t('built')}</h2><Gallery t={t}/></section>
      <section className="wrap section about" id="contact"><div><label>05 / {t('contact')}</label><h2>{t('tell')}</h2></div><Contacts/></section>
    </main>
    <footer className="wrap">© 2026 Sayyorbek Xoliqov<a href="#home" id="toplink" aria-label={t('home')}>↑</a></footer>
    <dialog ref={cv}><button id="closeBtn" title={t('closeBtn')} onClick={()=>cv.current.close()}>×</button>
      <article><h3>Sayyorbek Xoliqov</h3><p>Full-Stack Developer</p><p>4+ {t('year')} · 100+ {t('students')}</p><p>{t('bio')}</p><p>{t('ai')}</p>
      {groups.map(([k,items])=><div key={k}><b>{t(k)}</b> — {items.map(t).join(', ')}</div>)}<p>Oson Savdo CRM — {t('oson')}</p><p>Master CRM — {t('crm')}</p><p>IT TAT — {t('tat')}</p>
      <p>{Object.values(links).map(url=><React.Fragment key={url}>{url.replace('mailto:','')}<br/></React.Fragment>)}</p>
      <button className="line" onClick={()=>window.print()}>{t('print')}</button></article>
    </dialog>
  </div>
}
createRoot(document.getElementById('root')).render(<App/>);
