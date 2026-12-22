'use strict';
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem('sm_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem('sm_'+k,JSON.stringify(v))}};
const taka=n=>'৳'+Number(n).toLocaleString('en-IN');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t)}t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3800)}
async function hashPw(pw,salt){const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+pw));return[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}
const randSalt=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
const users=()=>store.get('users',[]),sessionEmail=()=>store.get('session',null);
const me=()=>users().find(u=>u.email===sessionEmail())||null;
const favs=()=>store.get('favs',[]),history=()=>store.get('history',[]);
const iso=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const fmtDate=d=>new Date(d).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
const qs=new URLSearchParams(location.search);

/* ---------------- Catalogue ---------------- */
const TEACHERS=[
{id:'farah',name:'Farah Naznin',role:'Founder · Mindfulness & Sleep',years:13,cert:'MBSR Certified, Bangor University',img:'images/seated.jpg',focus:['Mindfulness','Sleep','Stress'],rating:4.9,students:18400,bio:'Farah founded StillMind after a decade teaching mindfulness in Dhaka hospitals and universities. Her voice is the one most members fall asleep to — slow, warm, and recorded in Bangla and English editions of every core series.',quote:'You do not need a quieter life. You need a quieter relationship with the noise.'},
{id:'arif',name:'Arif Chowdhury',role:'Breathwork & Focus',years:10,cert:'Certified Breathwork Facilitator, Oxygen Advantage',img:'images/park.jpg',focus:['Breathwork','Focus','Anxiety'],rating:4.8,students:12100,bio:'A former competitive swimmer, Arif teaches the physiology of calm: extended exhales, CO₂ tolerance and box breathing protocols used by athletes, surgeons and exam candidates across Bangladesh.',quote:'The breath is the remote control of the nervous system. Learn the buttons.'},
{id:'mou',name:'Mou Sultana',role:'Yoga Nidra & Body Scan',years:9,cert:'iRest Level 2, Yoga Nidra Network',img:'images/candle.jpg',focus:['Body Scan','Sleep','Stress'],rating:5.0,students:9800,bio:'Mou records by candlelight in our Dhanmondi studio, and it shows. Her yoga nidra and body-scan sessions are StillMind\'s most replayed — regulars describe them as better than a nap.',quote:'Rest is not a reward for finishing. Rest is how you continue.'},
{id:'tanvir',name:'Tanvir Hasan',role:'Morning & Habit Building',years:8,cert:'Mindfulness-Based Habit Change, Brown University',img:'images/sunfield.jpg',focus:['Morning','Focus','Mindfulness'],rating:4.8,students:7600,bio:'Tanvir specialises in the first ten minutes of the day. His morning series pair light movement cues with intention-setting, built for people who swear they are "not morning people".',quote:'Win the first ten minutes and the day argues less.'},
{id:'rina',name:'Rina Akter',role:'Anxiety & Self-Compassion',years:11,cert:'Clinical Psychologist, Dhaka University',img:'images/home.jpg',focus:['Anxiety','Stress','Mindfulness'],rating:4.9,students:14200,bio:'Rina brings clinical training to every script: cognitive defusion, self-compassion breaks and grounding practices for panic moments, reviewed with her therapy practice in Banani.',quote:'An anxious mind is not a broken mind. It is a protective one, working overtime.'},
{id:'dev',name:'Dev Nath',role:'Sleep Stories & Soundscapes',years:7,cert:'Voice Artist · Sleep Science Certificate, Oxford',img:'images/night.jpg',focus:['Sleep','Body Scan'],rating:4.9,students:21300,bio:'Dev narrates StillMind\'s sleep stories — train journeys through the haor, monsoon evenings in old Dhaka, lighthouse keepers — in a voice members describe as "a blanket with words".',quote:'A good sleep story is boring in exactly the right places.'}
];
const teacher=id=>TEACHERS.find(t=>t.id===id);

const SESSIONS=[
{id:'unwind-traffic',title:'Unwind After Dhaka Traffic',cat:'Stress',mins:12,level:'Beginner',teacher:'farah',plays:48200,rating:4.9,img:'images/candle.jpg',desc:'Shake off the rickshaw bells, the CNG fumes and the two-hour crawl home. A seated practice of long exhales and shoulder releases that tells your nervous system the day is actually over.'},
{id:'box-breath',title:'Box Breathing Reset',cat:'Stress',mins:8,level:'All levels',teacher:'arif',plays:39100,rating:4.8,img:'images/mist.jpg',desc:'The 4-4-4-4 pattern used by divers and surgeons, guided with soft tones. Eight minutes to a measurably slower heart rate before a hard meeting or conversation.'},
{id:'deep-sleep-descent',title:'Deep Sleep Descent',cat:'Sleep',mins:25,level:'All levels',teacher:'mou',plays:96400,rating:5.0,img:'images/night.jpg',desc:'A slow staircase down: breath, body, then a moonlit river visualisation. Most members never hear the ending — that is the point.'},
{id:'sleep-body-scan',title:'Sleep Body Scan',cat:'Sleep',mins:20,level:'Beginner',teacher:'mou',plays:71800,rating:4.9,img:'images/rest.jpg',desc:'Toe to crown, releasing each region on the exhale. Designed for the nights when your body is tired but your mind is still running the day.'},
{id:'focus-sprint',title:'Focus Sprint: Before Deep Work',cat:'Focus',mins:10,level:'Intermediate',teacher:'arif',plays:33500,rating:4.7,img:'images/lake.jpg',desc:'A priming practice for study and deep work: breath pacing, single-point attention and an intention you carry into the next 90 minutes.'},
{id:'exam-calm',title:'Exam Morning Calm',cat:'Focus',mins:9,level:'Beginner',teacher:'rina',plays:28900,rating:4.9,img:'images/sunfield.jpg',desc:'Built with HSC and admission-test students: settle the stomach butterflies, park the "what ifs", and walk in remembering what you actually studied.'},
{id:'anxiety-wave',title:'Riding the Anxiety Wave',cat:'Anxiety',mins:14,level:'All levels',teacher:'rina',plays:52700,rating:4.9,img:'images/lake.jpg',desc:'Anxiety peaks and passes like a wave — usually within twenty minutes. This practice teaches you to surf the peak instead of fighting the water.'},
{id:'grounding-54321',title:'5-4-3-2-1 Grounding',cat:'Anxiety',mins:7,level:'Beginner',teacher:'rina',plays:44600,rating:4.8,img:'images/forest.jpg',desc:'The classic senses-based grounding exercise, paced slowly enough to actually work in a panic moment, on a bus, or at 3am.'},
{id:'morning-light',title:'Morning Light Intention',cat:'Morning',mins:11,level:'All levels',teacher:'tanvir',plays:31200,rating:4.8,img:'images/dawn.jpg',desc:'Sit up, breathe with the first light, and choose one intention before the phone chooses your mood for you. Includes gentle neck and shoulder movement cues.'},
{id:'chai-moment',title:'The First Cup of Chai',cat:'Morning',mins:6,level:'Beginner',teacher:'tanvir',plays:19800,rating:4.7,img:'images/journal.jpg',desc:'A mindful-drinking practice for your morning tea or coffee. Six unhurried minutes that turn a habit you already have into a meditation.'},
{id:'full-body-scan',title:'Full Body Scan Journey',cat:'Body Scan',mins:30,level:'Intermediate',teacher:'mou',plays:26400,rating:4.9,img:'images/stream.jpg',desc:'Our longest body scan: a slow river journey from feet to crown with pauses for sensation, temperature and weight. Best lying down, blanket optional but recommended.'},
{id:'desk-release',title:'Desk Worker Shoulder Release',cat:'Body Scan',mins:10,level:'All levels',teacher:'farah',plays:37700,rating:4.8,img:'images/home.jpg',desc:'For the neck, jaw and shoulders that carry your laptop day. Seated, eyes can stay open, safe to do between meetings without anyone noticing.'},
{id:'self-compassion',title:'Self-Compassion Break',cat:'Stress',mins:13,level:'All levels',teacher:'rina',plays:30100,rating:5.0,img:'images/hands.jpg',desc:'Kristin Neff\'s three-part practice, adapted for the voice in your head that only speaks in criticism. Hands on heart, words you would say to a friend.'},
{id:'letting-go',title:'Letting Go of the Day',cat:'Sleep',mins:16,level:'All levels',teacher:'farah',plays:58900,rating:4.9,img:'images/moonpeak.jpg',desc:'A evening review without judgement: name three things, thank one person, put the rest down. The bridge between a busy day and a quiet night.'},
{id:'breath-counting',title:'Counting the Breath to Ten',cat:'Focus',mins:15,level:'Beginner',teacher:'farah',plays:22400,rating:4.7,img:'images/seated.jpg',desc:'The oldest focus training there is. Count exhales to ten, lose count, smile, begin again. Fifteen minutes of honest attention practice.'},
{id:'walking-meditation',title:'Walking Meditation: Slow Steps',cat:'Mindfulness',mins:18,level:'All levels',teacher:'tanvir',plays:17600,rating:4.8,img:'images/forest.jpg',desc:'Take StillMind outside. A paced walking practice for a park, rooftop or quiet lane — heel, sole, toes, and the world coming back into focus.'},
{id:'gratitude-evening',title:'Evening Gratitude Practice',cat:'Mindfulness',mins:10,level:'Beginner',teacher:'farah',plays:25800,rating:4.9,img:'images/dawn.jpg',desc:'Three good things, examined slowly. Members who do this for two weeks report the practice starts happening by itself during the day.'},
{id:'panic-first-aid',title:'Panic First Aid',cat:'Anxiety',mins:6,level:'All levels',teacher:'rina',plays:61200,rating:4.9,img:'images/mist.jpg',desc:'Short, direct and safe to use mid-episode: physiological sighs, cold-water cue, and a voice that stays calm so yours can borrow it.'},
{id:'478-sleep',title:'4-7-8 Breathing for Sleep',cat:'Sleep',mins:9,level:'Intermediate',teacher:'arif',plays:47300,rating:4.8,img:'images/stars.jpg',desc:'Dr Andrew Weil\'s pattern, guided with counts and tones: in for four, hold for seven, out for eight. A natural tranquilliser for the nervous system.'},
{id:'creative-flow',title:'Opening Creative Flow',cat:'Focus',mins:12,level:'Intermediate',teacher:'tanvir',plays:14900,rating:4.7,img:'images/aurora.jpg',desc:'For writers, designers and anyone staring at a blank page: loosen the inner critic, widen attention, and let the first imperfect draft exist.'},
{id:'monsoon-mind',title:'Monsoon Mind: Rain Visualisation',cat:'Mindfulness',mins:17,level:'All levels',teacher:'dev',plays:20700,rating:4.9,img:'images/stream.jpg',desc:'Tin-roof rain, wet earth, a window in Barisal. A visualisation practice for the season Bangladesh does better than anywhere on earth.'},
{id:'confidence-talk',title:'Before the Big Presentation',cat:'Stress',mins:8,level:'All levels',teacher:'arif',plays:18300,rating:4.7,img:'images/park.jpg',desc:'Eight minutes backstage: power breathing, posture reset and a rehearsal visualisation that makes the room feel familiar before you enter it.'},
{id:'yoga-nidra-rest',title:'Yoga Nidra: Deep Rest',cat:'Body Scan',mins:35,level:'Intermediate',teacher:'mou',plays:29800,rating:5.0,img:'images/rest.jpg',desc:'The full iRest protocol — intention, rotation of consciousness, opposite sensations, visualisation. Thirty-five minutes that regulars call "sleep without sleeping".'},
{id:'new-beginner',title:'Your Very First Meditation',cat:'Mindfulness',mins:5,level:'Beginner',teacher:'farah',plays:88400,rating:4.9,img:'images/hero.jpg',desc:'Five minutes, zero experience needed, wandering mind guaranteed and welcome. Start here; everything else in the library builds on this.'}
];
const sess=id=>SESSIONS.find(s=>s.id===id);
const CATS=['Stress','Sleep','Focus','Anxiety','Morning','Body Scan','Mindfulness'];

const COURSES=[
{id:'seven-day-calm',title:'7 Days to a Calmer Mind',days:7,level:'Beginner',teacher:'farah',img:'images/hero.jpg',learners:32400,rating:4.9,desc:'The StillMind starter path: one short practice a day, each building on the last — breath, body, sound, thought, gratitude, sleep, and a plan to keep going.',lessons:['Arriving: your first five minutes','Following the breath','Scanning the body','Sounds without stories','Thoughts are weather','The gratitude turn','Your calm plan for week two']},
{id:'sleep-reset',title:'Sleep Reset: 14 Nights',days:14,level:'All levels',teacher:'mou',img:'images/night.jpg',learners:21800,rating:4.9,desc:'Two weeks of wind-down rituals, body scans and sleep stories that retrain the association between your bed and actual sleep. Includes a nightly sleep-diary prompt.',lessons:['The wind-down hour','Screens down, lights low','Body scan basics','The worry notebook','4-7-8 breathing','Yoga nidra for sleep','Cool, dark, quiet','The 3am protocol','Naps without regret','Caffeine timing','Weekend sleep debt','Dream journaling','Partner-proofing your sleep','Your lasting sleep ritual']},
{id:'anxiety-toolkit',title:'The Anxiety Toolkit',days:10,level:'All levels',teacher:'rina',img:'images/mist.jpg',learners:18900,rating:4.9,desc:'A psychologist-designed sequence: understand the alarm system, then practise grounding, defusion and exposure-friendly calm, one tool per day.',lessons:['Your alarm system, explained','Grounding with the senses','The physiological sigh','Naming the story','Self-compassion break','Worry time, scheduled','Body first, mind second','Approaching, gently','Sleep and anxiety','Your personal toolkit']},
{id:'focus-deep-work',title:'Focus for Deep Work',days:10,level:'Intermediate',teacher:'arif',img:'images/lake.jpg',learners:12700,rating:4.8,desc:'Attention is trainable. Ten days of breath pacing, single-point practice and work-session rituals for students, coders and anyone whose phone wins too often.',lessons:['Attention is a muscle','Breath pacing for focus','The 90-minute ritual','Distraction surfing','Counting to ten','Phone fasting, kindly','Energy, not just time','The shutdown ritual','Focus under pressure','Your deep-work system']},
{id:'morning-person',title:'Become a Morning Person',days:7,level:'Beginner',teacher:'tanvir',img:'images/sunfield.jpg',learners:15400,rating:4.8,desc:'Seven mornings that start before your excuses wake up: light, movement, intention and the first-cup-of-chai practice. Alarm-clock negotiations included.',lessons:['Light before phone','Sit up and breathe','The chai practice','Move for three minutes','One intention','Gratitude at dawn','Design your morning']},
{id:'breathwork-foundations',title:'Breathwork Foundations',days:12,level:'Intermediate',teacher:'arif',img:'images/aurora.jpg',learners:9800,rating:4.8,desc:'From box breathing to CO₂ tolerance: the complete physiology-first breathwork curriculum, with a short daily drill and a weekly longer session.',lessons:['How breathing works','Nasal breathing, always','Box breathing','Extended exhales','Physiological sighs','CO₂ tolerance test','Breath holds, safely','Breathing for exercise','Breathing for sleep','Cold exposure intro','Nadi shodhana','Your daily protocol']}
];
const course=id=>COURSES.find(c=>c.id===id);

const SLEEP=[
{id:'haor-train',title:'The Night Train Through the Haor',kind:'Sleep story',mins:38,teacher:'dev',plays:41200,rating:4.9,img:'images/stars.jpg',desc:'A slow train crossing the flooded haor under a full moon, carriage lights reflecting on black water. Stops nobody remembers, tea nobody finishes.'},
{id:'old-dhaka-rain',title:'Monsoon Evening in Old Dhaka',kind:'Sleep story',mins:34,teacher:'dev',plays:38600,rating:4.9,img:'images/stream.jpg',desc:'Rain on tin roofs in Shakhari Bazar, rickshaw bells fading, the smell of wet earth and frying onions. A city settling down to sleep.'},
{id:'lighthouse',title:'The Lighthouse Keeper of Saint Martin',kind:'Sleep story',mins:42,teacher:'dev',plays:29800,rating:4.8,img:'images/night.jpg',desc:'One keeper, one lamp, the Bay of Bengal breathing in and out below. The slowest story in our library, on purpose.'},
{id:'tea-garden',title:'Dawn in the Sreemangal Tea Gardens',kind:'Sleep story',mins:31,teacher:'farah',plays:24100,rating:4.8,img:'images/mist.jpg',desc:'Mist over green hills, a kettle coming to the boil, birds deciding whether to start. Drift off before the sun quite arrives.'},
{id:'rain-roof',title:'Rain on a Tin Roof',kind:'Soundscape',mins:60,teacher:'dev',plays:72400,rating:5.0,img:'images/forest.jpg',desc:'Recorded in Barisal during a July downpour: steady rain, distant thunder, one frog with strong opinions. Loop-friendly for the whole night.'},
{id:'padma-river',title:'Padma River at Night',kind:'Soundscape',mins:55,teacher:'dev',plays:31900,rating:4.9,img:'images/moonpeak.jpg',desc:'Water against a wooden boat hull, a far-off ferry horn, night insects on the bank. Bangladesh\'s great river, keeping watch.'},
{id:'forest-dawn',title:'Lawachara Forest, First Light',kind:'Soundscape',mins:45,teacher:'farah',plays:18700,rating:4.8,img:'images/stream.jpg',desc:'Gibbons calling across the canopy, leaves dripping after night rain. For light sleepers who wake too early and want a gentle way back.'},
{id:'winter-quilt',title:'Winter Quilt & Distant Azan',kind:'Sleep story',mins:36,teacher:'mou',plays:27500,rating:4.9,img:'images/rest.jpg',desc:'A village winter night: thick quilt, cold air at the window crack, the first faraway call before dawn. Pure, safe, small-hours comfort.'}
];
const sleepItem=id=>SLEEP.find(s=>s.id===id);

const PLANS=[
{id:'free',name:'StillMind Free',monthly:0,yearly:0,tag:'Start here',features:['30 guided sessions','Daily breathing widget','Mood check-in & journal','Streaks and history','New free session every Friday']},
{id:'premium',name:'Premium',monthly:349,yearly:2990,tag:'Most popular',features:['Full library: 24 sessions + weekly additions','All 6 multi-day courses','8 sleep stories & soundscapes','Offline downloads in the app','Bangla & English editions','Cancel anytime']},
{id:'family',name:'Family',monthly:549,yearly:4690,tag:'Best value',features:['Everything in Premium','Up to 5 family accounts','Kids bedtime stories','Shared family streak board','Priority support on WhatsApp']},
{id:'lifetime',name:'Lifetime',monthly:14990,yearly:14990,tag:'One payment',features:['Everything in Premium, forever','Every future course included','Founding-member badge','Annual retreat discount 25%','Gift one Premium year to a friend']}
];
const plan=id=>PLANS.find(p=>p.id===id);
const PROMOS={STILL20:20,STUDENT15:15,MONSOON10:10};
const REVIEWS=[
{name:'Farhana K.',area:'Gulshan, Dhaka',stars:5,text:'The traffic-unwind session is now part of my commute home. Twelve minutes and I walk in as a person, not as the day I had. My husband noticed before I did.',what:'Unwind After Dhaka Traffic'},
{name:'Imran S.',area:'Chattogram',stars:5,text:'Fourteen nights of Sleep Reset did what two years of scrolling at 2am could not. I fall asleep during the body scan almost every night now.',what:'Sleep Reset: 14 Nights'},
{name:'Nusrat J.',area:'Uttara, Dhaka',stars:5,text:'Rina apa\'s anxiety toolkit is the first thing that explained my panic without making me feel broken. Panic First Aid lives on my home screen.',what:'The Anxiety Toolkit'},
{name:'Arif M.',area:'Sylhet',stars:4,text:'Box breathing before my admission test genuinely slowed my heart. Wish there were more Bangla editions, but the ones that exist are beautifully done.',what:'Exam Morning Calm'},
{name:'Sharmin A.',area:'Khulna',stars:5,text:'Dev\'s night-train story through the haor — I have never heard the ending. Neither has my daughter. We are both asleep by the second station.',what:'The Night Train Through the Haor'},
{name:'Tanvir R.',area:'Rajshahi',stars:5,text:'Paid by bKash in a minute, streak is at 47 days. The morning course turned a lifelong night owl into someone who sees sunrise voluntarily.',what:'Become a Morning Person'}
];
const FAQS=[
['Is StillMind suitable if I have never meditated?','Completely. Start with "Your Very First Meditation" (5 minutes) or the 7 Days to a Calmer Mind course. Every session is guided, and a wandering mind is treated as normal — noticing it wander is the practice.'],
['Are sessions available in Bangla?','Yes. All core series — sleep, stress and the starter course — are recorded in both Bangla and English by the same teachers. You can switch language per session in the player.'],
['How do I pay from Bangladesh?','bKash, Nagad, Rocket and any Bangladeshi bank card (Visa/Mastercard) are accepted at checkout. Prices are in taka, with no hidden conversion fees.'],
['Can I cancel Premium anytime?','Yes, in two taps from your dashboard, and you keep access until the end of the period you paid for. No retention calls, no guilt trips — that would be off-brand for a meditation company.'],
['Does meditation replace therapy or medication?','No. StillMind supports everyday stress, sleep and focus, and many members use it alongside professional care. If you are struggling with anxiety or depression, please also talk to a qualified professional — Rina Akter\'s courses explain when to seek more support.'],
['What if I fall asleep during a session?','Then it worked. Sleep sessions fade out gently, and your minutes still count toward your streak. The sleep timer can stop playback after 15, 30 or 45 minutes.'],
['Can my family share one account?','The Family plan covers up to five accounts, each with its own streaks, journal and recommendations, plus kids\' bedtime stories.'],
['Do sessions work offline?','Premium and Family members can download sessions in the StillMind app for bus rides, load-shedding evenings and village trips with no signal.']
];

/* ---------------- Chrome ---------------- */
function applyTheme(){document.documentElement.dataset.theme=store.get('theme','dark')}
applyTheme();
const isFav=id=>favs().includes(id);
function toggleFav(id,btn){let f=favs();if(f.includes(id)){f=f.filter(x=>x!==id);toast('Removed from favourites')}else{f.push(id);toast('Saved to favourites ♥')}store.set('favs',f);if(btn){btn.classList.toggle('on',f.includes(id));btn.textContent=f.includes(id)?'♥':'♡'}}
function renderChrome(){
  const page=document.body.dataset.page||'index';const u=me();
  const links=[['index','Home'],['library','Library'],['courses','Courses'],['sleep','Sleep'],['teachers','Teachers'],['pricing','Pricing'],['about','About'],['contact','Contact']];
  const h=$('#siteHeader');if(h)h.innerHTML=`
  <div class="topbar"><div class="wrap"><span>Premium ৳349/month · pay by bKash, Nagad or card · <a href="pricing.html">See plans</a></span><span>Code <b>STILL20</b> for 20% off your first plan</span></div></div>
  <header class="site"><div class="wrap nav">
    <a class="logo" href="index.html"><span class="logo-mark">☾</span>Still<em>Mind</em></a>
    <button class="icon-btn burger" id="burger" aria-label="Menu">☰ Menu</button>
    <nav id="mainNav">${links.map(([p,l])=>`<a href="${p}.html" class="${page===p?'active':''}">${l}</a>`).join('')}</nav>
    <button class="icon-btn" id="themeBtn" aria-label="Toggle theme">${store.get('theme','dark')==='dark'?'☀ Light':'☾ Dark'}</button>
    ${u?`<a class="btn small" href="dashboard.html">My StillMind</a>`:`<a class="btn small ghost" href="login.html">Log in</a><a class="btn small" href="signup.html">Start free</a>`}
  </div></header>`;
  const f=$('#siteFooter');if(f)f.innerHTML=`
  <footer class="site"><div class="wrap"><div class="cols">
    <div><h4>☾ StillMind</h4><p>Guided meditation, sleep stories and breathwork made in Bangladesh, in Bangla and English. Level 7, House 21, Road 9/A, Dhanmondi, Dhaka 1209.</p>
    <p><a href="tel:+8801700000000">01700-000000</a> · <a href="mailto:hello@stillmind.com.bd">hello@stillmind.com.bd</a></p></div>
    <div><h4>Practice</h4><p><a href="library.html">Session library</a><br><a href="courses.html">Courses</a><br><a href="sleep.html">Sleep stories</a><br><a href="teachers.html">Teachers</a></p></div>
    <div><h4>Company</h4><p><a href="about.html">About us</a><br><a href="pricing.html">Pricing</a><br><a href="faq.html">FAQ</a><br><a href="contact.html">Contact</a></p></div>
    <div><h4>Your account</h4><p><a href="dashboard.html">Dashboard</a><br><a href="login.html">Log in</a><br><a href="signup.html">Create account</a><br><a href="forgot.html">Reset password</a></p></div>
  </div><div class="foot-note">© ${new Date().getFullYear()} StillMind Ltd, Dhaka. StillMind supports everyday wellbeing and does not replace professional medical or mental-health care.</div></div></footer>
  <div class="modal-bg" id="modalBg"><div class="modal" id="modalBox" role="dialog" aria-modal="true"></div></div>`;
  const burger=$('#burger');if(burger)burger.onclick=()=>$('#mainNav').classList.toggle('open');
  const tb=$('#themeBtn');if(tb)tb.onclick=()=>{const next=store.get('theme','dark')==='dark'?'light':'dark';store.set('theme',next);applyTheme();tb.textContent=next==='dark'?'☀ Light':'☾ Dark';toast(next==='dark'?'Night theme on ☾':'Day theme on ☀')};
  const bg=$('#modalBg');if(bg)bg.addEventListener('click',e=>{if(e.target===bg)bg.classList.remove('open')});
}
function openModal(html){$('#modalBox').innerHTML=html+'<div class="flex mt"><button class="btn ghost" onclick="document.querySelector(\'#modalBg\').classList.remove(\'open\')">Close</button></div>';$('#modalBg').classList.add('open')}
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
function sessionCard(s){return `<article class="card"><img class="thumb" src="${s.img}" alt="${esc(s.title)}">
  <div class="flex between"><span class="tag">${s.cat}</span><button class="heart ${isFav(s.id)?'on':''}" data-fav="${s.id}" aria-label="Favourite">${isFav(s.id)?'♥':'♡'}</button></div>
  <h3>${esc(s.title)}</h3><p class="muted">${esc(s.desc.slice(0,110))}…</p>
  <div class="meta"><span>⏱ <b>${s.mins} min</b></span><span>${s.level}</span><span>★ ${s.rating}</span><span>${s.plays.toLocaleString()} plays</span></div>
  <div class="meta"><span>with <b>${teacher(s.teacher).name}</b></span></div>
  <div class="flex"><a class="btn small" href="session.html?id=${s.id}">▶ Play session</a><button class="btn small ghost" data-detail="${s.id}">Details</button></div></article>`}
function sleepCard(s){return `<article class="card"><img class="thumb" src="${s.img}" alt="${esc(s.title)}">
  <div class="flex between"><span class="tag moon">${s.kind}</span><button class="heart ${isFav(s.id)?'on':''}" data-fav="${s.id}" aria-label="Favourite">${isFav(s.id)?'♥':'♡'}</button></div>
  <h3>${esc(s.title)}</h3><p class="muted">${esc(s.desc)}</p>
  <div class="meta"><span>⏱ <b>${s.mins} min</b></span><span>★ ${s.rating}</span><span>${s.plays.toLocaleString()} plays</span></div>
  <div class="meta"><span>with <b>${teacher(s.teacher).name}</b></span></div>
  <a class="btn small moon" href="session.html?sleep=${s.id}">☾ Play for sleep</a></article>`}
function courseCard(c){const prog=store.get('course_'+c.id,[]);const pct=Math.round(prog.length/c.days*100);
  return `<article class="card"><img class="thumb" src="${c.img}" alt="${esc(c.title)}">
  <span class="tag">${c.days}-day course</span><h3>${esc(c.title)}</h3><p class="muted">${esc(c.desc)}</p>
  <div class="meta"><span>${c.level}</span><span>★ ${c.rating}</span><span>${c.learners.toLocaleString()} learners</span></div>
  <div class="meta"><span>with <b>${teacher(c.teacher).name}</b></span></div>
  ${prog.length?`<p class="small"><b>${prog.length} of ${c.days} days complete (${pct}%)</b></p>`:''}
  <a class="btn small" href="courses.html?course=${c.id}">${prog.length?'Continue course':'View course'}</a></article>`}
function teacherCard(t){return `<article class="card"><img class="thumb" src="${t.img}" alt="${esc(t.name)}">
  <h3>${esc(t.name)}</h3><p class="muted small">${esc(t.role)} · ${t.years} years</p>
  <div class="meta"><span>★ ${t.rating}</span><span>${t.students.toLocaleString()} students</span></div>
  <div class="chips">${t.focus.map(f=>`<span class="tag">${f}</span>`).join('')}</div>
  <button class="btn small ghost" data-teacher="${t.id}">Meet ${esc(t.name.split(' ')[0])}</button></article>`}
function planCard(p,billing){const price=p.id==='lifetime'?p.monthly:(billing==='yearly'?p.yearly:p.monthly);
  const per=p.id==='free'?'forever':p.id==='lifetime'?'one payment':billing==='yearly'?'/year':'/month';
  return `<article class="card plan-card ${p.tag==='Most popular'?'pop':''}">${p.tag?`<span class="tag moon">${p.tag}</span>`:''}
  <h3>${p.name}</h3><p><span class="price">${taka(price)}</span> <span class="muted">${per}</span></p>
  ${billing==='yearly'&&p.monthly>0&&p.id!=='lifetime'?`<p class="small muted">≈ ${taka(Math.round(p.yearly/12))}/month, billed yearly</p>`:''}
  <ul>${p.features.map(f=>`<li>${f}</li>`).join('')}</ul>
  ${p.id==='free'?`<a class="btn ghost" href="signup.html">Create free account</a>`:`<a class="btn" href="checkout.html?plan=${p.id}&billing=${billing}">Choose ${p.name}</a>`}</article>`}
function bindCards(root=document){
  $$('[data-fav]',root).forEach(b=>b.onclick=()=>toggleFav(b.dataset.fav,b));
  $$('[data-detail]',root).forEach(b=>b.onclick=()=>{const s=sess(b.dataset.detail);if(!s)return;
    openModal(`<img class="heroimg" src="${s.img}" alt="${esc(s.title)}"><h2>${esc(s.title)}</h2>
    <div class="meta"><span class="tag">${s.cat}</span><span>⏱ ${s.mins} min</span><span>${s.level}</span><span>★ ${s.rating} · ${s.plays.toLocaleString()} plays</span></div>
    <p>${esc(s.desc)}</p><p class="muted">Guided by <b>${teacher(s.teacher).name}</b> (${teacher(s.teacher).role}). Available in Bangla and English, with an ambient tone you can mix under the voice.</p>
    <a class="btn" href="session.html?id=${s.id}">▶ Play now</a>`)});
  $$('[data-teacher]',root).forEach(b=>b.onclick=()=>{const t=teacher(b.dataset.teacher);if(!t)return;
    const mine=SESSIONS.filter(s=>s.teacher===t.id);
    openModal(`<img class="heroimg" src="${t.img}" alt="${esc(t.name)}"><h2>${esc(t.name)}</h2>
    <p class="muted">${esc(t.role)} · ${t.years} years teaching · ${esc(t.cert)}</p><p>${esc(t.bio)}</p>
    <p class="quote">“${esc(t.quote)}”</p>
    ${mine.length?`<h3>Sessions with ${esc(t.name.split(' ')[0])}</h3><ul>${mine.map(s=>`<li><a href="session.html?id=${s.id}">${esc(s.title)}</a> · ${s.mins} min · ${s.cat}</li>`).join('')}</ul>`:''}`)});
}

/* ---------------- Breathing widget ---------------- */
function initBreathing(btnId,labelId,countId,circleSel,roundsId){
  const btn=$(btnId);if(!btn)return;let timer=null,round=0;
  const phases=[['Breathe in',4,'inhale'],['Hold',4,'hold'],['Breathe out',6,'exhale']];
  function stop(){clearInterval(timer);timer=null;btn.textContent='Start breathing exercise';$(labelId).textContent='Ready';$(countId).textContent='';const c=$(circleSel);c.className=c.className.replace(/\b(inhale|hold|exhale)\b/g,'').trim()}
  btn.onclick=()=>{if(timer){stop();return}round=0;btn.textContent='Stop';
    let pi=0,left=phases[0][1];
    const apply=()=>{const c=$(circleSel);c.classList.remove('inhale','hold','exhale');void c.offsetWidth;c.classList.add(phases[pi][2]);$(labelId).textContent=phases[pi][0];$(countId).textContent=left};
    apply();
    timer=setInterval(()=>{left--;if(left<=0){pi=(pi+1)%3;if(pi===0){round++;if(roundsId)$(roundsId).textContent=round+' full round'+(round>1?'s':'')+' complete — notice how your shoulders feel.'}left=phases[pi][1];apply()}else $(countId).textContent=left},1000)};
}

/* ---------------- Home ---------------- */
function initHome(){
  const hr=new Date().getHours();const greet=hr<5?'Still awake?':hr<12?'Good morning':hr<17?'Good afternoon':hr<21?'Good evening':'Time to wind down';
  const u=me();const g=$('#greet');if(g)g.textContent=greet+(u?', '+u.name.split(' ')[0]:'')+'.';
  const daySeed=Math.floor(Date.now()/86400000);const today=SESSIONS[daySeed%SESSIONS.length];
  const t=$('#todaySession');if(t){t.innerHTML=sessionCard(today);bindCards(t)}
  const feat=$('#featured');if(feat){feat.innerHTML=[...SESSIONS].sort((a,b)=>b.plays-a.plays).slice(0,6).map(sessionCard).join('');bindCards(feat)}
  const cr=$('#homeCourses');if(cr){cr.innerHTML=COURSES.slice(0,3).map(courseCard).join('')}
  const sl=$('#homeSleep');if(sl){sl.innerHTML=SLEEP.slice(0,3).map(sleepCard).join('');bindCards(sl)}
  const te=$('#homeTeachers');if(te){te.innerHTML=TEACHERS.slice(0,4).map(teacherCard).join('');bindCards(te)}
  const rv=$('#homeReviews');if(rv)rv.innerHTML=REVIEWS.slice(0,3).map(r=>`<article class="card"><p class="quote">“${r.text}”</p><p><b>${r.name}</b> · ${r.area}<br><span class="muted small">${stars(r.stars)} · ${r.what}</span></p></article>`).join('');
  const pl=$('#homePlans');if(pl)pl.innerHTML=PLANS.slice(0,3).map(p=>planCard(p,'monthly')).join('');
  const chips=$('#catChips');if(chips)chips.innerHTML=CATS.map(c=>`<a class="chip" href="library.html?cat=${encodeURIComponent(c)}">${c}</a>`).join('');
  initBreathing('#breathBtn','#breathLabel','#breathCount','.breath-circle','#breathRounds');
  initMood('#homeMood');
}
function initMood(sel){
  const box=$(sel);if(!box)return;const moods=[['😣','Stressed'],['😟','Anxious'],['😐','Okay'],['🙂','Calm'],['😌','Peaceful']];
  const todayMood=(store.get('moods',{}))[iso(new Date())];
  box.innerHTML=`<div class="mood-row">${moods.map(([e,l])=>`<button class="mood-btn ${todayMood===l?'on':''}" data-mood="${l}">${e}<br>${l}</button>`).join('')}</div>
  <p class="muted small" id="moodNote">${todayMood?'Checked in today: <b>'+todayMood+'</b>. You can update it anytime.':'How does your mind feel right now?'}</p>`;
  $$('[data-mood]',box).forEach(b=>b.onclick=()=>{const m=store.get('moods',{});m[iso(new Date())]=b.dataset.mood;store.set('moods',m);
    $$('[data-mood]',box).forEach(x=>x.classList.toggle('on',x===b));
    const rec={'Stressed':'unwind-traffic','Anxious':'grounding-54321','Okay':'gratitude-evening','Calm':'walking-meditation','Peaceful':'monsoon-mind'}[b.dataset.mood];
    $('#moodNote',box).innerHTML=`Checked in: <b>${b.dataset.mood}</b>. Suggested next: <a href="session.html?id=${rec}">${sess(rec).title}</a> (${sess(rec).mins} min).`;
    toast('Mood check-in saved ✓')});
}

/* ---------------- Library ---------------- */
function initLibrary(){
  const grid=$('#libGrid');if(!grid)return;
  const catSel=$('#fCat');catSel.innerHTML='<option value="">All categories</option>'+CATS.map(c=>`<option>${c}</option>`).join('');
  if(qs.get('cat'))catSel.value=qs.get('cat');
  function render(){
    const q=$('#fSearch').value.trim().toLowerCase(),cat=catSel.value,dur=$('#fDur').value,lev=$('#fLevel').value,sort=$('#fSort').value;
    let list=SESSIONS.filter(s=>(!q||(s.title+' '+s.cat+' '+teacher(s.teacher).name).toLowerCase().includes(q))&&(!cat||s.cat===cat)&&(!lev||s.level===lev)&&(!dur||(dur==='short'?s.mins<=10:dur==='mid'?s.mins>10&&s.mins<=20:s.mins>20)));
    if(sort==='popular')list.sort((a,b)=>b.plays-a.plays);else if(sort==='rating')list.sort((a,b)=>b.rating-a.rating);
    else if(sort==='short')list.sort((a,b)=>a.mins-b.mins);else if(sort==='long')list.sort((a,b)=>b.mins-a.mins);
    else if(sort==='az')list.sort((a,b)=>a.title.localeCompare(b.title));
    $('#libCount').textContent=list.length+' of '+SESSIONS.length+' sessions';
    grid.innerHTML=list.length?list.map(sessionCard).join(''):`<div class="card empty"><h3>No sessions match</h3><p>Try a shorter search or clear a filter — calm is still in here somewhere.</p><button class="btn ghost" id="clearFilters">Clear all filters</button></div>`;
    bindCards(grid);
    const cf=$('#clearFilters');if(cf)cf.onclick=()=>{$('#fSearch').value='';catSel.value='';$('#fDur').value='';$('#fLevel').value='';$('#fSort').value='popular';render()};
  }
  ['fSearch','fCat','fDur','fLevel','fSort'].forEach(id=>$('#'+id).addEventListener('input',render));
  render();
}

/* ---------------- Player ---------------- */
function initPlayer(){
  const box=$('#playerBox');if(!box)return;
  const item=qs.get('sleep')?sleepItem(qs.get('sleep')):(sess(qs.get('id'))||SESSIONS[0]);
  if(!item){box.innerHTML='<div class="card empty"><h2>Session not found</h2><p><a href="library.html">Browse the library</a></p></div>';return}
  const isSleep=!!qs.get('sleep');const total=item.mins*60;let elapsed=0,playing=false,timer=null,done=false;
  document.title=item.title+' — StillMind';
  box.innerHTML=`<div class="player">
    <img class="cover" src="${item.img}" alt="${esc(item.title)}">
    <p class="eyebrow mt">${isSleep?item.kind:item.cat} · ${item.mins} minutes</p>
    <h1 style="font-size:2.2rem">${esc(item.title)}</h1>
    <p class="muted">Guided by <b>${teacher(item.teacher).name}</b> · ★ ${item.rating} · ${item.plays.toLocaleString()} plays</p>
    <p>${esc(item.desc)}</p>
    <div class="breath-stage"><div class="breath-ring"></div><div class="breath-halo"></div>
      <div class="breath-circle" id="pCircle"><div><div class="breath-label" id="pLabel">Ready</div><div class="breath-count" id="pCount"></div></div></div></div>
    <div class="ring-wrap"><svg width="150" height="150"><circle cx="75" cy="75" r="66" fill="none" stroke="var(--line)" stroke-width="10"/>
      <circle id="ringFg" cx="75" cy="75" r="66" fill="none" stroke="var(--violet)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${2*Math.PI*66}" stroke-dashoffset="${2*Math.PI*66}"/></svg>
      <div class="ring-time" id="timeLabel">0:00 / ${item.mins}:00</div></div>
    <input class="seek" id="seek" type="range" min="0" max="${total}" value="0" aria-label="Seek">
    <div class="controls">
      <button class="round-btn" id="backBtn" title="Back 1 minute">−1m</button>
      <button class="play-btn" id="playBtn" aria-label="Play or pause">▶</button>
      <button class="round-btn" id="fwdBtn" title="Forward 1 minute">+1m</button>
      <button class="heart ${isFav(item.id)?'on':''}" id="favBtn" aria-label="Favourite">${isFav(item.id)?'♥':'♡'}</button>
    </div>
    <div class="grid c2" style="text-align:left">
      <div class="field"><label for="ambient">Ambient tone (generated live)</label>
        <select id="ambient"><option value="pad">Warm pad — soft chords</option><option value="bowl">Singing bowl — slow bell</option><option value="rain">Rain wash — filtered noise</option><option value="off">Off — voice only</option></select></div>
      <div class="field"><label for="sleepTimer">Sleep timer</label>
        <select id="sleepTimer"><option value="0">Off — play to the end</option><option value="900">Stop after 15 minutes</option><option value="1800">Stop after 30 minutes</option><option value="2700">Stop after 45 minutes</option></select></div>
    </div>
    <div class="field" style="text-align:left"><label for="volume">Ambient volume</label><input id="volume" type="range" min="0" max="100" value="55"></div>
    <p class="muted small" id="playerNote">Press play, close your eyes if you like, and follow the breathing circle: in for 4, hold for 4, out for 6.</p>
    <div class="flex" style="justify-content:center"><a class="btn ghost" href="${isSleep?'sleep.html':'library.html'}">← Back to ${isSleep?'sleep':'library'}</a>
    <a class="btn ghost" href="dashboard.html">My progress</a></div>
  </div>`;
  /* WebAudio ambient engine — everything generated in-browser */
  let actx=null,master=null,nodes=[];
  function stopAudio(){nodes.forEach(n=>{try{n.stop?n.stop():n.disconnect()}catch(e){}});nodes=[]}
  function startAudio(){
    const kind=$('#ambient').value;if(kind==='off')return;
    if(!actx){actx=new (window.AudioContext||window.webkitAudioContext)();master=actx.createGain();master.connect(actx.destination)}
    if(actx.state==='suspended')actx.resume();
    master.gain.value=$('#volume').value/100*0.22;stopAudio();
    if(kind==='pad'){[196,246.9,293.7].forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain(),lfo=actx.createOscillator(),lg=actx.createGain();
      o.type='sine';o.frequency.value=f;g.gain.value=0.33;lfo.frequency.value=0.07+i*0.03;lg.gain.value=0.16;
      lfo.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(master);o.start();lfo.start();nodes.push(o,lfo)})}
    else if(kind==='bowl'){const ring=()=>{if(!playing)return;const o=actx.createOscillator(),g=actx.createGain();
      o.type='sine';o.frequency.value=432;g.gain.setValueAtTime(0.6,actx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,actx.currentTime+7);
      o.connect(g);g.connect(master);o.start();o.stop(actx.currentTime+7.2);nodes.push(o)};
      ring();const iv=setInterval(()=>{if(!playing){clearInterval(iv);return}ring()},9000);nodes.push({stop:()=>clearInterval(iv),disconnect(){}})}
    else if(kind==='rain'){const len=actx.sampleRate*2,buf=actx.createBuffer(1,len,actx.sampleRate),d=buf.getChannelData(0);
      let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+0.02*w)/1.02;d[i]=last*3.2}
      const src=actx.createBufferSource();src.buffer=buf;src.loop=true;
      const flt=actx.createBiquadFilter();flt.type='lowpass';flt.frequency.value=900;
      src.connect(flt);flt.connect(master);src.start();nodes.push(src)}
  }
  /* breathing guide synced to playback */
  const phases=[['Breathe in',4,'inhale'],['Hold',4,'hold'],['Breathe out',6,'exhale']];let pi=0,left=phases[0][1];
  function applyPhase(){const c=$('#pCircle');c.classList.remove('inhale','hold','exhale');void c.offsetWidth;c.classList.add(phases[pi][2]);
    $('#pLabel').textContent=phases[pi][0];$('#pCount').textContent=left}
  const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  function paint(){$('#timeLabel').textContent=fmt(elapsed)+' / '+fmt(total);$('#seek').value=elapsed;
    $('#ringFg').style.strokeDashoffset=(2*Math.PI*66)*(1-elapsed/total)}
  function complete(){
    if(done)return;done=true;pause();
    const mins=Math.max(1,Math.round(elapsed/60));
    const h=history();h.unshift({id:item.id,title:item.title,mins,date:iso(new Date()),at:new Date().toISOString()});store.set('history',h);
    $('#pLabel').textContent='Complete';$('#pCount').textContent='☾';
    $('#playerNote').innerHTML=`Beautifully done — <b>${mins} mindful minutes</b> added to your practice. <a href="dashboard.html">See your streak</a> or check in with your mood below.`;
    toast('Session complete · '+mins+' minutes logged ☾');
    const moodBox=document.createElement('div');moodBox.className='card mt';moodBox.innerHTML='<h3>How do you feel now?</h3><div id="postMood"></div>';
    box.appendChild(moodBox);initMood('#postMood');
  }
  function tick(){elapsed++;left--;if(left<=0){pi=(pi+1)%3;left=phases[pi][1];applyPhase()}else $('#pCount').textContent=left;
    const st=Number($('#sleepTimer').value);
    if(st&&elapsed>=st){pause();$('#playerNote').textContent='Sleep timer reached — playback stopped gently. Sleep well. ☾';toast('Sleep timer stopped playback ☾');return}
    if(elapsed>=total){elapsed=total;paint();complete();return}paint()}
  function play(){if(done){elapsed=0;done=false}playing=true;$('#playBtn').textContent='⏸';applyPhase();startAudio();clearInterval(timer);timer=setInterval(tick,1000)}
  function pause(){playing=false;$('#playBtn').textContent='▶';clearInterval(timer);stopAudio()}
  $('#playBtn').onclick=()=>playing?pause():play();
  $('#backBtn').onclick=()=>{elapsed=Math.max(0,elapsed-60);paint()};
  $('#fwdBtn').onclick=()=>{elapsed=Math.min(total,elapsed+60);paint();if(elapsed>=total)complete()};
  $('#seek').oninput=e=>{elapsed=Number(e.target.value);paint()};
  $('#seek').onchange=()=>{if(elapsed>=total)complete()};
  $('#ambient').onchange=()=>{if(playing)startAudio();toast('Ambient: '+$('#ambient').selectedOptions[0].textContent)};
  $('#volume').oninput=()=>{if(master)master.gain.value=$('#volume').value/100*0.22};
  $('#sleepTimer').onchange=()=>toast($('#sleepTimer').value==='0'?'Sleep timer off':'Sleep timer set — playback will stop gently');
  $('#favBtn').onclick=e=>toggleFav(item.id,e.currentTarget);
  paint();
}

/* ---------------- Courses ---------------- */
function initCourses(){
  const grid=$('#courseGrid');if(grid)grid.innerHTML=COURSES.map(courseCard).join('');
  const detail=$('#courseDetail');const c=course(qs.get('course'));if(!detail||!c)return;
  const prog=()=>store.get('course_'+c.id,[]);
  function render(){
    const done=prog();const pct=Math.round(done.length/c.days*100);
    detail.innerHTML=`<div class="card"><img class="thumb" style="height:280px" src="${c.img}" alt="${esc(c.title)}">
    <span class="tag">${c.days}-day course · ${c.level}</span><h2>${esc(c.title)}</h2>
    <p>${esc(c.desc)}</p><div class="meta"><span>with <b>${teacher(c.teacher).name}</b></span><span>★ ${c.rating}</span><span>${c.learners.toLocaleString()} learners</span></div>
    <p><b>${done.length} of ${c.days} days complete (${pct}%)</b></p>
    <div style="height:12px;background:var(--surface2);border-radius:99px;overflow:hidden"><div style="height:100%;width:${pct}%;background:linear-gradient(90deg,var(--violet),var(--moon))"></div></div>
    <div class="day-list">${c.lessons.map((l,i)=>{const d=done.includes(i);
      return `<div class="day-row ${d?'done':''}"><span class="day-num">${d?'✓':i+1}</span>
      <div style="flex:1"><b>Day ${i+1}: ${esc(l)}</b><br><span class="muted small">${8+(i%5)*2} min · guided by ${teacher(c.teacher).name.split(' ')[0]}</span></div>
      <a class="btn small ghost" href="session.html?id=${SESSIONS[(i*3+c.id.length)%SESSIONS.length].id}">▶ Play</a>
      <button class="btn small ${d?'ghost':''}" data-day="${i}">${d?'Undo':'Mark done'}</button></div>`}).join('')}</div>
    <div class="flex mt"><button class="btn ghost" id="resetCourse">Restart course</button><a class="btn ghost" href="courses.html">All courses</a></div></div>`;
    $$('[data-day]',detail).forEach(b=>b.onclick=()=>{let d=prog();const i=Number(b.dataset.day);
      if(d.includes(i)){d=d.filter(x=>x!==i);toast('Day '+(i+1)+' marked not done')}else{d.push(i);toast('Day '+(i+1)+' complete ✓ '+(d.length===c.days?'Course finished — congratulations!':''))}
      store.set('course_'+c.id,d);render();if(grid)grid.innerHTML=COURSES.map(courseCard).join('')});
    $('#resetCourse').onclick=()=>{store.set('course_'+c.id,[]);toast('Course progress reset');render();if(grid)grid.innerHTML=COURSES.map(courseCard).join('')};
  }
  render();detail.scrollIntoView({behavior:'smooth'});
}

/* ---------------- Sleep & Teachers ---------------- */
function initSleep(){const g=$('#sleepGrid');if(g){g.innerHTML=SLEEP.map(sleepCard).join('');bindCards(g)}}
function initTeachers(){const g=$('#teacherGrid');if(g){g.innerHTML=TEACHERS.map(teacherCard).join('');bindCards(g)}}

/* ---------------- Pricing & checkout ---------------- */
function initPricing(){
  const grid=$('#planGrid');if(!grid)return;let billing='monthly';
  function render(){grid.innerHTML=PLANS.map(p=>planCard(p,billing)).join('');
    $('#billMonthly').classList.toggle('on',billing==='monthly');$('#billYearly').classList.toggle('on',billing==='yearly')}
  $('#billMonthly').onclick=()=>{billing='monthly';render()};
  $('#billYearly').onclick=()=>{billing='yearly';render();toast('Yearly billing — two months free on Premium')};
  render();
}
function initCheckout(){
  const box=$('#checkoutBox');if(!box)return;
  const p=plan(qs.get('plan'))||PLANS[1];const billing=qs.get('billing')==='yearly'?'yearly':'monthly';
  const base=p.id==='lifetime'?p.monthly:(billing==='yearly'?p.yearly:p.monthly);
  let discount=0,method='bkash';
  box.innerHTML=`<div class="grid c2" style="align-items:start">
   <div class="card"><h2>Order summary</h2><img class="thumb" src="images/night.jpg" alt="Starry night sky">
    <h3>${p.name}</h3><p class="muted">${p.id==='lifetime'?'One payment, yours forever':billing==='yearly'?'Billed once a year':'Billed monthly'} · cancel anytime from your dashboard</p>
    <ul>${p.features.map(f=>`<li>${f}</li>`).join('')}</ul>
    <table><tr><td>Plan</td><td style="text-align:right">${taka(base)}</td></tr>
    <tr id="discRow" style="display:none"><td>Promo discount</td><td style="text-align:right" id="discAmt"></td></tr>
    <tr><td><b>Total today</b></td><td style="text-align:right"><b class="price" id="totalAmt">${taka(base)}</b></td></tr></table>
    <div class="field mt"><label for="promo">Promo code</label><div class="flex"><input id="promo" placeholder="e.g. STILL20" style="flex:1"><button class="btn ghost" id="applyPromo" type="button">Apply</button></div>
    <p class="hint">Try STILL20 (20% off), STUDENT15 or MONSOON10.</p></div></div>
   <div class="card"><h2>Payment</h2>
    <div class="radio-cards" id="methods">
      <div class="radio-card on" data-method="bkash"><b>bKash</b><br><span class="muted small">Mobile wallet</span></div>
      <div class="radio-card" data-method="nagad"><b>Nagad</b><br><span class="muted small">Mobile wallet</span></div>
      <div class="radio-card" data-method="card"><b>Card</b><br><span class="muted small">Visa / Mastercard</span></div>
    </div>
    <form id="payForm" class="mt" novalidate>
      <div class="field"><label for="payName">Full name</label><input id="payName" autocomplete="name" placeholder="Your name"></div>
      <div class="field"><label for="payEmail">Email for receipt</label><input id="payEmail" type="email" autocomplete="email" placeholder="you@example.com"></div>
      <div id="walletFields"><div class="field"><label for="walletNo" id="walletLabel">bKash number</label><input id="walletNo" inputmode="numeric" placeholder="01XXXXXXXXX"></div></div>
      <div id="cardFields" style="display:none">
        <div class="field"><label for="cardNo">Card number</label><input id="cardNo" inputmode="numeric" placeholder="1234 5678 9012 3456"></div>
        <div class="grid c2"><div class="field"><label for="cardExp">Expiry (MM/YY)</label><input id="cardExp" placeholder="08/28"></div>
        <div class="field"><label for="cardCvc">CVC</label><input id="cardCvc" inputmode="numeric" placeholder="123"></div></div>
      </div>
      <p class="hint" id="payError" style="color:var(--red)"></p>
      <button class="btn" style="width:100%" type="submit" id="payBtn">Pay ${taka(base)} securely</button>
      <p class="hint mt">Your plan activates immediately. A receipt with your confirmation reference is saved to your dashboard.</p>
    </form></div></div>`;
  const u=me();if(u){$('#payName').value=u.name;$('#payEmail').value=u.email}
  function total(){return Math.round(base*(1-discount/100))}
  function paint(){$('#totalAmt').textContent=taka(total());$('#payBtn').textContent='Pay '+taka(total())+' securely';
    $('#discRow').style.display=discount?'':'none';if(discount)$('#discAmt').textContent='−'+taka(base-total())+' ('+discount+'%)'}
  $('#applyPromo').onclick=()=>{const code=$('#promo').value.trim().toUpperCase();
    if(PROMOS[code]){discount=PROMOS[code];toast('Promo applied: '+discount+'% off ✓')}else{discount=0;toast('That code is not valid — try STILL20')}paint()};
  $$('#methods .radio-card').forEach(c=>c.onclick=()=>{method=c.dataset.method;
    $$('#methods .radio-card').forEach(x=>x.classList.toggle('on',x===c));
    $('#walletFields').style.display=method==='card'?'none':'';
    $('#cardFields').style.display=method==='card'?'':'none';
    if(method!=='card')$('#walletLabel').textContent=(method==='bkash'?'bKash':'Nagad')+' number'});
  $('#payForm').onsubmit=e=>{e.preventDefault();const err=m=>{$('#payError').textContent=m};
    const name=$('#payName').value.trim(),email=$('#payEmail').value.trim();
    if(name.length<3)return err('Please enter your full name.');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return err('Please enter a valid email for your receipt.');
    if(method!=='card'&&!/^01[3-9]\d{8}$/.test($('#walletNo').value.trim()))return err('Enter a valid 11-digit '+(method==='bkash'?'bKash':'Nagad')+' number starting with 01.');
    if(method==='card'){const num=$('#cardNo').value.replace(/\s/g,'');
      if(!/^\d{15,16}$/.test(num))return err('Enter a valid 15–16 digit card number.');
      if(!/^(0[1-9]|1[0-2])\/\d{2}$/.test($('#cardExp').value.trim()))return err('Expiry must be MM/YY.');
      if(!/^\d{3,4}$/.test($('#cardCvc').value.trim()))return err('Enter the 3-digit CVC.')}
    err('');$('#payBtn').disabled=true;$('#payBtn').textContent='Processing payment…';
    setTimeout(()=>{const ref='SM-'+Math.random().toString(36).slice(2,8).toUpperCase();
      const sub={plan:p.id,planName:p.name,billing,amount:total(),method,ref,email,date:iso(new Date())};
      store.set('subscription',sub);
      box.innerHTML=`<div class="card" style="text-align:center;max-width:640px;margin:0 auto">
        <div style="font-size:3rem">☾</div><h2>Welcome to ${p.name}</h2>
        <p>Payment confirmed. Your confirmation reference is <b class="mono">${ref}</b>.</p>
        <div class="kv"><div><b>${taka(total())}</b>Paid via ${method==='card'?'Card':method==='bkash'?'bKash':'Nagad'}</div>
        <div><b>${p.name}</b>${p.id==='lifetime'?'Lifetime access':billing==='yearly'?'Renews yearly':'Renews monthly'}</div>
        <div><b>${esc(email)}</b>Receipt sent here</div></div>
        <div class="flex" style="justify-content:center"><a class="btn" href="library.html">Start meditating</a>
        <a class="btn ghost" href="dashboard.html">Go to dashboard</a></div></div>`;
      toast('Payment confirmed · '+ref)},1100)};
  paint();
}

/* ---------------- Auth ---------------- */
function authGuard(){if(!me()){toast('Log in to see your dashboard');location.href='login.html';return false}return true}
function initSignup(){
  const form=$('#signupForm');if(!form)return;
  form.onsubmit=async e=>{e.preventDefault();const err=m=>{$('#authError').textContent=m};
    const name=$('#suName').value.trim(),email=$('#suEmail').value.trim().toLowerCase(),pw=$('#suPw').value,pw2=$('#suPw2').value,goal=$('#suGoal').value;
    if(name.length<3)return err('Please enter your name.');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return err('Please enter a valid email address.');
    if(pw.length<8)return err('Password must be at least 8 characters.');
    if(pw!==pw2)return err('Passwords do not match.');
    if(users().some(u=>u.email===email))return err('An account with this email already exists — try logging in.');
    const salt=randSalt();const hash=await hashPw(pw,salt);
    const list=users();list.push({name,email,salt,hash,goal,created:iso(new Date())});store.set('users',list);
    store.set('session',email);toast('Welcome to StillMind, '+name.split(' ')[0]+' ☾');location.href='dashboard.html'};
}
function initLogin(){
  const form=$('#loginForm');if(!form)return;
  form.onsubmit=async e=>{e.preventDefault();const err=m=>{$('#authError').textContent=m};
    const email=$('#liEmail').value.trim().toLowerCase(),pw=$('#liPw').value;
    const u=users().find(x=>x.email===email);
    if(!u)return err('No account found for this email. Create one free — it takes a minute.');
    if(await hashPw(pw,u.salt)!==u.hash)return err('Incorrect password. Try again, or reset it below.');
    store.set('session',email);toast('Welcome back, '+u.name.split(' ')[0]+' ☾');location.href='dashboard.html'};
}
function initForgot(){
  const form=$('#forgotForm');if(!form)return;let pending=null;
  form.onsubmit=async e=>{e.preventDefault();const err=m=>{$('#authError').textContent=m};
    if(!pending){const email=$('#foEmail').value.trim().toLowerCase();
      if(!users().some(u=>u.email===email))return err('No account found for this email.');
      const code=String(Math.floor(100000+Math.random()*900000));
      pending={email,code};err('');
      $('#resetStep').style.display='';
      $('#codeNote').innerHTML='We sent a 6-digit code to <b>'+esc(email)+'</b>. For this on-device account, your code is shown here: <b class="mono" style="font-size:1.3rem">'+code+'</b>';
      toast('Reset code sent to '+email);return}
    const code=$('#foCode').value.trim(),pw=$('#foPw').value,pw2=$('#foPw2').value;
    if(code!==pending.code)return err('That code does not match — check and try again.');
    if(pw.length<8)return err('New password must be at least 8 characters.');
    if(pw!==pw2)return err('Passwords do not match.');
    const list=users();const u=list.find(x=>x.email===pending.email);
    u.salt=randSalt();u.hash=await hashPw(pw,u.salt);store.set('users',list);
    store.set('session',pending.email);toast('Password updated — welcome back ☾');location.href='dashboard.html'};
}
function logout(){store.set('session',null);toast('Logged out. See you at the next breath.');location.href='index.html'}

/* ---------------- Dashboard ---------------- */
function streakDays(){const days=new Set(history().map(h=>h.date));let streak=0;const d=new Date();
  if(!days.has(iso(d)))d.setDate(d.getDate()-1);
  while(days.has(iso(d))){streak++;d.setDate(d.getDate()-1)}return streak}
function initDashboard(){
  const box=$('#dashBox');if(!box||!authGuard())return;const u=me();
  const h=history(),totalMins=h.reduce((a,x)=>a+x.mins,0),streak=streakDays();
  const settings=store.get('settings',{goal:10,reminder:'21:30'});
  const todayMins=h.filter(x=>x.date===iso(new Date())).reduce((a,x)=>a+x.mins,0);
  const sub=store.get('subscription',null);
  const week=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));
    return{label:d.toLocaleDateString('en-GB',{weekday:'narrow'}),mins:h.filter(x=>x.date===iso(d)).reduce((a,x)=>a+x.mins,0)}});
  const maxWeek=Math.max(10,...week.map(w=>w.mins));
  const favItems=favs().map(id=>sess(id)||sleepItem(id)).filter(Boolean);
  const journal=store.get('journal',[]);
  const courseRows=COURSES.map(c=>({c,done:store.get('course_'+c.id,[]).length})).filter(r=>r.done>0);
  box.innerHTML=`
  <div class="flex between"><div><p class="eyebrow">My StillMind</p><h1 style="font-size:2.2rem">Namaskar, ${esc(u.name.split(' ')[0])} ☾</h1>
  <p class="muted">Goal: ${esc(u.goal||'calm')} · member since ${fmtDate(u.created)}${sub?' · <b>'+esc(sub.planName)+'</b> ('+sub.ref+')':' · Free plan'}</p></div>
  <div class="flex"><a class="btn" href="library.html">▶ Meditate now</a><button class="btn ghost" id="logoutBtn">Log out</button></div></div>
  <div class="stats">
    <div class="stat"><b>${streak} day${streak===1?'':'s'}</b>Current streak 🔥</div>
    <div class="stat"><b>${totalMins}</b>Total mindful minutes</div>
    <div class="stat"><b>${h.length}</b>Sessions completed</div>
    <div class="stat"><b>${todayMins} / ${settings.goal} min</b>Today's goal ${todayMins>=settings.goal?'✓':''}</div>
  </div>
  <div class="grid c2 mt" style="align-items:start">
    <div class="card"><h3>Your week</h3><div class="bars">${week.map(w=>`<div class="bar"><b class="small">${w.mins||''}</b><i style="height:${Math.max(6,w.mins/maxWeek*110)}px"></i><span>${w.label}</span></div>`).join('')}</div>
    <p class="muted small">Minutes meditated, last 7 days. Small and daily beats long and rare.</p>
    <h3 class="mt">Mood check-in</h3><div id="dashMood"></div></div>
    <div class="card"><h3>Settings</h3>
      <div class="field"><label for="goalInput">Daily goal (minutes)</label><input id="goalInput" type="number" min="1" max="180" value="${settings.goal}"></div>
      <div class="field"><label for="reminderInput">Evening reminder time</label><input id="reminderInput" type="time" value="${settings.reminder}"></div>
      <button class="btn small" id="saveSettings">Save settings</button>
      <h3 class="mt">Subscription</h3>
      ${sub?`<p><b>${esc(sub.planName)}</b> · ${taka(sub.amount)} via ${sub.method} · ref <span class="mono">${sub.ref}</span><br><span class="muted small">Started ${fmtDate(sub.date)} · ${sub.billing==='yearly'?'renews yearly':'renews monthly'}</span></p>
      <button class="btn small ghost" id="cancelSub">Cancel subscription</button>`
      :`<p class="muted">You are on the free plan. Premium unlocks every course and sleep story.</p><a class="btn small" href="pricing.html">See Premium — ৳349/month</a>`}
    </div>
  </div>
  ${courseRows.length?`<div class="card mt"><h3>Courses in progress</h3>${courseRows.map(r=>`<div class="flex between"><span><b>${esc(r.c.title)}</b> — ${r.done}/${r.c.days} days</span><a class="btn small ghost" href="courses.html?course=${r.c.id}">Continue</a></div>`).join('')}</div>`:''}
  <div class="grid c2 mt" style="align-items:start">
    <div class="card"><h3>Journal</h3>
      <form id="journalForm"><div class="field"><label for="journalText">One honest paragraph</label>
      <textarea id="journalText" rows="3" placeholder="What is on your mind after today's practice?"></textarea></div>
      <button class="btn small" type="submit">Save entry</button></form>
      <div id="journalList" class="mt">${journal.length?journal.map((j,i)=>`<div class="day-row"><div style="flex:1"><b>${fmtDate(j.date)}</b><br>${esc(j.text)}</div>
      <button class="btn small ghost" data-del-journal="${i}">Delete</button></div>`).join(''):'<p class="muted">No entries yet. Your first one can be a single sentence.</p>'}</div></div>
    <div class="card"><h3>Favourites ♥</h3>
      ${favItems.length?favItems.map(s=>`<div class="flex between"><span><b>${esc(s.title)}</b><br><span class="muted small">${s.mins} min · ${teacher(s.teacher).name}</span></span>
      <a class="btn small" href="session.html?${sleepItem(s.id)?'sleep':'id'}=${s.id}">▶ Play</a></div>`).join(''):'<p class="muted">Tap the ♡ on any session to keep it here.</p><a class="btn small ghost" href="library.html">Browse sessions</a>'}
      <h3 class="mt">Recent sessions</h3>
      ${h.length?`<table><tr><th>Session</th><th>Minutes</th><th>Date</th></tr>${h.slice(0,8).map(x=>`<tr><td>${esc(x.title)}</td><td>${x.mins}</td><td>${fmtDate(x.date)}</td></tr>`).join('')}</table>`
      :'<p class="muted">Nothing logged yet — your first session is five minutes long.</p><a class="btn small" href="session.html?id=new-beginner">▶ Your Very First Meditation</a>'}
    </div>
  </div>`;
  initMood('#dashMood');
  $('#logoutBtn').onclick=logout;
  $('#saveSettings').onclick=()=>{const goal=Math.min(180,Math.max(1,Number($('#goalInput').value)||10));
    store.set('settings',{goal,reminder:$('#reminderInput').value||'21:30'});
    toast('Settings saved · goal '+goal+' min · reminder '+$('#reminderInput').value);initDashboard()};
  const cs=$('#cancelSub');if(cs)cs.onclick=()=>{store.set('subscription',null);toast('Subscription cancelled — access continues to period end');initDashboard()};
  $('#journalForm').onsubmit=e=>{e.preventDefault();const text=$('#journalText').value.trim();
    if(text.length<3){toast('Write at least a few words first');return}
    const j=store.get('journal',[]);j.unshift({text,date:iso(new Date())});store.set('journal',j);
    toast('Journal entry saved ✓');initDashboard()};
  $$('[data-del-journal]',box).forEach(b=>b.onclick=()=>{const j=store.get('journal',[]);j.splice(Number(b.dataset.delJournal),1);
    store.set('journal',j);toast('Entry deleted');initDashboard()});
}

/* ---------------- Contact / FAQ / About ---------------- */
function initContact(){
  const form=$('#contactForm');if(!form)return;
  form.onsubmit=e=>{e.preventDefault();const err=m=>{$('#contactError').textContent=m};
    const name=$('#ctName').value.trim(),email=$('#ctEmail').value.trim(),topic=$('#ctTopic').value,msg=$('#ctMsg').value.trim();
    if(name.length<3)return err('Please enter your name.');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return err('Please enter a valid email.');
    if(msg.length<10)return err('Please write a little more so we can help properly (10+ characters).');
    const ref='SM-MSG-'+Math.random().toString(36).slice(2,7).toUpperCase();
    const msgs=store.get('messages',[]);msgs.push({name,email,topic,msg,ref,date:iso(new Date())});store.set('messages',msgs);
    form.innerHTML=`<div style="text-align:center"><div style="font-size:2.6rem">☾</div><h3>Message received, ${esc(name.split(' ')[0])}</h3>
    <p>Reference <b class="mono">${ref}</b>. We reply within one working day (Sun–Thu) to ${esc(email)}.</p>
    <a class="btn ghost" href="faq.html">Browse the FAQ meanwhile</a></div>`;
    toast('Message sent · '+ref)};
}
function initFaq(){
  const box=$('#faqList');if(!box)return;
  box.innerHTML=FAQS.map(([q,a])=>`<div class="faq-item"><button class="faq-q">${q}<span>＋</span></button><div class="faq-a">${a}</div></div>`).join('');
  $$('.faq-item',box).forEach(item=>{$('.faq-q',item).onclick=()=>{const open=item.classList.contains('open');
    $$('.faq-item',box).forEach(x=>{x.classList.remove('open');$('.faq-q span',x).textContent='＋'});
    if(!open){item.classList.add('open');$('.faq-q span',item).textContent='−'}}});
}
function initAbout(){
  const te=$('#aboutTeachers');if(te){te.innerHTML=TEACHERS.map(teacherCard).join('');bindCards(te)}
  const rv=$('#aboutReviews');if(rv)rv.innerHTML=REVIEWS.map(r=>`<article class="card"><p class="quote">“${r.text}”</p><p><b>${r.name}</b> · ${r.area}<br><span class="muted small">${stars(r.stars)} · ${r.what}</span></p></article>`).join('');
}

/* ---------------- Init ---------------- */
document.addEventListener('DOMContentLoaded',()=>{
  renderChrome();
  const page=document.body.dataset.page;
  ({index:initHome,library:initLibrary,session:initPlayer,courses:initCourses,sleep:initSleep,
    teachers:initTeachers,pricing:initPricing,checkout:initCheckout,login:initLogin,signup:initSignup,
    forgot:initForgot,dashboard:initDashboard,contact:initContact,faq:initFaq,about:initAbout}[page]||(()=>{}))();
});
