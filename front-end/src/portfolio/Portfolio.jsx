import React,{createContext,useContext,useEffect,useState,useRef} from 'react';
import {Link,useLocation,useParams} from 'react-router-dom';
import {useDispatch,useSelector} from 'react-redux';
import {fetchAllProjects} from '../redux/ApiCalls/projectApiCall';
import {fetchCategories} from '../redux/ApiCalls/categoryApicall';
import {createMessage} from '../redux/ApiCalls/messageApiCall';
import {logoutUser} from '../redux/ApiCalls/authApiCall';
import request from '../utils/request';
import content from './content';
import './portfolio.css';

export const publicLogin=process.env.REACT_APP_PUBLIC_LOGIN==='true';
export const publicRegistration=process.env.REACT_APP_PUBLIC_REGISTRATION==='true';
const Context=createContext();
export const usePortfolio=()=>useContext(Context);
const ids=['about','skills','experience','projects','contact'];
const iconNames=['fa-code','fa-database','fa-microchip','fa-robot'];
const asset=(path)=>process.env.PUBLIC_URL+path;
export function PortfolioProvider({children}){
 const [lang,setLang]=useState(()=>{const l=localStorage.getItem('portfolioLanguage');return content[l]?l:'de'});
 const [theme,setTheme]=useState(()=>localStorage.getItem('theme')==='light'?'light':'dark');
 useEffect(()=>{localStorage.setItem('portfolioLanguage',lang);document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';},[lang]);
 useEffect(()=>{localStorage.setItem('theme',theme);document.documentElement.dataset.theme=theme;document.body.classList.toggle('dark',theme==='dark');},[theme]);
 return <Context.Provider value={{lang,setLang,theme,setTheme,t:content[lang]}}>{children}</Context.Provider>
}
export function PortfolioHeader(){
 const {t,lang,setLang,theme,setTheme}=usePortfolio(),[menu,setMenu]=useState(false);
 const user=useSelector(s=>s.auth.user), dispatch=useDispatch(), location=useLocation();
 useEffect(()=>setMenu(false),[location.pathname,location.hash,lang]);
 useEffect(()=>{if(location.pathname==='/'){if(location.hash){const target=document.getElementById(location.hash.slice(1));target?.scrollIntoView()}else window.scrollTo(0,0)}},[location.pathname,location.hash]);
 return <header className="pf-header"><div className="pf-wrap pf-nav">
  <Link to="/" className="pf-brand" aria-label="Shadi Alhamdo"><span className="pf-mark">SA<span>.</span></span><span className="pf-brand-name">Shadi Alhamdo</span></Link>
  <nav aria-label={t.menu} className={menu?'pf-links pf-open':'pf-links'}>{ids.map((id,i)=><Link key={id} to={'/#'+id}>{t.nav[i]}</Link>)}
   {user?.isAdmin&&<Link to="/admin">{t.admin}</Link>}{!user&&publicLogin&&<Link to="/login">{t.login}</Link>}{!user&&publicRegistration&&<Link to="/register">{t.register}</Link>}{user&&<button onClick={()=>dispatch(logoutUser())}>{t.logout}</button>}</nav>
  <div className="pf-controls"><select aria-label="Language / Sprache / اللغة" value={lang} onChange={e=>setLang(e.target.value)}><option value="de">DE</option><option value="en">EN</option><option value="ar">AR</option></select><button className="pf-icon-button" aria-label={t.theme} onClick={()=>setTheme(theme==='dark'?'light':'dark')}><i className={'fa-solid '+(theme==='dark'?'fa-sun':'fa-moon')}/></button><button className="pf-menu pf-icon-button" aria-label={t.menu} aria-expanded={menu} onClick={()=>setMenu(!menu)}><i className={'fa-solid '+(menu?'fa-xmark':'fa-bars')}/></button></div>
 </div></header>
}
function Reveal({children,className='',id}){
 const ref=useRef(null);
 useEffect(()=>{
  const el=ref.current;
  if(!el||!('IntersectionObserver' in window)||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  // Content stays visible even if the observer never fires (e.g. very tall project lists).
  // Observe only the heading and use an optional, non-hiding animation.
  const heading=el.querySelector('.pf-section-heading');
  if(!heading)return;
  const obs=new IntersectionObserver(([entry])=>{
   if(entry?.isIntersecting){el.classList.add('pf-section-enter');obs.disconnect()}
  },{threshold:0});
  obs.observe(heading);
  return()=>obs.disconnect();
 },[]);
 return <section ref={ref} id={id} className={className}>{children}</section>
}
function SectionHeading({title,text}){return <div className="pf-section-heading"><h2>{title}</h2>{text&&<p>{text}</p>}</div>}
function safeUrl(value){try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u.href:null}catch{return null}}
function ProjectImage({project,t}){const [broken,setBroken]=useState(false);const url=safeUrl(project.image?.url);return url&&!broken?<img loading="lazy" src={url} alt={project.title} onError={()=>setBroken(true)}/>:<div className="pf-image-placeholder" role="img" aria-label={t.noImage}><i className="fa-solid fa-code"/></div>}
function ProjectActions({project,t}){return <div className="pf-actions">{safeUrl(project.liveDemo)&&<a href={safeUrl(project.liveDemo)} target="_blank" rel="noopener noreferrer">{t.demo} <i className="fa-solid fa-arrow-up-right-from-square"/></a>}{safeUrl(project.githubLink)&&<a href={safeUrl(project.githubLink)} target="_blank" rel="noopener noreferrer">{t.source} <i className="fa-brands fa-github"/></a>}</div>}
const catId=p=>p.category?._id||p.category;
function Projects(){
 const {t}=usePortfolio(),dispatch=useDispatch(), projects=useSelector(s=>s.project.projects),categories=useSelector(s=>s.category.categories);
 const [active,setActive]=useState('*'),[status,setStatus]=useState('loading'),[attempt,setAttempt]=useState(0);
 useEffect(()=>{let mounted=true;setStatus('loading');Promise.all([dispatch(fetchAllProjects()),dispatch(fetchCategories())]).then(([ok])=>{if(mounted)setStatus(ok?'ready':'error')});return()=>{mounted=false}},[dispatch,attempt]);
 const list=(Array.isArray(projects)?projects:[]).filter(p=>active==='*'||String(catId(p))===active);
 return <Reveal id="projects" className="pf-section pf-wrap"><SectionHeading title={t.projects} text={t.projectIntro}/>
 <div className="pf-filters"><button aria-pressed={active==='*'} onClick={()=>setActive('*')}>{t.all}</button>{(categories||[]).map(c=><button key={c._id} aria-pressed={active===String(c._id)} onClick={()=>setActive(String(c._id))}>{c.title}</button>)}</div>
 {status==='loading'?<p className="pf-status" role="status">{t.loading}</p>:status==='error'?<div className="pf-status" role="alert">{t.error} <button onClick={()=>setAttempt(a=>a+1)}>{t.retry}</button></div>:list.length===0?<p className="pf-status">{t.empty}</p>:<div className="pf-project-grid">{list.map(p=><article key={p._id} className="pf-project-card"><div className="pf-project-image"><ProjectImage project={p} t={t}/></div><div className="pf-card-content"><h3>{p.title}</h3><p className="pf-project-desc">{p.description}</p><div className="pf-tags">{(p.techStack||[]).map((tech,i)=><span key={i}>{tech}</span>)}</div><ProjectActions project={p} t={t}/><Link className="pf-details" to={'/project-details/'+p._id}>{t.details} <i className="fa-solid fa-arrow-right"/></Link></div></article>)}</div>}
 </Reveal>
}
function Contact(){const {t}=usePortfolio(),dispatch=useDispatch();const [state,setState]=useState('idle');const [form,setForm]=useState({username:'',email:'',description:''});
 const update=e=>setForm({...form,[e.target.name]:e.target.value});
 async function submit(e){e.preventDefault();setState('sending');const ok=await dispatch(createMessage(form));setState(ok?'sent':'failed');if(ok)setForm({username:'',email:'',description:''})}
 return <Reveal id="contact" className="pf-section pf-wrap pf-contact"><div><SectionHeading title={t.contact} text={t.contactIntro}/><a className="pf-social" href="https://www.linkedin.com/in/shadi-alhamdo-89b6273b2" target="_blank" rel="noopener noreferrer"><i className="fa-brands fa-linkedin"/> LinkedIn <i className="fa-solid fa-arrow-up-right-from-square"/></a></div><form onSubmit={submit} className="pf-form"><label>{t.fullName}<input required name="username" value={form.username} onChange={update} maxLength={100} minLength={3} autoComplete="name"/></label><label>{t.email}<input required name="email" type="email" value={form.email} onChange={update} maxLength={100} autoComplete="email"/></label><label>{t.message}<textarea required minLength={5} name="description" rows={5} value={form.description} onChange={update} maxLength={2000}/></label><small>{t.privacy}</small><button className="pf-btn pf-primary" disabled={state==='sending'}>{state==='sending'?t.sending:t.send} <i className="fa-solid fa-paper-plane"/></button>{['sent','failed'].includes(state)&&<p role="status">{t[state]}</p>}</form></Reveal>
}
export default function Portfolio(){
 const {t}=usePortfolio();
 return <main className="pf-main">
 <section id="home" className="pf-hero pf-wrap"><div className="pf-hero-copy"><div className="pf-location"><i className="fa-solid fa-location-dot"/> {t.location}</div><h1>{t.name}<span>{t.role}</span></h1><h2>{t.lead}</h2><p>{t.intro}</p><div className="pf-hero-buttons"><Link to="/#projects" className="pf-btn pf-primary">{t.work} <i className="fa-solid fa-arrow-right"/></Link><a className="pf-btn pf-secondary" href={asset('/Shadi-Alhamdo-Kurzprofil.pdf')} download><i className="fa-solid fa-download"/> {t.cv}</a></div></div><div className="pf-portrait"><img src={asset('/images/portrait.png')} alt={t.name}/><div className="pf-portrait-caption"><span className="pf-dot"/>{t.now}</div></div></section>
 <div className="pf-wrap pf-facts">{[t.degree,t.now,t.language].map((v,i)=><div key={v}><i className={'fa-solid '+['fa-graduation-cap','fa-warehouse','fa-language'][i]}/><span>{v}</span></div>)}</div>
 <Reveal className="pf-wrap pf-section pf-about" id="about"><SectionHeading title={t.about}/><p>{t.aboutText}</p></Reveal>
 <Reveal className="pf-wrap pf-section" id="skills"><SectionHeading title={t.skillTitle} text={t.skillIntro}/><div className="pf-skills">{t.skills.map(([title,desc],i)=><article key={title}><span className="pf-skill-icon"><i className={'fa-solid '+iconNames[i]}/></span><h3>{title}</h3><p>{desc}</p></article>)}</div></Reveal>
 <Reveal className="pf-wrap pf-section" id="experience"><SectionHeading title={t.experience}/><div className="pf-timeline">{t.jobs.map(([date,company,role,desc])=><article key={date+company}><time dir="ltr">{date}</time><div><h3>{role}</h3><strong>{company}</strong><p>{desc}</p></div></article>)}</div></Reveal>
 <Reveal className="pf-wrap pf-section"><SectionHeading title={t.education}/><div className="pf-edu"><div><i className="fa-solid fa-graduation-cap"/><h3>{t.edu}</h3><p>{t.eduText}</p></div><div className="pf-certs">{t.certs.map(c=><span key={c}><i className="fa-solid fa-check"/> {c}</span>)}</div></div></Reveal>
 <Projects/><Contact/>
 </main>
}
export function PublicProjectDetails(){const {t}=usePortfolio();const {id}=useParams();const [project,setProject]=useState(null),[state,setState]=useState('loading');useEffect(()=>{let live=true;window.scrollTo(0,0);setState('loading');request.get('/api/projects/'+encodeURIComponent(id)).then(({data})=>{if(live){setProject(data);setState('ready')}}).catch(()=>{if(live)setState('error')});return()=>{live=false}},[id]);return <main className="pf-wrap pf-section pf-detail-page"><Link to="/#projects" className="pf-details"><i className="fa-solid fa-arrow-left"/> {t.back}</Link>{state==='loading'?<p>{t.loading}</p>:state==='error'||!project?<p>{t.notFound}</p>:<><h1>{project.title}</h1><div className="pf-project-image"><ProjectImage project={project} t={t}/></div><p className="pf-detail-description">{project.description}</p><div className="pf-tags">{(project.techStack||[]).map((s,i)=><span key={i}>{s}</span>)}</div><ProjectActions project={project} t={t}/></>}</main>}
export function PortfolioFooter(){const {t}=usePortfolio();return <footer className="pf-footer"><div className="pf-wrap"><span>© {new Date().getFullYear()} Shadi Alhamdo</span><span>{t.footer}</span><Link to="/#home" aria-label="Top"><i className="fa-solid fa-arrow-up"/></Link></div></footer>}
