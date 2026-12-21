'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const root = document.documentElement;
const nav = $('#nav');
const menu = $('.menu');
const theme = $('.theme');
const enquiry = $('#enquiry');
const form = $('#brief');
const interest = $('#interest');
const message = $('#message');
const result = $('.result');
const fallback = $('.fallback');
const to = $('#copy-email').dataset.copy;

function applyTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-label',dark ? 'Switch to light mode' : 'Switch to dark mode');
}
const deviceTheme=window.matchMedia('(prefers-color-scheme: dark)');
let manualTheme=false;
try { manualTheme=['light','dark'].includes(localStorage.getItem('rl-theme')); } catch {}
applyTheme(root.dataset.theme === 'dark');
deviceTheme.addEventListener?.('change',event=>{
  if(!manualTheme) applyTheme(event.matches);
});
theme.addEventListener('click', () => {
  manualTheme=true;
  applyTheme(root.dataset.theme !== 'dark');
  try { localStorage.setItem('rl-theme',root.dataset.theme); } catch {}
});
function showNav(open) {
  nav.classList.toggle('show',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open ? 'Close menu' : 'Open menu');
}
menu.addEventListener('click', () => showNav(!nav.classList.contains('show')));
document.addEventListener('click', ev => {
  if (!menu.contains(ev.target)) showNav(false);
});
document.addEventListener('keydown',ev => {
  if (ev.key === 'Escape' && nav.classList.contains('show')) {
    showNav(false); menu.focus();
  }
});
document.addEventListener('focusin',ev => {
  if (!$('#header').contains(ev.target)) showNav(false);
});
const sections = $$('#nav a').map(link => [link,document.getElementById(link.hash.slice(1))]);
let queued = false, currentSection;
function updateLocation() {
  queued = false;
  const cut = Math.max(128,window.innerHeight*.26);
  let active = sections[0][0];
  for (const [link,section] of sections) {
    if (section.getBoundingClientRect().top <= cut) active = link;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) active = sections.at(-1)[0];
  if(currentSection===active)return;
  (currentSection||sections[0][0]).removeAttribute('aria-current');
  active.setAttribute('aria-current','location');
  currentSection=active;
}
function queueLocation() {
  if(!queued) {queued = true;requestAnimationFrame(updateLocation);}
}
addEventListener('scroll',queueLocation,{passive:true});
addEventListener('resize',queueLocation);
addEventListener('load',queueLocation);
updateLocation();
function jumpToService(item) {
  if(!item || !item.classList.contains('service'))return;
  item.open=true;
  requestAnimationFrame(()=>{
    item.querySelector('summary').focus({preventScroll:true});
    item.scrollIntoView({block:'start'});
  });
}
function handleSection() {
  const hash=location.hash.slice(1);
  const aliases=new Map([['projects','campaigns'],['about','process'],['experience','process'],['skills','services'],['certifications','services'],['footer','contact']]);
  if(aliases.has(hash)) document.getElementById(aliases.get(hash)).scrollIntoView();
  else if(hash) jumpToService(document.getElementById(hash));
}
$$('[data-service]').forEach(link=>link.addEventListener('click',ev=>{
  if(link.hash===location.hash){ev.preventDefault();handleSection();}
  else document.getElementById(link.hash.slice(1)).open=true;
}));
handleSection();
addEventListener('hashchange',handleSection);
$$('[data-concept]').forEach(trigger=>trigger.addEventListener('click',()=>{
  const dialog=document.getElementById(trigger.dataset.concept);
  dialog.showModal();
  dialog.scrollTop=0;
}));
$$('.case-dialog').forEach(dialog=>{
  dialog.querySelector('.case-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',ev=>{if(ev.target===dialog)dialog.close();});
});
$$('.service').forEach(item => {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    for (const other of $$('.service[open]')) if(item!==other) other.open=false;
    if(item.querySelector('summary')===document.activeElement &&
       item.getBoundingClientRect().top < $('#header').offsetHeight) item.scrollIntoView({block:'start'});
    queueLocation();
  });
});
let toastTimer;
function notify(text) {
  clearTimeout(toastTimer);
  $('#toast').textContent = text;
  toastTimer=setTimeout(()=>$('#toast').textContent='',2800);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text);return true; }
  catch {
    const el=document.createElement('textarea');
    el.style.cssText='position:fixed;opacity:0;top:0;left:0';
    el.value=text;
    (enquiry.open ? enquiry : document.body).append(el);
    el.select();
    try { return document.execCommand('copy'); } catch {return false;}
    finally { el.remove(); }
  }
}
$$('.copy').forEach(btn => btn.addEventListener('click',async ()=>{
  if(await copyText(btn.dataset.copy)) {
    btn.classList.add('done');
    notify(btn.dataset.copy.includes('@') ? 'Email address copied' : 'Phone number copied');
    setTimeout(()=>btn.classList.remove('done'),2100);
  } else {
    const range=document.createRange();
    range.selectNodeContents(btn.previousElementSibling);
    getSelection().removeAllRanges();getSelection().addRange(range);
    notify('Contact selected. Use Copy to save it.');
  }
}));
function resetStatus() {
  result.textContent='';
  fallback.hidden=true;
  message.setCustomValidity('');
}
$$('[data-enquire]').forEach(btn=>btn.addEventListener('click',()=>{
  btn.closest('.case-dialog')?.close();
  resetStatus();
  if(btn.dataset.enquire) interest.value=btn.dataset.enquire;
  else interest.selectedIndex=0;
  enquiry.showModal();
  if(btn.dataset.enquire)message.focus();
  else interest.focus();
}));
$('.close').addEventListener('click',()=>enquiry.close());
enquiry.addEventListener('click',ev=>{if(ev.target===enquiry)enquiry.close();});
form.addEventListener('input',resetStatus);
const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const padded=value=>String(value).padStart(2,'0');
function localTime(now=new Date()){
  const day=weekdays[now.getDay()];
  const date=padded(now.getDate())+'/'+padded(now.getMonth()+1)+'/'+now.getFullYear();
  const hours=now.getHours();
  const time=padded(hours%12||12)+':'+padded(now.getMinutes())+':'+padded(now.getSeconds())+(hours<12?' am':' pm');
  const minutes=-now.getTimezoneOffset(), offset=Math.abs(minutes);
  const zone='UTC'+(minutes<0?'-':'+')+padded(Math.floor(offset/60))+':'+padded(offset%60);
  return {day,date,time,zone};
}
function stampedBody(text){
  const {day,date,time,zone}=localTime();
  return 'Hi Rajithlingam,\n\n'+text+'\n\nDrafted on '+day+', '+date+' at '+time+' ('+zone+')';
}
// Stamp at handoff to the mail app, even if the page has been open overnight.
for(const link of $$('a[href^="mailto:"]')){
  const prepare=()=>{link.href='mailto:'+to+'?body='+encodeURIComponent(stampedBody(''))};
  for(const event of ['click','auxclick','contextmenu','focus'])link.addEventListener(event,prepare);
}
function draft() {
  const text=message.value.trim();
  message.setCustomValidity(text ? '' : 'Please add a short message.');
  if(!form.reportValidity())return;
  return { subject:interest.value+' | Marketing enquiry',body:stampedBody(text) };
}
form.addEventListener('submit',ev=>{
  ev.preventDefault();
  const email=draft();
  if (!email)return;
  result.textContent='If your email app didn’t open, choose Copy draft and paste it into a new email.';
  window.location.href='mailto:'+to+'?subject='+encodeURIComponent(email.subject)+'&body='+encodeURIComponent(email.body);
});
$('.copy-brief').addEventListener('click',async()=>{
  const email=draft();
  if(!email)return;
  const text='To: '+to+'\nSubject: '+email.subject+'\n\n'+email.body;
  if(await copyText(text))result.textContent='Draft copied. Paste it into your email app to review and send.';
  else {
    fallback.hidden=false;fallback.value=text;fallback.focus();fallback.select();
    result.textContent='Select and copy the draft below.';
  }
});
