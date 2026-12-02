
(() => {
'use strict';
const D=window.SITE;
const $=id=>document.getElementById(id);
const THEME_KEY='inam-homepage-theme';

function getSavedTheme(){try{return localStorage.getItem(THEME_KEY)}catch{return null}}

function applyTheme(theme,save=true){
  const selected=theme==='dark'?'dark':'light';
  document.documentElement.setAttribute('data-theme',selected);
  if(save){try{localStorage.setItem(THEME_KEY,selected)}catch{}}
  const button=$('theme-toggle');
  if(button){
    button.innerHTML='<span aria-hidden="true">💡</span>';
    button.setAttribute('aria-label',selected==='light'?'Switch to dark mode':'Switch to light mode');
    button.setAttribute('title',selected==='light'?'Switch to dark mode':'Switch to light mode');
    button.setAttribute('aria-pressed',String(selected==='dark'));
    button.classList.toggle('is-dark',selected==='dark');
  }
}

// A first-time visitor gets Light Mode. A previously selected theme is remembered.
applyTheme(getSavedTheme()==='dark'?'dark':'light',false);

if (!document.getElementById('project-card-link-style')) {
  const projectCardStyle = document.createElement('style');
  projectCardStyle.id = 'project-card-link-style';
  projectCardStyle.textContent = '.project-card-link{display:block;color:inherit;text-decoration:none;cursor:pointer;transition:transform .18s ease,border-color .18s ease}.project-card-link:hover{color:inherit;text-decoration:none;border-color:var(--gold);transform:translateY(-2px)}.project-repo-label{display:inline-block;margin-top:14px;color:var(--gold);font-size:12px;font-weight:600}';
  document.head.appendChild(projectCardStyle);
}

// Keep publication titles visually consistent while making them clickable.
if (!document.getElementById('publication-title-link-style')) {
  const publicationStyle = document.createElement('style');
  publicationStyle.id = 'publication-title-link-style';
  publicationStyle.textContent = '.publication-title-link{color:inherit;text-decoration:none;cursor:pointer}.publication-title-link:hover{color:var(--gold);text-decoration:underline;text-underline-offset:3px}';
  document.head.appendChild(publicationStyle);
}

const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const valid=url=>{try{const u=new URL(url,window.location.href);return ['http:','https:','mailto:','tel:'].includes(u.protocol)}catch{return false}};
const link=(url,text,cls='')=>url&&valid(url)?`<a class="${cls}" href="${safe(url)}" ${/^https?:/i.test(url)?'target="_blank" rel="noopener noreferrer"':''}>${safe(text)} ↗</a>`:'';

const icons={mail:'✉',phone:'♧',pin:'⌖',github:'⌘',linkedin:'in',scholar:'🎓',orcid:'◉',research:'◇',code:'⌘',brain:'✧',chart:'▥',users:'♧',eye:'◎',layers:'▣',book:'▤',briefcase:'▱',star:'✶'};
const icon=i=>`<span class="glyph" aria-hidden="true">${icons[i]||'✦'}</span>`;

function heading(t,sub=''){
  return `<header class="section-head"><h2>${safe(t)}</h2><span class="accent-line"></span>${sub?`<p class="section-subtitle">${safe(sub)}</p>`:''}</header>`;
}

function init(){
  document.title=`${D.name} | Personal Homepage`;
  $('profile-name').textContent=D.name;
  $('profile-title').textContent=D.title;
  $('portrait').src=D.photo;
  $('portrait').onerror=()=>{$('portrait').src='assets/profile-placeholder.svg'};
  $('footer-year').textContent=new Date().getFullYear();

  let contacts=[
    ['mail','EMAIL',D.email,D.email&&D.email.includes('@')?`mailto:${D.email}`:''],
    ['phone','PHONE',D.phone,D.phone?`tel:${D.phone.replace(/\s/g,'')}`:''],
    ['pin','LOCATION',D.location,'']
  ].filter(x=>x[2]);

  $('contact-list').innerHTML=contacts.map(([i,k,v,u])=>`<li><span class="contact-icon">${icon(i)}</span><div><small>${k}</small>${u?link(u,v,'contact-value'):`<span class="contact-value">${safe(v)}</span>`}</div></li>`).join('');

  let socials=[['GitHub',D.github],['LinkedIn',D.linkedin],['Scholar',D.googleScholar],['ORCID',D.orcid],['ResearchGate',D.researchGate]].filter(x=>x[1]);
  $('social-links').innerHTML=socials.map(([n,u])=>link(u,n,'social-button')).join('');

  // CV download
  let cv=$('cv-link');
  if(D.cvAvailable){
    cv.href=D.cv;
    cv.setAttribute('download','Inam_Ullah_CV.pdf');
  }else{
    cv.removeAttribute('href');
    cv.removeAttribute('download');
    cv.title='Add your CV PDF and set cvAvailable to true in assets/content.js';
    cv.classList.add('disabled');
  }

  $('toggle-contacts').onclick=()=>{
    let open=$('sidebar-details').classList.toggle('expanded');
    $('toggle-contacts').setAttribute('aria-expanded',String(open));
  };

  const sections=[
    ['About','about'],
    ['Resume','resume'],
    ['Projects','research'],
    ['Publications','publications'],
    ['Awards','awards'],
    ['Sports and Travel','projects'],
    ['Contact','contact']
  ];

  $('navigation').innerHTML=sections.map(([label,key])=>`<button type="button" data-tab="${key}" aria-label="Show ${label}">${label}</button>`).join('')+`<button type="button" class="theme-toggle" id="theme-toggle" aria-label="Switch to dark mode" title="Switch to dark mode"><span aria-hidden="true">💡</span></button>`;

  applyTheme(getSavedTheme()==='dark'?'dark':'light',false);

  $('theme-toggle').addEventListener('click',()=>applyTheme(document.documentElement.getAttribute('data-theme')==='light'?'dark':'light'));

  $('navigation').addEventListener('click',e=>{
    let b=e.target.closest('[data-tab]');
    if(b) location.hash=b.dataset.tab;
  });

  window.addEventListener('hashchange',render);
  render();
}

const card=(i,t,d)=>`<article class="feature-card">${icon(i)}<div><h4>${safe(t)}</h4><p>${safe(d)}</p></div></article>`;

function about(){
  return heading('About Me')+
  `<div class="bio">${D.about.map(p=>`<p>${safe(p)}</p>`).join('')}</div><h3>What I Do</h3><div class="feature-grid">${D.highlights.map(h=>card(h.icon,h.title,h.description)).join('')}</div><h3>Research Interests</h3><div class="tag-cloud">${D.interests.map(v=>`<span>${safe(v)}</span>`).join('')}</div><h3>Languages</h3><div class="language-list">${D.languages.map(l=>`<div><strong>${safe(l.name)}</strong><span>${safe(l.level)}</span></div>`).join('')}</div>`;
}

const timeline = (title, items) => `
<section class="timeline">
  <h3>${icon(title === 'Education' ? 'book' : 'briefcase')}${safe(title)}</h3>
  <ol>
    ${items.map(v => {
      const detailStyle = title === 'Education'
        ? ' class="education-detail" style="margin: 0 0 6px; line-height: 1.55;"'
        : '';

      const supervisor = v.supervisorName
        ? (v.supervisorUrl && valid(v.supervisorUrl)
            ? `<a href="${safe(v.supervisorUrl)}"
                 target="_blank"
                 rel="noopener noreferrer"
                 style="color: inherit; text-decoration: underline; text-decoration-color: #f5c451; text-underline-offset: 3px;">
                 ${safe(v.supervisorName)}
               </a>`
            : safe(v.supervisorName))
        : '';

      return `
        <li>
          <span class="period">${safe(v.period)}</span>
          <h4>${safe(v.title)}</h4>
          <p class="muted">${safe(v.place)}</p>

          ${v.gpa ? `<p${detailStyle}><strong>CGPA:</strong> ${safe(v.gpa)}</p>` : ''}

          ${v.thesis ? `<p${detailStyle}><strong>Thesis:</strong> ${safe(v.thesis)}</p>` : ''}

          ${supervisor ? `<p${detailStyle}><strong>Supervisor:</strong> ${supervisor}</p>` : ''}

          ${v.funding ? `<p${detailStyle}><strong>Funding:</strong> ${safe(v.funding)}</p>` : ''}

          ${v.honors ? `<p${detailStyle}><strong>Honors:</strong> ${safe(v.honors)}</p>` : ''}

          ${v.details ? `<p>${safe(v.details).replace(/\r?\n/g, '<br>')}</p>` : ''}
        </li>
      `;
    }).join('')}
  </ol>
</section>`;

function resume(){
  return heading('Resume','Education, professional experience, and technical capabilities.')+
  timeline('Education',D.education)+
  timeline('Experience',D.experience)+
  `<h3>Technical Expertise</h3><div class="feature-grid">${D.skillGroups.map(g=>card('code',g.title,g.items.join(' · '))).join('')}</div>`;
}

function research(){
  return heading('Projects','Research projects, experiments, and practical AI systems.')+
  `<div class="filters" id="project-filters">${['All',...new Set(D.projects.map(p=>p.category))].map((x,i)=>`<button data-filter="${safe(x)}" class="${i===0?'selected':''}">${safe(x)}</button>`).join('')}</div><div class="project-grid" id="project-list">${projectCards(D.projects)}</div>`;
}

function publications(){
  let data=D.publications;
  return heading('Publications','Journal articles, conference papers, and scholarly contributions.')+
  `<div class="filters" id="pub-filters"><button class="selected" data-filter="All">All</button><button data-filter="Journal">Journal</button><button data-filter="Conference">Conference</button></div><div id="pub-list">${pubCards(data)}</div>`;
}

// Publication title opens the PDF in a new tab. The separate PDF link is removed.
function pubCards(data){
  return data.length?data.map((p,i)=>`
    <article class="publication">
      <span class="pub-number">${String(i+1).padStart(2,'0')}</span>
      <div>
        <div class="publication-meta">
          <span class="category">${safe(p.type)}</span>
          <span>${safe(p.year)}</span>
          ${p.status?`<span class="category">${safe(p.status)}</span>`:''}
        </div>
        <h4>${p.pdf&&valid(p.pdf)
          ? `<a class="publication-title-link" href="${safe(p.pdf)}" target="_blank" rel="noopener noreferrer">${safe(p.title)}</a>`
          : safe(p.title)}
        </h4>
        <p>${safe(p.authors)}</p>
        <p class="muted"><em>${safe(p.venue)}</em></p>
        <div class="card-links">${link(p.doi,'DOI')}${link(p.bibtex,'BibTeX')}</div>
      </div>
    </article>`).join(''):'<p>No items to show.</p>';
}

function projectCards(data) {
  return data.map((p, i) => {
    const visual = p.image
      ? `<img src="${safe(p.image)}" alt="${safe(p.title)}" loading="lazy">`
      : `<div class="project-art art-${i % 4}">${icon(p.icon)}</div>`;

    const body = `
      <div class="project-body">
        <span class="category">${safe(p.category)}</span>
        <h4>${safe(p.title)}</h4>
        <p>${safe(p.description)}</p>
        <div class="project-tools">${p.tools.map(t => `<span>${safe(t)}</span>`).join('')}</div>
        ${p.repo && valid(p.repo)
          ? `<span class="project-repo-label">View GitHub repository ↗</span>`
          : `<div class="card-links">${link(p.url, 'Details')}${link(p.code, 'Source code')}</div>`}
      </div>`;

    if (p.repo && valid(p.repo)) {
      return `<a class="project-card project-card-link"
        href="${safe(p.repo)}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open ${safe(p.title)} GitHub repository">${visual}${body}</a>`;
    }

    return `<article class="project-card">${visual}${body}</article>`;
  }).join('');
}

function memoryCards(data,kind){
  return data.length?`<div class="project-grid">${data.map((p,i)=>`<article class="project-card">${p.image?`<img src="${safe(p.image)}" alt="${safe(p.title)}" loading="lazy">`:`<div class="project-art art-${i%4}">${icon(kind==='Sports'?'star':'pin')}</div>`}<div class="project-body"><span class="category">${safe(kind)}</span><h4>${safe(p.title)}</h4>${p.location?`<p class="muted">${safe(p.location)}</p>`:''}${p.date?`<p class="muted">${safe(p.date)}</p>`:''}<p>${safe(p.description)}</p></div></article>`).join('')}</div>`:'<p class="hint">Photos and stories coming soon. Add entries in assets/content.js to personalize this section.</p>';
}

function projects(){
  return heading('Sports and Travel','My life beyond research and work.')+
  `<h3>Sports</h3><p class="lead">${safe(D.sportsIntro)}</p>${memoryCards(D.sports,'Sports')}<h3>Travel</h3><p class="lead">${safe(D.travelIntro)}</p>${memoryCards(D.travel,'Travel')}`;
}

function awards(){
  return heading('Awards & Activities')+
  `<h3>Honors & Awards</h3><div class="awards-list">${D.awards.map(a=>`<article>${icon('star')}<div><small>${safe(a.year)}</small><h4>${safe(a.title)}</h4><p class="muted">${safe(a.source)}</p><p>${safe(a.description)}</p></div></article>`).join('')}</div><h3>Academic & Professional Activities</h3><div class="feature-grid">${D.additional.map(a=>card('users',a.title,a.description)).join('')}</div>`;
}

function contact(){
  return heading('Contact','For research collaborations, opportunities, and general inquiries.')+
  `<div class="contact-panel"><div class="contact-big-icon">${icon('mail')}</div><h3>Let’s Connect</h3><p>Feel free to reach out by email, or find me through my professional profiles.</p>${link(`mailto:${D.email}?subject=${encodeURIComponent('Hello from your personal homepage')}`,'Send me an email','primary-link')}<div class="contact-extras">${[['GitHub',D.github],['LinkedIn',D.linkedin],['Google Scholar',D.googleScholar],['ORCID',D.orcid]].filter(x=>x[1]).map(x=>link(x[1],x[0])).join('')}</div></div><p class="hint">This website uses a direct email link rather than a server-based contact form, so it works reliably on free GitHub Pages hosting.</p>`;
}

function render(){
  let tab=location.hash.replace('#','').toLowerCase();
  let funcs={about,resume,research,publications,projects,awards,contact};
  if(!funcs[tab])tab='about';

  document.querySelectorAll('[data-tab]').forEach(b=>{
    let active=b.dataset.tab===tab;
    b.classList.toggle('active',active);
    b.setAttribute('aria-current',active?'page':'false');
  });

  $('panel').innerHTML=funcs[tab]();

  if(tab==='publications')$('pub-filters').addEventListener('click',e=>{
    let b=e.target.closest('[data-filter]');
    if(!b)return;
    document.querySelectorAll('#pub-filters button').forEach(x=>x.classList.toggle('selected',x===b));
    $('pub-list').innerHTML=pubCards(b.dataset.filter==='All'?D.publications:D.publications.filter(p=>p.type===b.dataset.filter));
  });

  if(tab==='research')$('project-filters').addEventListener('click',e=>{
    let b=e.target.closest('[data-filter]');
    if(!b)return;
    document.querySelectorAll('#project-filters button').forEach(x=>x.classList.toggle('selected',x===b));
    $('project-list').innerHTML=projectCards(b.dataset.filter==='All'?D.projects:D.projects.filter(p=>p.category===b.dataset.filter));
  });

  window.scrollTo({top:0,behavior:'instant'});
}

document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
