(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const title = document.title, form = document.querySelector('form');
  const filters = Array.from(document.querySelectorAll('[data-view]'));
  const server = ['localhost','127.0.0.1','[::1]'].includes(location.hostname) ? location.origin : 'https://zhmxnl.fvds.ru';
  const stamp = new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Ulyanovsk'});
  const percent = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});
  const date = value => value == null ? '—' : stamp.format(new Date(value));
  let request, profile, copyTimer;

  function line(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  }
  function badge(a) {
    const earned = a.at != null;
    const node = document.createElement('div'), content = document.createElement('div');
    node.className = 'award'+(earned?'':' locked');
    const medal = line('span',a.icon);
    medal.className = 'medal';
    medal.setAttribute('aria-hidden','true');
    const stats = document.createElement('footer');
    stats.append(line('span',earned?date(a.at):'Прогресс '+a.current+' / '+a.target),
      line('span','Есть у '+percent.format(a.percent)+' % игроков'));
    content.append(line('h4',a.name),line('p',a.description),stats);
    node.append(medal,content);
    return node;
  }
  function show(view) {
    if (!profile) return;
    for (const button of filters) button.setAttribute('aria-pressed',String(button.dataset.view===view));
    const list = profile.progress.achievements.filter(a=>view!=='earned'||a.at!=null);
    if (view==='rare') list.sort((a,b)=>a.percent-b.percent);
    else list.sort((a,b)=>Number(b.at!=null)-Number(a.at!=null));
    $('awards').replaceChildren(...list.map(badge));
    if (!list.length) $('awards').append(line('p','Пока нет открытых достижений.'));
  }
  function render(p) {
    const g = p.progress, mins = Math.floor(p.playMs/60000);
    const pins = p.pins.map(id=>g.achievements.find(a=>a.id===id&&a.at!=null)).filter(Boolean);
    $('face').replaceChildren(typeof window.clubAvatarSVG==='function'?window.clubAvatarSVG(p.avatar):line('b',p.name[0]));
    document.querySelector('.identity').dataset.background = p.background;
    $('face').dataset.frame = p.frame;
    $('nickname').textContent = p.name;
    $('title').textContent = p.title || 'Стэй Хоум';
    $('bio').textContent = p.bio || '';
    $('level').textContent = g.level;
    $('xp').max = g.need;
    $('xp').value = g.into;
    $('next').textContent = g.xp+' XP · Ещё '+(g.need-g.into)+' до уровня '+(g.level+1);
    $('played').textContent = (mins>=60?Math.floor(mins/60)+' ч ':'')+(mins%60)+' мин';
    $('since').textContent = date(p.createdAt);
    $('placeRow').hidden = !p.favoriteBar;
    $('place').textContent = p.favoriteBar;
    $('pins').replaceChildren(...pins.map(badge));
    $('showcase').hidden = !pins.length;
    $('score').textContent = g.earned+' / '+g.total;
    $('copy').querySelector('span').textContent = 'Скопировать ссылку';
    $('url').hidden = true;
    profile = p;
    show('all');
    document.title = p.name+' · Свои · Стэй Хоум';
    $('status').textContent = '';
    $('player').hidden = false;
    document.body.classList.add('loaded');
  }
  async function load() {
    request?.abort();
    const active = request = new AbortController();
    const name = new URL(location.href).searchParams.get('name')?.trim() || '';
    $('name').value = name;
    $('status').textContent = '';
    $('player').hidden = true;
    document.body.classList.remove('loaded');
    document.title = title;
    profile = null;
    if (!name) return;
    if (name.length<2 || name.length>18 || !/^[\p{L}\p{N} _.'’\-]+$/u.test(name)) {
      $('status').textContent = 'Введи ник из 2–18 символов. Проверь буквы, цифры и знаки.';
      return;
    }
    const url = new URL('/player',server);
    url.searchParams.set('name',name);
    $('status').textContent = 'Ищем профиль…';
    const timer = setTimeout(()=>active.abort(),9000);
    try {
      const result = await fetch(url,{signal:active.signal,credentials:'omit',cache:'no-store'});
      if (request!==active) return;
      if (result.status===404) {
        $('status').textContent = 'Проверь ник. Если он верный, игрок мог скрыть профиль.';
        return;
      }
      if (result.status===429) {
        $('status').textContent = 'Слишком много запросов. Подожди немного и попробуй снова.';
        return;
      }
      if (!result.ok) throw Error();
      const p = await result.json();
      if (request===active) render(p);
    } catch {
      if (request===active) $('status').textContent = 'Не удалось открыть профиль. Нажми «Найти» ещё раз.';
    } finally { clearTimeout(timer) }
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const page = new URL(location.pathname,location.origin);
    page.searchParams.set('name',$('name').value.trim().normalize('NFKC').replace(/ +/g,' '));
    if (page.href!==location.href) history.pushState(null,'',page);
    load();
  });
  window.addEventListener('popstate',load);
  window.addEventListener('pageshow',e=>{ if(e.persisted) load() });
  for (const button of filters) button.addEventListener('click',()=>show(button.dataset.view));
  $('copy').addEventListener('click',async ()=>{
    if (!profile) return;
    const card = profile;
    const page = new URL(location.pathname,location.origin);
    page.searchParams.set('name',profile.name);
    const label = $('copy').querySelector('span');
    clearTimeout(copyTimer);
    try {
      await navigator.clipboard.writeText(page.href);
      if (card!==profile) return;
      label.textContent = 'Ссылка скопирована';
      copyTimer = setTimeout(()=>{label.textContent='Скопировать ссылку'},2200);
    } catch {
      if (card!==profile) return;
      $('url').value = page.href;
      $('url').hidden = false;
      $('url').select();
      label.textContent = 'Скопируй выделенную ссылку';
    }
  });
  load();
})();
