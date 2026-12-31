'use strict';

const result = document.querySelector('#results');
const frame = document.querySelector('#app');
const keys = ['moveMixCadetPT_v4','moveMixCadetPT_v3','moveMixCadetPT_v2'];
const now = Date.now();
let win, doc, alerts, downloads, errors, runNumber = 0;
const lines = [];
const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
const assert = (value,message) => {if(!value)throw Error(message);};
const at = selector => doc.querySelector(selector);
const read = () => JSON.parse(localStorage.getItem(keys[0])||'{}');
function click(selector){const node=at(selector);assert(node&&!node.disabled,`Cannot click ${selector}`);node.click();}
function set(selector,value,event='change'){
  const node=at(selector);
  assert(node,`Missing ${selector}`);
  if(node.type==='checkbox')node.checked=value;
  else node.value=String(value);
  node.dispatchEvent(new win.Event(event,{bubbles:true}));
}
async function eventually(predicate,message){
  for(let i=0;i<50;i++){if(predicate())return;await wait(50);}
  throw Error(message);
}
async function open(state,legacyKey,setup=true,app='move-mix-v1.25.html'){
  if(state!==undefined){
    keys.forEach(key=>localStorage.removeItem(key));
    if(state!==null)localStorage.setItem(legacyKey??keys[0],JSON.stringify(state));
  }
  await new Promise(resolve=>{
    frame.onload=resolve;
    frame.src=`../${app}?synthetic-test=${++runNumber}`;
  });
  win=frame.contentWindow;
  doc=frame.contentDocument;
  alerts=[]; downloads=[]; errors=[];
  win.alert=message=>alerts.push(String(message));
  win.confirm=()=>true;
  win.addEventListener('error',event=>errors.push(event.message));
  const RealDate=win.Date;
  let offset=0;
  win.Date=class extends RealDate{
    constructor(...args){super(...(args.length?args:[RealDate.now()+offset]));this.useWorkoutClock=!args.length;}
    static now(){return RealDate.now()+offset;}
    getHours(){return this.useWorkoutClock?13:super.getHours();}
  };
  win.advance=ms=>{offset+=ms;};
  const downloadBlobs=new Map();
  const create=win.URL.createObjectURL.bind(win.URL);
  win.URL.createObjectURL=blob=>{const url=create(blob);downloadBlobs.set(url,blob);return url;};
  win.HTMLAnchorElement.prototype.click=function(){downloads.push({name:this.download,blob:downloadBlobs.get(this.href)});};
  win.showSaveFilePicker=async()=>{throw new win.DOMException('Download fallback','NotAllowedError');};
  if(setup&&at('#identityForm')){
    set('#cadetName','Test Cadet');
    set('#identityGroup',read().profile);
    click('#identityForm button');
    if(at('#guideStart'))click('#guideStart');
    if(at('#closeWhatsNew'))click('#closeWhatsNew');
  }
  if(setup&&at('#ptStation option[value="court"]'))set('#ptStation','court');
  const version=at('meta[name="move-mix-version"]').content;
  assert(version==='2.0.39','Version meta');
  assert(at('#appVersion').textContent==='Move Mix v'+version,'Footer version does not match the running release');
  assert(localStorage.getItem(keys[0]),'App did not initialize. Check the browser console and CSP script hash.');
}
function files(selector,file){
  const input=at(selector);
  assert(input,'Expected file picker');
  const transfer=new win.DataTransfer();
  transfer.items.add(file);
  input.files=transfer.files;
  input.dispatchEvent(new win.Event('change',{bubbles:true}));
}
const upload=(selector,data)=>files(selector,new win.File([JSON.stringify(data)],'fixture.JSON',{type:'application/json'}));
const bodyRecord=(overrides={})=>({id:'synthetic-measure',date:now-1000,height:70,weight:161,waist:31,...overrides});
const pfraRecord=(overrides={})=>({id:'synthetic-pfra',date:now-1000,runSeconds:960,pushups:37,situps:43,height:70,waist:31,score:90,...overrides});
const performance=(overrides={})=>({id:'synthetic-performance',movementId:'pushups',name:'Push-ups',metric:'reps',date:now-1000,reps:15,...overrides});
const backup=(overrides={})=>({app:'MoveMix',format:3,measurements:[],pfraRecords:[],performanceLog:[],calendar:[],history:[],...overrides});
const legacy={schemaVersion:11,profile:'200',measurements:[bodyRecord()],pfraRecords:[pfraRecord()],performanceLog:[performance()],history:[{id:'pushups',name:'Push-ups',group:'upper'}],calendar:[{id:now-10000,date:now-1000,mode:'pt',place:'RB'}],preferences:{pushups:3},durations:{'200:pushups':45},easyStreak:{pushups:1},goals:{runSeconds:900},runAdjustments:{tempo:{factor:.95,streak:0}},nutritionGoal:'bulk'};
async function imported(data,success){
  const previous=alerts.length;
  upload('#importJSON',data);
  await eventually(()=>alerts.length>previous,'Backup import did not finish');
  assert((success?/merged successfully/:/Import failed/).test(alerts.at(-1)),alerts.at(-1));
}
async function exportBackup(){
  const before=downloads.length;
  click('#exportJSON');
  await eventually(()=>downloads.length>before,alerts.at(-1)||'JSON download did not start');
  return JSON.parse(await downloads.at(-1).blob.text());
}
const profile={type:'profile',pushups:23,situps:31,injuries:[{area:'leg',part:'knee'}]};
async function finishHomeWarmup(){assert(at('#warmupDone')?.disabled,'Warm-up did not start disabled');win.advance(read().homeWarmup*60000);await wait(300);click('#warmupDone');}
function stabilizeLocalNoon(){const noon=new win.Date(win.Date.now());noon.setHours(12,0,0,0);win.advance(noon.getTime()-win.Date.now());}
async function importPartner(data=profile){
  click('#scanQR');
  upload('.modal.open input[type="file"]',data);
  await eventually(()=>!at('.modal.open input[type="file"]'),'Partner transfer did not close');
  if(data.type==='profile'&&!at('#buddySetup').hidden&&!at('#buddyName').disabled){
    set('#buddyName','Buddy Example');set('#buddyClass','BC');
  }
}
function runningStage(place='RB',extra={}){
  return {mode:'pt',place,current:{id:'pushups'},stage:'move',sessionStarted:now-1000,moveEnd:now+35000,...extra};
}
function pressNext(selector){click(selector); if(at('#startNow'))click('#startNow');}
async function test(name,fn){
  try{await fn();assert(!errors?.length,errors?.join('\n'));lines.push(`PASS  ${name}`);}
  catch(error){lines.push(`FAIL  ${name} — ${error.message}`);console.error(error);}
  result.textContent=lines.join('\n');
}

async function run(){
  if(!['localhost','127.0.0.1'].includes(location.hostname)||keys.some(key=>localStorage.getItem(key)!==null)){
    result.textContent='Refused to run. Use a fresh localhost origin with no Move Mix records.';
    return;
  }
  try{
    document.cookie='moveMixTest=synthetic; Path=/; SameSite=Lax';
    await test('Workout UI uses original Move Mix names without commercial program branding',async()=>{
      await open({mode:'home'});
      const visible=document.body.textContent.toLowerCase();
      assert(!/athlean|p90x|beachbody|myrtl/.test(visible),'Third-party program branding appeared in the app UI');
      assert([...doc.querySelectorAll('#trainingMethod option')].some(option=>option.value==='classicMix'&&option.textContent==='Move Mix Classic'),'Original Move Mix method label missing');
    });
    await test('Home widgets save visibility and order across reloads',async()=>{
      await open({cadetName:'Widget Cadet',profile:'BC',whatsNewSeen:'2.0.24'});
      click('#settingsBtn');
      click('[data-widget-remove="progressBtn"]');
      assert(!read().homeWidgets.includes('progressBtn')&&at('#progressBtn').hidden,'Widget removal did not save');
      set('#addHomeWidget','progressBtn');click('#addHomeWidgetBtn');
      const oldIndex=read().homeWidgets.indexOf('progressBtn');
      click('[data-widget-up="progressBtn"]');
      assert(read().homeWidgets.indexOf('progressBtn')===oldIndex-1,'Widget order did not save');
      click('#closePreferences');await open();
      assert(read().homeWidgets.indexOf('progressBtn')===oldIndex-1&&!at('#progressBtn').hidden,'Widget customization did not survive reload');
    });
    await test('Adaptive run pace requires three comparable timed runs and keeps plan types separate',async()=>{
      const base={cadetName:'Run Cadet',profile:'BC',whatsNewSeen:'2.0.24',mode:'run',runPlan:{kind:'easy',miles:1,movementMinutes:0},pfraRecords:[pfraRecord({date:now-86400000})]};
      const row=(kind,daysAgo)=>({id:`run-${kind}-${daysAgo}`,date:now-daysAgo*86400000,session:now-daysAgo*86400000,miles:1,seconds:600,kind});
      await open({...base,runLog:[row('easy',1),row('easy',2),row('long',3)]});
      const before=at('#runPlanPace').textContent;
      assert(before.includes('2 similar runs in 14 days')&&before.includes('target is unchanged'),`Adaptive minimum/type separation failed: ${before}`);
      await open({...base,runLog:[row('easy',1),row('easy',2),row('easy',3),row('long',4)]});
      const after=at('#runPlanPace').textContent;
      assert(after.includes('3 similar runs in 14 days')&&after!==before,'Three comparable runs did not adjust the target');
    });
    await test('Bodyweight exercises keep repetition logging without weight fields',async()=>{
      await open(runningStage('SFH',{current:{id:'pushups'},mode:'pt',profile:'BC'}));
      assert(at('#stage [data-log-id]')&& !at('#stage [data-weight-id]'),'Bodyweight movement weight field remains or reps were removed');
      await open(runningStage('SFH',{current:{id:'dbrow'},mode:'home',profile:'BC',gear:['Dumbbells'],homeEquipmentMode:'equipment'}));
      assert(at('#stage [data-log-id]')&&at('#stage [data-weight-id]'),'Weighted movement lost weight logging');
    });
    await test('Winter challenge uses the 2027 deadline for session filtering and expiration',async()=>{
      const inRange=new Date(2027,0,11,12).getTime(),expired=new Date(2027,0,13,12).getTime();
      await open({cadetName:'Challenge Cadet',profile:'BC',whatsNewSeen:'2.0.24',winter:{sessions:[inRange,expired],manual:{},tracker:{}}});
      assert(at('#winterHomeTitle').textContent.includes('2027')&&at('#winterHomeDeadline').textContent.includes('January 12, 2027'),'Home countdown still uses the old year');
      win.advance(new Date(2027,0,13,12).getTime()-win.Date.now());
      click('#winterHomeOpen');
      assert(at('#ptBody').textContent.includes('Submission deadline passed · EOD January 12, 2027.'),'Challenge deadline did not expire on the specified date');
      const objectives=doc.querySelectorAll('#ptBody details[data-winter-objective]');
      assert(objectives.length===9&&[...objectives].every(item=>!item.open),'Winter Challenge did not open as a compact list of closed objective titles');
      objectives[0].querySelector('summary').click();
      assert(objectives[0].open&&objectives[0].querySelector('.winter-objective-content').textContent.includes('Save cardio day'),'Challenge title did not expand its editable details');
      const moveMix=at('[data-winter-objective="move-mix-uses"]');moveMix.querySelector('summary').click();
      assert(moveMix.open&&moveMix.textContent.includes('1 / 5 uses'),'Challenge session date filter is incorrect');
    });
    await test('Winter Move Mix use counts active movement when a workout is ended early',async()=>{
      await open(runningStage('RB',{moveLength:35,moveEnd:now+35000,muscleWork:{}}));
      click('#endWorkout');
      assert(read().winter.sessions.length===0,'An immediately ended session was credited without meaningful movement');
      await open(runningStage('RB',{moveLength:35,moveEnd:now+35000,muscleWork:{}}));
      win.advance(10000);click('#endWorkout');
      assert(read().winter.sessions.length===1,'Elapsed movement was not credited after ending the workout');
      click('#winterHomeOpen');
      assert(at('#ptBody').textContent.includes('Move Mix workouts · 1 / 5'),'Challenge display did not reflect the completed use');
    });
    await test('Workout screen wake lock is acquired and released with pause',async()=>{
      const pausedAt=Date.now()-1000;
      await open(runningStage('RB',{moveLength:35,moveEnd:Date.now()+35000,pausedAt,pausedDraft:{stage:'move',movement:'pushups',values:{}}}));
      let requested=0,released=0,onRelease=()=>{};
      Object.defineProperty(win.navigator,'wakeLock',{configurable:true,value:{request:async kind=>{
        assert(kind==='screen','Requested a non-screen wake lock');requested++;
        return {addEventListener:(name,handler)=>{if(name==='release')onRelease=handler;},release:async()=>{released++;onRelease();}};
      }}});
      click('#resumePaused');
      await eventually(()=>requested===1,'Active workout did not request a screen wake lock');
      click('#pauseWorkout');
      await eventually(()=>released===1,'Pausing did not release the screen wake lock');
    });
    await test('Final three-second countdown triggers longer vibration pulses',async()=>{
      await open(runningStage('RB',{moveLength:35,moveEnd:Date.now()+3000}));
      const pulses=[];
      Object.defineProperty(win.navigator,'vibrate',{configurable:true,value:duration=>{pulses.push(duration);return true;}});
      await wait(1800);
      assert(pulses.length>0&&pulses.every(duration=>duration===180),'Countdown did not issue the stronger vibration pulse');
    });
    await test('Cadet identity, assigned start, daily scores, offline reports and pending awards',async()=>{
      await open(null,undefined,false);
      assert(at('#ptDialog').open&&at('#identityGroup').value==='','First visit must prompt');
      set('#cadetName','Cadet');set('#identityGroup','BCL');click('#identityForm button');
      assert(at('#ptDialog').open&&!read().cadetName,'Accepted a single name');
      set('#cadetName','Cadet Example');click('#identityForm button');
      assert(at('#guideNext')&&!read().guideSeen&&at('#ptBody').textContent.includes('Step 1 of 10'),'Did not show the first walkthrough screen');
      await eventually(()=>at('#ptBody .guide-shot img')?.complete&&at('#ptBody .guide-shot img').naturalWidth>0,'Home screenshot was blocked or missing');assert(!at('#ptBody .guide-arrow'),'Guide still shows an arrow overlay');
      click('#guideNext');assert(at('#ptBody').textContent.includes('Choose a workout mode')&&at('#ptBody').textContent.includes('Step 2 of 10'),'Next did not advance to workout modes');
      click('#guideBack');assert(at('#ptBody').textContent.includes('Your home screen')&&at('#ptBody').textContent.includes('Step 1 of 10'),'Back did not return to the home screen');
      for(let step=2;step<=10;step++){click('#guideNext');assert(at('#ptBody').textContent.includes(`Step ${step} of 10`),`Guide did not advance to step ${step}`);await eventually(()=>at('#ptBody .guide-shot img')?.complete&&at('#ptBody .guide-shot img').naturalWidth>0,`Screenshot for guide step ${step} was blocked or missing`)}
      assert(at('#guideNext').textContent.includes('Finish'),'Last guide step did not offer Finish');
      click('#guideBack');assert(at('#ptBody').textContent.includes('Nutrition & Hydration'),'Back from the last step did not return to the prior module');
      click('#guideSkip');assert(read().guideSeen,'Skip did not save guide state');
      assert(at('#closeWhatsNew'),'New profile did not get the update overview');
      assert(at('#ptBody').textContent.includes('2.0.39')&&at('#ptBody').textContent.includes('2.0.38')&&at('#ptBody').textContent.includes('2.0.37')&&!at('#ptBody').textContent.includes('2.0.36')&&doc.querySelectorAll('#recentUpdateList li').length===3,'Update overview must show this release and exactly the two preceding releases');
      click('#closeWhatsNew');
      await open(undefined,undefined,false);
      assert(!at('#ptDialog').open&&read().profile==='BCL','Lost identity');
      click('#settingsBtn');click('#openWhatsNew');assert(at('#closeWhatsNew'),'Settings could not reopen the update history');click('#closeWhatsNew');click('#openGuide');assert(at('#guideNext')&&at('#ptBody').textContent.includes('Step 1 of 10'),'Settings could not reopen the guide');click('#guideSkip');click('#closePreferences');
      click('#preferencesBtn');click('#editIdentity');set('#cadetName','Example Cadet');click('#identityForm button');click('#closePreferences');
      click('#startBtn');assert(read().stage==='setup','Started without assignment');
      stabilizeLocalNoon();
      set('#teamSize',4);set('#buddyName','Example Buddy');set('#buddyClass','BC');
      click('#assessmentBtn');assert(at('#buddyScore-situps'),'Buddy scores missing from assessment: '+at('#ptBody').textContent);set('#buddyScore-hrpu',12);set('#buddyScore-situps',22);set('#score-hrpu',0);click('#saveScores');
      await open();stabilizeLocalNoon();click('#assessmentBtn');
      assert(at('#score-hrpu').value==='0'&&at('#score-situps').value==='','Missing score became zero');
      click('#dismissPt');stabilizeLocalNoon();set('#ptStation','court');click('#startBtn');click('#warmupDone');
      const mountainParts=new win.Intl.DateTimeFormat('en-CA',{timeZone:'America/Denver',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new win.Date(read().ptSession.started));const mountain=Object.fromEntries(mountainParts.map(part=>[part.type,part.value]));assert(read().ptSession.date===`${mountain.year}-${mountain.month}-${mountain.day}`,'PT session date was not captured in Mountain Time');
      click('#correctStation');set('#correctStart','bars');set('#correctRound',1);click('#applyStation');click('#startNow');
      assert(read().round===0&&at('#stationNotice').textContent.includes('Pull-up bars'),'Late rejoin landed at wrong station');
      click('#forceFinisher');click('#moveDone');click('#startNow');
      assert(read().stage==='finisher','Queued finisher missing');
      click('#endWorkout');click('#reviewCompletedWorkout');click('#submitAttendance');
      win.fetch=()=>{throw Error('Unexpected network request');};
      Object.defineProperty(win.navigator,'onLine',{configurable:true,value:false});
      assert(at('#reportName').value==='Example Cadet','Report name');
      assert(at('#buddyScore-situps'),'Buddy scores missing from attendance review: '+at('#ptBody').textContent);set('#score-hrpu',19);set('#buddyScore-situps',23);set('[data-buddy-event="0"]',false);
      const storageSet=win.Storage.prototype.setItem;
      win.Storage.prototype.setItem=()=>{throw new win.DOMException('Test storage limit','QuotaExceededError');};
      try{click('#queueAttendance');assert(at('#reportStatus').textContent.includes('Could not save')&&read().attendanceReports.every(x=>x.status==='draft'),'Failed queue acknowledged');}
      finally{win.Storage.prototype.setItem=storageSet;}
      click('#queueAttendance');click('#queueAttendance');
      const [r]=read().attendanceReports;
      const other=read().attendanceReports[1];
      assert(other.id!==r.id&&other.sessionId===r.id&&other.assessment.hrpu===12&&other.assessment.situps===23&&other.events.length<r.events.length&&other.status==='pending','Buddy report link, scores or completed exercises');
      assert(read().attendanceReports.length===2&&r.completion==='ended early'&&r.events.filter(e=>e.type==='exercise').length===1,'Attendance includes skipped work or duplicates');
      assert(r.assessment.hrpu===19&&r.assessment.situps===null&&r.status==='pending','Attendance score or status');
      await open();assert(read().attendanceReports[0].id===r.id,'Lost pending report');assert(doc.querySelector('#attendanceHomeOpen')&&!doc.querySelector('#attendanceHome'),'PT attendance tool missing or duplicate large card remains');click('#attendanceHomeOpen');assert(at('#ptBody').textContent.includes('pending'),'Home attendance module did not open local reports');click('#dismissPt');
      click('#preferencesBtn');click('#feedbackFormBtn');set('#fbDescription','Synthetic layout test','input');win.open=()=>({});click('#continueFeedback');click('#continueFeedback');
      assert(read().feedbackReports.length===1&&read().feedbackReports[0].name==='Example Cadet'&&read().feedbackReports[0].status==='pending'&&!('assessment' in read().feedbackReports[0]),'Feedback duplication, saved name, pending status, or data leakage');
      click('#dismissPt');click('#winterHomeOpen');assert(at('#ptBody').textContent.includes('Cardiovascular endurance')&&at('#ptBody').textContent.includes('January 12, 2027'),'Home challenge module is missing benchmark or corrected deadline');assert(read().winter.sessions.length===1,'Completed work was not logged automatically for Move Mix');click('#dismissPt');click('#winterBtn');assert(at('#ptBody').textContent.includes('Upper-body endurance'),'Preferences challenge shortcut missing');
    });
    await test('Microsoft Forms attendance prefill, opt-in, Mountain date, and individual fallback',async()=>{
      const root={id:'att-root',sessionId:'att-root',date:'2026-03-04',name:'Zoë O’Neil & Lee',classification:'BC',version:'2.0.19',started:now,events:[],assessment:{hrpu:0,situps:null},completion:'completed',elapsedSeconds:900,status:'draft'};
      const buddy={...root,id:'att-buddy',name:'Ana María O’Neil & Co',assessment:{hrpu:12,situps:22}};
      await open({cadetName:'Test Cadet',profile:'BC',attendancePrefillEnabled:false,configuredSettings:[]});
      click('#preferencesBtn');assert(at('#attendancePrefillEnabled').checked,'Unchosen prior default was not upgraded to enabled');click('#closePreferences');
      await open({cadetName:'Test Cadet',profile:'BC',attendancePrefillEnabled:false,configuredSettings:['attendancePrefillEnabled']});
      click('#preferencesBtn');assert(!at('#attendancePrefillEnabled').checked,'Saved opt-out did not persist');click('#closePreferences');
      await open({cadetName:'Test Cadet',profile:'BC',attendanceReports:[root,buddy]});
      click('#preferencesBtn');assert(at('#attendancePrefillEnabled').checked,'Prefill setting must default on');set('#attendancePrefillEnabled',false);click('#closePreferences');
      click('#preferencesBtn');click('#attendanceList');click('[data-report="att-root"]');
      assert(at('#reportName').value===root.name&&at('#buddyReportName').value===buddy.name,'Saved pair names were not prefilled for review');
      let openedUrl='';win.open=(url)=>{openedUrl=url;return {};};click('#ptBody #submitAttendance');
      assert(!openedUrl&&at('#manualAttendance').value.includes('Cadet hand-release push-ups: 0')&&at('#reportStatus').textContent.includes('links are off'),'Manual fallback did not work with prefill disabled');
      click('#dismissPt');click('#preferencesBtn');set('#attendancePrefillEnabled',true);click('#closePreferences');
      click('#preferencesBtn');click('#attendanceList');click('[data-report="att-root"]');
      set('#reportDate','2026-03-05');
      Object.defineProperty(win.navigator,'onLine',{configurable:true,value:false});
      click('#ptBody #submitAttendance');
      assert(openedUrl.startsWith('https://forms.cloud.microsoft/'),`Forms did not open; status=${at('#reportStatus').textContent}; enabled=${read().attendancePrefillEnabled}; report=${read().attendanceReports.find(row=>row.id==='att-root')?.status}`);
      const link=new URL(openedUrl),params=link.searchParams;
      const ids={date:'r999f3c5bee1e459b9b9439e3dcdbaae5',name:'r9de7d1a1ef024bd5829ad0c2da128413',hrpu:'r1e2583888fb64c05bfbf9f486663f711',situps:'r2b3135abb55c4265a467a9030d253996',buddyName:'rc65854a0525e4fc2bfb2038873c3c7cc',buddyHrpu:'r3d30a3dfb2614ef8890a77156e3ead94',buddySitups:'rfa5680568ce147faac266d2b0fc39883'};
      assert(link.origin==='https://forms.cloud.microsoft'&&params.get(ids.date)==='"2026-03-05"','Forms base or quoted YYYY-MM-DD date');
      assert(params.get(ids.name)===root.name&&params.get(ids.hrpu)==='0'&&params.get(ids.situps)==='','Cadet fields, special characters, zero, or missing score');
      assert(params.get(ids.buddyName)===buddy.name&&params.get(ids.buddyHrpu)==='12'&&params.get(ids.buddySitups)==='22','Buddy fields or special-character encoding');
      assert(read().attendanceReports.filter(row=>row.sessionId==='att-root').length===2&&read().attendanceReports.find(row=>row.id==='att-root').status==='pending','Opening form marked receipt or duplicated pair records');
      await open();click('#preferencesBtn');assert(at('#attendancePrefillEnabled').checked,'Prefill setting did not persist after refresh');click('#closePreferences');
      const solo={...root,id:'att-solo',sessionId:'att-solo',name:'Solo Cadet',assessment:{hrpu:null,situps:0}};
      await open({cadetName:'Test Cadet',profile:'BC',attendancePrefillEnabled:true,attendanceReports:[solo]});
      click('#preferencesBtn');click('#attendanceList');click('[data-report="att-solo"]');openedUrl='';win.open=(url)=>{openedUrl=url;return {};};click('#ptBody #submitAttendance');
      const individual=new URL(openedUrl).searchParams;
      assert(individual.get(ids.name)==='Solo Cadet'&&individual.get(ids.hrpu)===''&&individual.get(ids.situps)==='0'&&individual.get(ids.buddyName)===''&&individual.get(ids.buddyHrpu)===''&&individual.get(ids.buddySitups)==='','Individual blank buddy support or zero/missing score distinction');
    });
    await test('Feedback Microsoft Forms prefill encodes saved names and multiline special characters',async()=>{
      const name="Riley O'Neil-Smith Cadet";
      const description='Line one: 50% & value=alpha+beta?\nLine two: “quoted” #tag / café 🏃';
      await open({cadetName:name,profile:'BC',feedbackReports:[]});
      click('#preferencesBtn');click('#feedbackFormBtn');
      assert(at('#ptBody').textContent.includes('name, today’s date')&&at('#ptBody').textContent.includes('does not confirm submission'),'Disclosure does not explain the fields or receipt limit');
      let openedUrl='';win.open=(url)=>{openedUrl=url;return {};};click('#continueFeedback');
      assert(!openedUrl&&read().feedbackReports.length===0&&at('#reportStatus').textContent.includes('Enter a feedback description'),'Empty feedback was accepted or launched');
      set('#fbDescription',description,'input');
      assert(read().feedbackDraft?.description===description,'Input draft was not saved locally');
      click('#dismissPt');click('#preferencesBtn');click('#feedbackFormBtn');
      assert(at('#fbDescription').value===description,'Draft did not survive closing and reopening the dialog');
      click('#continueFeedback');
      assert(openedUrl.startsWith('https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=m278xvtRqEi3eZ7lZLQEE38IFtdwTfJCnhi4PtK7Lu5UN1M2WDFEMzNJSVo0UjFZSDNZU1FXTTRENi4u'),'Continue did not open the requested form');
      const params=new URL(openedUrl).searchParams;
      const fields={name:'r6fb02b68f848410f95af9d72b25999dc',date:'r71bc4206f92e4e7692b9f548c8763236',version:'r286ae6b2b8c14c2091ee3012b5018953',description:'rc5314c47f2aa4d2bb917d07cd5952c21'};
      assert(params.get(fields.name)===name,'Name field lost spaces, apostrophe, or hyphen');
      assert(/^"\d{4}-\d{2}-\d{2}"$/.test(params.get(fields.date)||''),'Date field was not JSON-quoted YYYY-MM-DD');
      assert(params.get(fields.version)===at('meta[name="move-mix-version"]').content&&params.get(fields.version)===read().feedbackReports[0].version,'Version did not come from the running app');
      assert(Object.values(fields).every(field=>params.has(field))&&Object.keys(fields).length===4,'Not all four approved fields were added to the Forms URL');
      assert(params.get(fields.description)===description,'Multiline feedback or special characters changed after URL encoding');
      assert(read().feedbackReports.length===1&&read().feedbackReports[0].status==='pending','Opening Forms marked the report submitted or lost its local copy');
      click('#newFeedback');set('#fbDescription','Second independent report','input');click('#continueFeedback');
      assert(read().feedbackReports.length===2&&read().feedbackReports.every(report=>report.status==='pending'),'A second feedback report was not saved independently');
    });
    await test('Winter tracker saves dated entries and embeds selected evidence locally',async()=>{
      await open(null);click('#winterHomeOpen');
      set('#winterCardioForm [name="date"]','2026-01-03');set('#winterCardioForm [name="duration"]',35);set('#winterCardioForm [name="type"]','cycling');click('#winterCardioForm button[type="submit"]');await eventually(()=>read().winter.tracker.cardio.length===1,'Cardio entry was not saved');
      assert(read().winter.tracker.cardio.length===1&&read().winter.tracker.cardio[0].type==='cycling'&&at('#ptBody').textContent.includes('35 minutes'),'Cardio details did not save');
      set('#winterCardioForm [name="date"]','2026-01-03');set('#winterCardioForm [name="duration"]',40);set('#winterCardioForm [name="type"]','running');click('#winterCardioForm button[type="submit"]');await eventually(()=>at('#winterCardioForm [data-form-status]').textContent.includes('separate dates'),'Duplicate cardio day was not rejected');assert(read().winter.tracker.cardio.length===1,'Duplicate date incremented cardio progress');
      set('#winterHrpuForm [name="date"]','2026-01-04');set('#winterHrpuForm [name="reps"]',63);click('#winterHrpuForm button[type="submit"]');await eventually(()=>read().winter.tracker.hrpu.length===1,'Push-up entry was not saved');
      assert(read().winter.tracker.hrpu[0].reps===63,'Hand-release push-up reps missing');
      const pfraValues={previousDate:'2025-12-01',previousPushups:40,previousSitups:45,previousRunMin:16,previousRunSec:0,previousScore:90,currentDate:'2026-01-06',currentPushups:42,currentSitups:46,currentRunMin:15,currentRunSec:30,currentScore:91};
      for(const [key,value] of Object.entries(pfraValues))set(`#winterPfraForm [name="${key}"]`,value);
      click('#winterPfraForm button[type="submit"]');await eventually(()=>!!read().winter.tracker.pfra,'PFRA attempts were not saved');
      assert(read().winter.tracker.pfra.previous.runSeconds===960&&read().winter.tracker.pfra.current.score===91,'PFRA dates, times, or scores were lost');
      assert(at('#winterHomeProgress').textContent==='1 / 9 complete','Home challenge summary did not use tracker progress');
      set('#winterBookForm [name="date"]','2026-01-07');set('#winterBookForm [name="title"]','Extreme Ownership');set('#winterBookForm [name="learned"]','Leaders own outcomes.','input');click('#winterBookForm button[type="submit"]');await eventually(()=>!!read().winter.tracker.book,'Book reflection was not saved');
      set('#winterMealForm [name="date"]','2026-01-08');set('#winterMealForm [name="meal"]','Grain bowl');click('#winterMealForm button[type="submit"]');await eventually(()=>read().winter.tracker.cookingMeals.length===1,'Cooking meal was not saved');
      set('#winterCookingLearned','I learned to plan meals ahead.','input');assert(read().winter.tracker.cookingLearned.includes('plan meals'),'Cooking reflection was not saved');
      files('#winterSocialForm input[type="file"]',new win.File(['synthetic image'],'group-selfie.png',{type:'image/png'}));set('#winterSocialForm [name="date"]','2026-01-05');click('#winterSocialForm button[type="submit"]');
      await eventually(()=>read().winter.tracker.social.length===1,'Social selfie record was not saved');
      click('#winterPacketOpen');assert(at('#winterPacketCopy').value.includes('cycling')&&at('#winterPacketCopy').value.includes('group-selfie.png'),'Tracker entries did not populate packet text');
      click('#copyWinterPacket');await eventually(()=>/copied|select the packet text/i.test(at('#winterPacketStatus').textContent),'Copy packet action did not report its result');
      const before=downloads.length;click('#downloadWinterPacket');await eventually(()=>downloads.length>before,'Local packet download did not start');
      const packet=await downloads.at(-1).blob.text();assert(packet.includes('data:image/png;base64,')&&packet.includes('group-selfie.png')&&packet.includes('cycling'),'Downloaded packet omitted tracker text or evidence');
      click('#dismissPt');await open();click('#winterHomeOpen');assert(read().winter.tracker.cardio.length===1&&read().winter.tracker.social.length===1,'Tracker entries did not persist after reload');
    });
    await test('2.0 backs up host assessments and challenge progress, restores legacy duration keys',async()=>{
      const scores={'2026-01-02':{hrpu:12,situps:null}};
      const winter={sessions:[now-10000],manual:{fixture:2},tracker:{cardio:[{id:'cardio-fixture',date:'2026-01-03',duration:35,type:'cycling'}],pfra:null,social:[{id:'social-fixture',date:'2026-01-04',photoId:'photo-fixture',photoName:'selfie.png'}],hrpu:[],situps:[],murph:null,book:null,cookingMeals:[],cookingLearned:''}};
      await open({schemaVersion:12,profile:'100',durations:{'100:pushups':50},dailyAssessments:scores,winter,winterPacketDraft:{cardioLog:'private synthetic packet draft'}});
      assert(read().profile==='BC'&&read().durations['BC:pushups']===50,'BC migration');
      click('#progressBtn');const copy=await exportBackup();
      assert(copy.format===4&&copy.dailyAssessments['2026-01-02'].situps===null&&!('attendanceReports' in copy)&&!('winterPacketDraft' in copy)&&copy.winter.tracker.cardio[0].type==='cycling'&&!copy.winter.tracker.social[0].photoId,'Backup reporting or packet privacy');
      await open(null);click('#progressBtn');await imported(copy,true);await imported(copy,true);
      assert(read().winter.sessions.length===1&&read().winter.manual.fixture===2&&read().winter.tracker.cardio[0].type==='cycling'&&!read().winter.tracker.social[0].photoId&&read().dailyAssessments['2026-01-02'].hrpu===12,'Duplicate progress or lost scores');
      await imported({...copy,winter:{sessions:[],manual:{fixture:-1}}},false);
    });
    if(location.search==='?runner=1')await test('Synthetic Winter Challenge earns 4, 6 and all medallions and remembers edits',async()=>{
      await open({place:'WR',mode:'pt'},undefined,true,'fixture-challenge.html');
      set('[data-wod="circuit"]',true);click('#startBtn');click('#warmupDone');click('#weightNext');
      assert(read().winter.sessions.length===1,'Completed session credit');
      click('#backToHome');click('#winterHomeOpen');assert(at('#ptBody').textContent.includes('Fixture session'),'Home module did not open challenge');click('#dismissPt');click('#preferencesBtn');click('#winterBtn');
      const earned=()=>at('#ptBody').textContent.split('🏅 Earned').length-1;
      for(let i=0;i<6;i++){
        set('[data-objective="test-'+i+'"]',1);
        assert(earned()===(i<2?0:i<4?1:i===4?2:3),'Wrong medallion count at manual objective '+i);
      }
      assert(at('#ptBody').textContent.includes('Challenge complete'),'All-objectives completion');
      await open(undefined,undefined,true,'fixture-challenge.html');click('#preferencesBtn');click('#winterBtn');
      assert(earned()===3,'Lost manual challenge progress');
    });
    await test('SFH uses Court, Pull-up bars, Annex North and South; bar exercises are location restricted',async()=>{
      await open({place:'SFH'});stabilizeLocalNoon();const labels=[...at('#ptStation').options].map(option=>option.textContent);assert(['Court','Pull-up bars','Annex · North','Annex · South'].every(name=>labels.some(label=>label.startsWith(name))),'SFH areas missing or mislabeled');
      set('#ptStation','court');click('#startBtn');click('#warmupDone');click('#bankBtn');
      assert(![...doc.querySelectorAll('.exercise b')].some(node=>node.textContent.toLowerCase().includes('pull-up')),'Bar exercise appeared for the court assignment');click('#closeModal');click('#endWorkout');
      await open({place:'SFH'});stabilizeLocalNoon();set('#ptStation','bars');click('#startBtn');click('#warmupDone');click('#bankBtn');
      assert([...doc.querySelectorAll('.exercise b')].some(node=>node.textContent.toLowerCase().includes('pull-up')),'Bar exercises were unavailable to the bars assignment');
      click('#closeModal');click('#endWorkout');
      await open({place:'SFH',ptStart:'court',round:3,mode:'pt',stage:'stationHold'});
      assert(read().ptStart==='court','Court assignment did not persist for midpoint scheduling');
    });
    await test('SFH Court and Pull-up Bars switch at 06:32 while Annex stays assigned',async()=>{
      const checkAt=async({startMinute,nowMinute,assigned,expected,round=0})=>{
        const started=new Date(now);started.setHours(6,startMinute,0,0);
        await open(runningStage('SFH',{ptStart:assigned,round,sessionStarted:started.getTime(),stage:'transition',transitionTo:'move',transitionEnd:now+60000,transitionLength:15}));
        win.Date.prototype.getHours=()=>6;win.Date.prototype.getMinutes=()=>nowMinute;click('#startNow');
        assert(at('#stationNotice').textContent.includes(expected),`${assigned} assignment at 06:${String(nowMinute).padStart(2,'0')} did not show ${expected}`);
      };
      await checkAt({startMinute:0,nowMinute:31,assigned:'court',expected:'Court',round:5});
      await checkAt({startMinute:0,nowMinute:32,assigned:'court',expected:'Pull-up bars'});
      await checkAt({startMinute:0,nowMinute:32,assigned:'bars',expected:'Court'});
      await checkAt({startMinute:33,nowMinute:40,assigned:'court',expected:'Court'});
      await open(runningStage('SFH',{ptStart:'annex',round:5}));
      assert(at('#stationNotice').textContent.includes('Annex · North'),'Saved Annex North ID was not preserved');
      await open(runningStage('SFH',{ptStart:'core',round:5}));
      assert(at('#stationNotice').textContent.includes('Annex · South'),'Saved Annex South ID was not preserved');
      await open({place:'SFH',injured:true,injuries:[{area:'arm',part:'wrist'}]});set('#ptStation','annex');click('#startBtn');click('#warmupDone');
      assert(read().stage==='move'&&read().current&&!['upper'].includes(read().current.group),'Injury filtering left the Annex without safe substitutions');
      click('#endWorkout');
    });
    await test('PT Recovery / PFRA prep builds a 30-minute mobility-first workout with its jog and strides',async()=>{
      await open({mode:'pt',place:'SFH',ptWorkoutFormat:'pfraRecovery',homeRun:'no'});
      assert(at('#ptStationLabel').hidden&&at('#ptWorkoutFormatNote').textContent.includes('two days before a test')&&at('#assessmentSetup').hidden,'Recovery / PFRA prep setup was not available in PT mode');
      click('#startBtn');
      let state=read();
      assert(state.homePlan?.objective==='pfraRecovery'&&state.homePlan.items.length===15&&state.sessionEnd-state.sessionStarted===30*60000,'PT recovery plan did not create its 30-minute session');
      assert(state.homePlan.items.every(item=>!item.equipment&&item.seconds===60)&&state.sessionEnd-state.warmupEnd>0,'PT recovery plan lost its light equipment-free intervals or warm-up');
      win.advance(10*60000);await wait(300);click('#warmupDone');if(at('#startNow'))click('#startNow');
      for(let i=0;i<4;i++){assert(read().stage==='move','PT PFRA prep left its movement sequence early');click('#moveDone');if(i<3&&at('#startNow'))click('#startNow');}
      assert(read().stage==='transition'&&read().transitionTo==='run'&&at('#stage').textContent.includes('Easy jog · 60 seconds'),'PT PFRA prep did not schedule its easy jog after the opening mobility round');click('#startNow');assert(read().stage==='run'&&at('#stage h2').textContent==='Easy jog · 60 seconds','PT PFRA prep did not start its easy jog');
      for(const [completed,id,label,detail] of [[4,'homeRecoveryJog','Easy jog · 60 seconds','conversational'],[10,'homeRecoveryStrides','Two relaxed strides · 10 seconds each','70–80% effort']]){state=read();state.stage='run';state.homePlan.completed=completed;state.homePlan.index=completed;state.homePlan.sinceRun=0;state.current={id:state.homePlan.items[completed].id};state.run=id;await open(state);assert(at('#stage h2').textContent===label&&at('#stage .desc').textContent.includes(detail),'PT PFRA prep run step was missing or out of order: '+id);}
    });
    await test('SFH outdoor route and regroup stay visible before and during the run',async()=>{
      await open({place:'SFH',outdoor:true});set('#ptStation','core');click('#startBtn');click('#warmupDone');
      pressNext('#moveDone');if(at('#focusDone'))click('#focusDone');
      assert(read().stage==='transition'&&at('#stationNotice').textContent.includes('Annex'),'Incorrect outdoor regroup: '+JSON.stringify({stage:read().stage,run:read().run,notice:at('#stationNotice').textContent,focus:read().focusSlot}));
      click('#startNow');assert(read().stage==='run'&&at('#stationNotice').textContent.includes('Annex'),'Run lost assigned regroup directions');
    });
    await test('Home tool names open their dialogs in a responsive grid',async()=>{
      await open(null);
      assert(!doc.querySelector('#attendanceHome'),'Separate large attendance card is still on the home screen');
      const buttons=[...doc.querySelectorAll('.home-tools button')];
      assert(buttons.map(button=>button.textContent).join('|')==='My Progress|Records|Preferences|Running the PFRA?|Nutrition & Hydration|See PT attendance|Exercise Library','Home tool labels');
      const sameSize=()=>{const boxes=buttons.map(button=>button.getBoundingClientRect());return boxes.every(box=>Math.abs(box.width-boxes[0].width)<=1&&Math.abs(box.height-boxes[0].height)<=1);};
      assert(sameSize(),'PT attendance tile does not match the home tool button size');
      const originalWidth=frame.style.width;
      try{
        frame.style.width='320px';
        const tops=()=>buttons.map(button=>button.getBoundingClientRect().top);
        const [first,second,third,fourth]=tops();
        assert(first===second&&third===fourth&&third>first,'Expected two columns at phone width');
        assert(buttons.every(button=>button.getBoundingClientRect().height>=44&&button.scrollWidth<=button.clientWidth),'A phone tool button was clipped or too small');
        frame.style.width='640px';
        assert(new Set(tops()).size===3,'Expected two even rows at wider widths');
        assert(sameSize(),'PT attendance tile does not match other desktop tool sizes');
      }finally{
        frame.style.width=originalWidth;
      }
      click('#exerciseLibraryBtn');const total=Number(at('#exerciseList .note').textContent.match(/\d+/)?.[0]);assert(total>150&&doc.querySelectorAll('#bankCards .exercise').length===total&&!at('.chooseMove'),`Home Exercise Library count/read-only mismatch: ${total} label, ${doc.querySelectorAll('#bankCards .exercise').length} cards`);assert(at('#bankCards').textContent.includes('Dumbbells'),'Full library omitted equipment movements');click('#closeModal');
      for(const [button,modal,close] of [
        ['#progressBtn','#progressModal','#closeProgress'],['#recordsBtn','#recordsModal','#closeRecords'],
        ['#preferencesBtn','#preferencesModal','#closePreferences'],
        ['#splitOpen','#splitModal','#splitClose'],['#nutritionBtn','#nutritionModal','#closeNutrition'],['#exerciseLibraryBtn','#modal','#closeModal']
      ]){
        click(button);
        assert(at(modal).classList.contains('open'),button+' did not open its dialog');
        click(close);
        assert(!at(modal).classList.contains('open'),modal+' did not close');
      }
      click('#attendanceHomeOpen');assert(at('#ptBody').textContent.includes('attendance'),'PT attendance tile did not open reports');click('#dismissPt');
      click('#preferencesBtn');
      at('#preferencesModal').dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
      assert(!at('#preferencesModal').classList.contains('open')&&doc.activeElement===at('#preferencesBtn'),'Preferences Escape did not close and restore focus');
    });
    await test('Legacy storage, cumulative backup, restore and duplicate protection',async()=>{
      await open(legacy,keys[1]);
      assert(read().schemaVersion===14&&read().profile==='BCL'&&localStorage.getItem(keys[1]),'Legacy migration');
      click('#progressBtn');
      const original=await exportBackup();
      assert(original.history[0].movementId==='pushups'&&original.history[0].date===null,'Legacy workout history');
      for(const key of ['calendar','preferences','durations','goals','runAdjustments','nutritionGoal','easyStreak'])assert(original[key]&&JSON.stringify(original[key])!=='{}',`Missing ${key}`);
      await open(null,undefined,false);set('#cadetName','Restore Cadet');set('#identityGroup','BCL');click('#identityForm button');click('#progressBtn');
      await imported(original,true);
      assert(read().profile==='BCL'&&read().nutritionGoal==='bulk'&&read().calendar.length===1,'Restore settings and calendar');
      await imported(original,true);
      assert(read().history.length===1&&read().performanceLog.length===1,'Duplicate on reimport');
      await imported(backup({measurements:[bodyRecord({weight:160,updatedAt:now})]}),true);
      await imported(original,true);
      assert(read().measurements[0].weight===160,'Older backup replaced newer data');
      const prior={app:'MoveMix',format:2,measurements:[],pfraRecords:[],performanceLog:[performance({id:'situps',movementId:undefined})]};
      await imported(prior,true);
      await imported(prior,true);
      assert(read().performanceLog.filter(row=>row.movementId==='situps').length===1,'Legacy exercise result duplicated');
    });
    await test('Strict record and settings validation is atomic',async()=>{
      await open(legacy);click('#progressBtn');
      const before=localStorage.getItem(keys[0]);
      const invalid=[{measurements:[bodyRecord({height:'70'})]},{measurements:[bodyRecord({day:'2025-02-30'})]},
        {pfraRecords:[pfraRecord({pushups:301})]},{performanceLog:[performance({movementId:'missing-exercise'})]},
        {performanceLog:[performance({metric:'seconds',reps:5})]},{history:[{id:'unknown',movementId:'missing',name:'Unknown',group:'upper',date:now}]},
        {calendar:[{id:now,date:now,mode:'pt',place:'unknown'}]},{preferences:{pushups:9}},
        {goals:{runSeconds:0}},{runAdjustments:{tempo:{factor:4,streak:0}}},{nutritionGoal:'unknown'},
        {settings:{quiet:'true'}},{preferences:JSON.parse('{"__proto__":2}')},{pendingPartnerTransfer:profile}];
      for(const extra of invalid)await imported(backup(extra),false);
      assert(localStorage.getItem(keys[0])===before,'Invalid backup wrote to storage');
    });
    await test('Stored and imported text renders literally and CSV shields formula-like cells',async()=>{
      await open({...legacy,measurements:[bodyRecord({weight:'<b>synthetic</b>'})],pfraRecords:[pfraRecord({runSeconds:{label:'invalid type'}})]});click('#progressBtn');
      assert(at('#progressContent').textContent.includes('<b>synthetic</b>')&&!at('#progressContent b'),'Stored text created markup');
      await imported(backup({performanceLog:[performance({id:'formula-label',name:'=1+1'}),performance({id:'literal-label',name:'<i>synthetic</i>'})]}),true);
      assert(!at('#progressContent i')&&at('#progressContent').textContent.includes('<i>synthetic</i>'),'Imported name created markup');
      click('#exportCSV');
      assert((await downloads.at(-1).blob.text()).includes(`"'=1+1"`),'Formula-like label was not escaped');
    });
    await test('Individual RB workout, four-minute countdown, alternation, training balance and feedback',async()=>{
      await open(runningStage('RB',{finisher:false,finisherDone:false,pfraRecords:[pfraRecord()],goals:{runSeconds:920},lastLowerRound:0}));
      assert(at('#stage details').textContent.includes('Form check'),'Movement instructions');
      click('[data-edit="effort"]');click('[data-field="effort"][data-value="easy"]');
      set('[data-log-id]',12);
      click('#moveDone');
      assert(at('#stage').textContent.includes('UP NEXT'),'Transition content');
      click('#startNow');
      assert(at('#runStatus').textContent.includes('4-minute')&&at('#ringNumber').textContent==='240','RB countdown');
      assert(at('#stage').textContent.includes('7:50 / mile'),'PFRA and goal should blend 8:00 and 7:40');
      const first=read().lastRBRunCategory;
      win.advance(240100);
      await eventually(()=>at('#runStatus')?.textContent.includes('4 minutes complete'),'Run countdown did not expire');
      set('#runFeedback','fast');pressNext('#runDone');
      assert(read().current.group!=='lower'&&read().current.id!=='pushups','Lower-body spacing or repeated exercise');
      pressNext('#moveDone');
      assert(read().lastRBRunCategory!==first&&Object.values(read().runAdjustments).some(item=>item.factor===.95),'Alternation or pace feedback');
      click('#endWorkout');
      assert(read().calendar.length===1&&read().performanceLog[0].reps===12,'Completed RB results');
    });
    await test('Progressive overload and same-group equipment substitution',async()=>{
      await open(runningStage('RB',{finisher:false,preferences:{pushups:2},easyStreak:{pushups:1}}));
      click('[data-edit="effort"]');click('[data-field="effort"][data-value="easy"]');click('#moveDone');
      assert(read().preferences.pushups===2&&!read().durations['BC:pushups'],'PT feedback changed centrally scheduled progression');
      await open(runningStage('RB',{finisher:false}));
      const substitute=[...doc.querySelectorAll('#stage button')].find(button=>button.textContent.includes('Equipment unavailable'));
      assert(substitute,'Substitution control');substitute.click();
      assert(read().current.id!=='pushups'&&read().current.group==='upper','Equipment substitution group');
    });
    await test('One-sided sets use a four-second switch countdown and cue both countdowns',async()=>{
      await open(runningStage('RB',{current:{id:'hinge'},moveEnd:0,durations:{'100:hinge':60}}));
      const pulses=[];
      win.fetch=()=>{throw Error('Unexpected network request');};
      Object.defineProperty(win.navigator,'vibrate',{configurable:true,value:duration=>pulses.push(duration)});
      const timer=read();
      assert(timer.moveLength===51&&timer.moveSwitchSeconds===4,'PT one-sided sets should keep the fixed group interval');
      win.advance(timer.moveEnd-win.Date.now()-28000);
      await wait(150);
      for(const seconds of [4,3,2,1]){
        win.advance(timer.moveEnd-win.Date.now()-(23.5+seconds-.65)*1000);
        await eventually(()=>at('#moveStatus').textContent.startsWith('Switch legs · '+seconds),'Missing switch countdown: '+seconds);
        assert(at('#ringNumber').textContent===String(seconds),'Wrong switch timer number');
      }
      win.advance(timer.moveEnd-win.Date.now()-23000);
      await eventually(()=>at('#moveStatus').textContent==='Start on the other side','Missing cue to resume');
      for(const seconds of [3,2,1]){
        win.advance(timer.moveEnd-win.Date.now()-(seconds-.65)*1000);
        await eventually(()=>at('#ringNumber').textContent===String(seconds),'Missing final countdown: '+seconds);
      }
      win.advance(1000);
      await eventually(()=>at('#moveStatus').textContent.startsWith('Set complete'),'Set did not end at the fixed group interval');
      assert(pulses.length>=4,'Expected cues for the four-second switch and final countdown');

      await open(runningStage('RB',{current:{id:'hinge'},moveEnd:Date.now()+35000,moveLength:83,moveSwitchSeconds:3}));
      assert(read().moveLength===83&&read().moveSwitchSeconds===3,'Update changed the timer for a switch already in progress');

      await open(runningStage('RB',{
        mode:'home',current:{id:'dbrow'},gear:['Dumbbells'],homeEquipmentMode:'equipment',moveEnd:0,sessionEnd:now+1200000
      }));
      assert(read().moveLength===51,'A 35-second single-arm set needs 47 active seconds and 4 to switch');
      win.advance(read().moveEnd-win.Date.now()-27000);
      await eventually(()=>at('#moveStatus').textContent.startsWith('Switch arms · 4'),'Missing four-second arm switch countdown');

      await open(runningStage('RB',{current:{id:'calfraise'},moveEnd:0,preferences:{calfraise:1}}));
      assert(read().moveLength===35&&at('#moveStatus').textContent==='Keep moving with good form','Two-leg variant received a longer timer');
      await open(runningStage('RB',{current:{id:'lunge'},moveEnd:0}));
      assert(read().moveLength===35,'Alternating lunges received a longer timer');
    });
    await test('Movement clock shows reps and weight bests and holds record drops',async()=>{
      await open(runningStage('RB',{performanceLog:[performance({weight:22.5}),performance({id:'weighted',reps:10,weight:25})]}));
      assert(at('#movementBest').textContent.includes('15 reps')&&!at('#movementBest').textContent.includes('25 lb'),'Bodyweight history should keep reps while hiding weight');

      await open(runningStage('RB',{current:{id:'sideplank'},moveEnd:0,performanceLog:[
        performance({id:'old-sideplank',movementId:'sideplank',name:'Side planks',reps:8}),
        {id:'previous-drops',movementId:'sideplank',name:'Side planks',metric:'drops',date:now-10000,drops:2}
      ]}));
      const hold='[data-log-id="sideplank"]';
      assert(at(hold).dataset.metric==='drops'&&at('#movementBest').textContent.includes('2 drops'),'Hold must use the fewest drops rather than older reps');
      set(hold,1.5);click('#endWorkout');
      assert(alerts.length===1&&read().stage==='move','Fractional hold drops should be rejected');
      set(hold,0);click('#endWorkout');
      assert(read().performanceLog.at(-1).drops===0,'A hold with zero drops must be saved');
      click('#progressBtn');
      assert(at('#progressContent').textContent.includes('0 drops'),'Hold drops missing from progress history');
      const data=await exportBackup();
      await open(null);click('#progressBtn');await imported(data,true);
      assert(read().performanceLog.some(row=>row.drops===0)&&read().performanceLog.some(row=>row.reps===8),'Backup lost a hold score or its legacy reps');
      click('#closeProgress');click('#recordsBtn');
      assert(at('#exerciseRecords').textContent.includes('Fewest drops')&&at('#exerciseRecords tbody tr').lastElementChild.textContent==='0','Records did not include the best hold score');
    });
    await test('Inchworm variations keep separate personal bests and session comparisons',async()=>{
      const plain=performance({id:'plain',movementId:'inchworm',name:'Inchworms',reps:21,weight:20});
      const workout=runningStage('RB',{current:{id:'inchworm'},preferences:{inchworm:3},performanceLog:[plain]});
      await open(workout);
      assert(at('#movementBest').textContent.includes('— reps'),'New variation inherited the plain inchworm best');
      const harder=performance({id:'harder',movementId:'inchworm',name:'Inchworms with push-up',reps:7,weight:5});
      await open({...workout,performanceLog:[plain,harder]});
      assert(at('#movementBest').textContent.includes('7 reps')&&!at('#movementBest').textContent.includes('5 lb'),'Bodyweight variation should keep reps while hiding historical weight');
      set('[data-log-id="inchworm"]',9);click('#endWorkout');click('#reviewCompletedWorkout');
      assert(at('#stage').textContent.includes('+2 reps'),'Summary compared different variations');
      click('#backToHome');click('#recordsBtn');
      const rows=[...doc.querySelectorAll('#exerciseRecords tbody tr')];
      assert(rows.length===2&&rows.some(row=>row.cells[0].textContent==='Inchworms'&&row.cells[1].textContent==='21')&&rows.some(row=>row.cells[0].textContent==='Inchworms with push-up'&&row.cells[1].textContent==='9'),'Records combined inchworm variations');
    });
    await test('Movement bank exclusions persist and guide automatic rotation',async()=>{
      await open(runningStage('RB'));
      click('#bankBtn');
      const movementIds=[...doc.querySelectorAll('[data-rotation-id]')].map(input=>input.dataset.rotationId);
      const excluded=movementIds.includes('pushups')?'pushups':movementIds[0];
      assert(movementIds.length>1&&excluded,'Movement bank rotation controls');
      set('[data-rotation-id="'+excluded+'"]',false);
      assert(read().rotationExclusions.includes(excluded),'Rotation exclusion was not saved');
      const manualChoice=doc.querySelector('.chooseMove[data-id="'+excluded+'"]');
      assert(manualChoice,'Excluded movement disappeared from manual choices');manualChoice.click();
      assert(read().current.id===excluded,'Excluded movement could not be selected manually');
      click('#endWorkout');click('#progressBtn');
      const saved=await exportBackup();
      assert(saved.settings.rotationExclusions.includes(excluded),'Rotation preference was omitted from backup');
      const included='handrelease';
      await open({place:'RB',rotationExclusions:movementIds.filter(id=>id!==included)});
      click('#startBtn');
      assert(read().current.id===included,'Automatic selection ignored rotation exclusions');
    });
    await test('Group PT warm-up timing, resume and leader handoff',async()=>{
      await open({place:'RB'});
      click('#startBtn');
      const {warmupEnd,sessionStarted}=read();
      assert(read().stage==='warmup'&&warmupEnd-sessionStarted===270000,'PT warm-up must start at 4:30');
      await open();
      assert(read().warmupEnd===warmupEnd,'Reload restarted the warm-up');
      const steps=[
        ['Walking knee taps',30],['Jogging in place',30],
        ['Side-to-side steps with arm circles',15],['Side-to-side steps with arm circles · Reverse direction',15],
        ['Jump rope',30],['High knees',30],['Calf raises with body hugs',30],
        ['Side-to-side neck rolls',30],['Jumping jacks',30],
        ['Wrist rolls',10],['Left ankle rolls',10],['Right ankle rolls',10]
      ];
      for(const [movement,seconds] of steps){
        await eventually(()=>at('#ptWarmupMovement').textContent===movement,'Missing warm-up step: '+movement);
        win.advance(seconds*1000);
      }
      await eventually(()=>at('#ptWarmupMovement').textContent==='Warm-up complete','Warm-up did not finish');
      assert(read().stage==='warmup','Workout started before the leader handoff');
      click('#skipWarmup');
      assert(read().stage==='move'&&at('#activeMovement')&&read().warmupEnd===0,'PT Skip warm-up did not open the first movement');
      await open({place:'SFH'});
      click('#startBtn');click('#warmupDone');
      assert(read().stage==='move'&&read().warmupEnd===0&&at('#activeMovement'),'PT warm-up shortcut did not open the first movement');
    });
    await test('Home warm-up follows the PT sequence before any self-directed time',async()=>{
      const setWarmupRemaining=async milliseconds=>{
        const saved=read();
        saved.warmupEnd=win.Date.now()+milliseconds;
        localStorage.setItem(keys[0],JSON.stringify(saved));
        await open();
      };
      await open({mode:'home',homeWarmup:5,homeRun:'no'});
      click('#startBtn');
      assert(read().warmupEnd-read().sessionStarted===300000&&at('#ptWarmupMovement').textContent==='Walking knee taps','Five-minute home warm-up did not begin with the PT sequence');
      await setWarmupRemaining(224000);
      assert(at('#ptWarmupMovement').textContent.endsWith('Reverse direction'),'Home warm-up did not follow the PT movement sequence');
      await setWarmupRemaining(30000);
      assert(at('#ptWarmupMovement').textContent==='Warm up on your own','Five-minute warm-up did not use its remaining 30 seconds for self warm-up');
      assert(at('#ptWarmupRemaining').textContent==='0:30 left in warm-up'&&at('#warmupDone').disabled,'Home warm-up skipped its selected remainder');
      await setWarmupRemaining(0);
      assert(at('#ptWarmupMovement').textContent==='Warm-up complete'&&!at('#warmupDone').disabled,'Five-minute home warm-up did not finish on time');
      click('#skipWarmup');
      assert(read().stage==='transition'&&at('#startNow')&&read().warmupEnd===0,'Home Skip warm-up did not start the workout');
      click('#startNow');
      assert(read().stage==='move','Home movement did not begin after the warm-up handoff');

      await open({mode:'home',homeWarmup:10,homeRun:'no'});
      click('#startBtn');
      await setWarmupRemaining(330000);
      assert(at('#ptWarmupMovement').textContent==='Warm up on your own','Ten-minute warm-up did not transition after the PT sequence');
      assert(at('#ptWarmupRemaining').textContent==='5:30 left in warm-up'&&at('#warmupDone').disabled,'Ten-minute warm-up did not preserve its 5:30 self-warm-up remainder');
      await open();
      assert(at('#ptWarmupMovement').textContent==='Warm up on your own'&&/^5:(2[0-9]|30) left in warm-up$/.test(at('#ptWarmupRemaining').textContent),'Reload did not preserve the self-warm-up phase');
      await setWarmupRemaining(0);
      assert(at('#ptWarmupMovement').textContent==='Warm-up complete'&&!at('#warmupDone').disabled,'Ten-minute home warm-up did not complete after its remainder');
      click('#warmupDone');
    });
    await test('PT cooldown runs five minutes of mobility then five of full-body stretches',async()=>{
      await open(runningStage('RB'));
      click('#endWorkout');click('#reviewCompletedWorkout');
      assert(at('#startPtCooldown')&&!at('#cooldownStretches'),'PT did not show the group cooldown');
      click('#startPtCooldown');
      const deadline=read().ptCooldownEnd;
      assert(Math.abs(deadline-win.Date.now()-600000)<1000,'PT cooldown must be ten minutes total');
      assert(at('#ptCooldownPhase').textContent==='Mobility'&&at('#ptCooldownCue').textContent==='Easy walk','Cooldown must start with mobility');
      win.advance(60000);
      await eventually(()=>at('#ptCooldownCue').textContent==='Ankle mobility rocks · Left','Missing original mobility cue');
      click('#closePtCooldown');
      assert(read().stage==='done'&&read().calendar.length===1,'Cooldown changed the completed workout');
      await open();
      click('#reviewCompletedWorkout');click('#startPtCooldown');
      assert(read().ptCooldownEnd===deadline,'Reload restarted the cooldown');
      win.advance(deadline-win.Date.now()-299800);
      await eventually(()=>at('#ptCooldownPhase').textContent==='Full-body stretching','Stretching did not start at the five-minute mark');
      assert(at('#ptCooldownCue').textContent==='Wall calf stretch · Left','Missing first stretch');
      win.advance(30000);
      await eventually(()=>at('#ptCooldownCue').textContent==='Wall calf stretch · Right','Stretch did not switch sides after 30 seconds');
      win.advance(deadline-win.Date.now()+200);
      await eventually(()=>at('#ptCooldownCue').textContent==='Cooldown complete','Cooldown did not finish at ten minutes');
      click('#closePtCooldown');
      assert(at('#workoutSaveStatus').textContent==='Session saved'&&read().calendar.length===1,'Cooldown duplicated or lost the workout');
    });
    await test('PT finisher is due from 6:48 a.m. through the existing 7:00 cutoff',async()=>{
      for(const [hour,minute,expected] of [[6,47,false],[6,48,true],[6,59,true],[7,0,false]]){
        await open(runningStage('RB',{stage:'transition',transitionTo:'move',transitionEnd:now+60000,transitionLength:15,finisher:false}));
        win.Date.prototype.getHours=()=>hour;win.Date.prototype.getMinutes=()=>minute;click('#startNow');
        assert(read().finisher===expected,`Finisher timing at ${hour}:${String(minute).padStart(2,'0')} was incorrect`);
      }
    });
    await test('SFH focus meeting and two-lap court and bar runs',async()=>{
      await open({place:'SFH'});set('#ptStation','court');click('#startBtn');assert(read().focusSlot===0,'Court assignment should not schedule a focus group');
      await open(runningStage('SFH',{ptStart:'court',stage:'run',run:'trackTempo2',focusSlot:0}));
      assert(at('#stage h2').textContent.includes('2 Laps')&&!at('#stage').textContent.includes('Focus lap'),'Court run should use two laps without focus directions');
      await open(runningStage('SFH',{ptStart:'bars',stage:'run',run:'trackProgressive2',focusSlot:0}));
      assert(at('#stage h2').textContent.includes('2 Laps')&&!at('#stage').textContent.includes('Focus lap'),'Bar run should use two laps without focus directions');
      const started=new Date(now);started.setHours(13,0,0,0);
      for(const station of ['court','bars']){
        await open(runningStage('SFH',{ptStart:station,sessionStarted:started.getTime(),stationMovementsSinceRun:0,round:0,activityCount:0}));
        for(let cycle=0;cycle<2;cycle++){
          click('#moveDone');assert(read().stage==='transition'&&read().transitionTo==='move'&&read().stationMovementsSinceRun===1,'First movement should lead to another movement at '+station);click('#startNow');
          click('#moveDone');assert(read().stage==='transition'&&read().transitionTo==='run'&&read().stationMovementsSinceRun===0&&at('#stage').textContent.includes('2 Laps'),'Second movement should lead to a two-lap run at '+station);click('#startNow');assert(read().stage==='run'&&!at('#stage').textContent.includes('Focus lap'),'Court/bar run cadence or focus settings');click('#runDone');assert(read().stage==='transition'&&read().transitionTo==='move','Run did not return to movement');click('#startNow');
        }
      }
      await open(runningStage('SFH',{ptStart:'annex',finisher:false,focusSlot:1}));pressNext('#moveDone');
      assert(at('#focusStatus').textContent.includes('2-minute')&&at('#ringNumber').textContent==='120','Other SFH stations should retain the focus meeting');pressNext('#focusDone');await open(runningStage('SFH',{ptStart:'annex',stage:'run',run:'trackTempo4'}));assert(at('#stage h2').textContent.includes('4 Laps')&&at('#stage').textContent.includes('Focus lap'),'Annex should retain its existing four-lap focus run');
    });
    await test('Partner QR and JSON download, scan capability, separate logging and completion cleanup',async()=>{
      await open({stage:'setup',pfraRecords:[pfraRecord()]});
      click('#profileQR');
      assert(at('canvas').width>100&&!at('[data-png]').disabled,'Profile QR did not render');
      click('[data-file]');click('[data-png]');
      await eventually(()=>downloads.length===2,'QR PNG download did not produce a file');
      const exported=JSON.parse(await downloads[0].blob.text());
      const png=downloads.find(file=>file.name.endsWith('.png')).blob;
      assert(png.type==='image/png'&&exported.pushups===37,'Profile downloads');
      click('.modal.open .close');click('#scanQR');
      files('.modal.open input',new win.File([png],'profile.png',{type:'image/png'}));
      await eventually(()=>!at('.modal.open input')||alerts.length,'Scanner did not respond');
      if(at('.modal.open input')){
        assert(/QR scanning unavailable|not supported|not implemented/i.test(alerts.at(-1)),alerts.at(-1));
        lines.push('SKIP  Native QR image decoding on this browser (JSON fallback exercised)');
        upload('.modal.open input',exported);
        await eventually(()=>!at('.modal.open input'),'JSON fallback did not close');
      }
      click('#clearPartner');
      await importPartner();
      click('#startBtn');click('#warmupDone');
      assert(at('[data-partner-id]')&&!['full','lower','cardio'].includes(read().current.group),'Partner injury filter or separate fields');
      click('#bankBtn');click('.chooseMove[data-id="pushups"]');
      set('[data-log-id]',11);set('[data-partner-id]',19);
      pressNext('#moveDone');
      assert(read().performanceLog.length===1&&read().performanceLog[0].reps===11,'Partner result entered the host log');
      const local=read();
      assert(!('partnerProfile' in local)&&!JSON.stringify(local).includes('"part":"knee"'),'Partner injury persisted');
      click('#endWorkout');
      assert(!('partnerSession' in read())&&at('#partnerStatus').textContent==='Individual workout','Profile remained after completion');
      click('#reviewCompletedWorkout');
      const button=[...doc.querySelectorAll('#stage button')].find(item=>item.textContent.includes('Generate partner results'));
      button.click();click('[data-file]');
      const transfer=JSON.parse(await downloads.at(-1).blob.text());
      assert(transfer.records[0].reps===19&&!JSON.stringify(transfer).includes('"part":"knee"'),'Partner results transfer');
      click('.modal.open .close');click('#progressBtn');
      const saved=await exportBackup();
      assert(saved.performanceLog.length===1&&!JSON.stringify(saved).includes('"part":"knee"'),'Partner data appeared in host backup');
      await open(null);await importPartner(transfer);await importPartner(transfer);
      assert(read().performanceLog.length===1&&read().performanceLog[0].reps===19,'Recipient results import and dedupe');
    });
    await test('Partner reset, reload guard, cancellation, and invalid transfer',async()=>{
      await open(null);await importPartner();click('#startBtn');
      await open();
      assert(at('#resumePaused').disabled&&at('#partnerStatus').textContent.includes('Reimport'),'Reload bypassed profile requirement');
      await importPartner();click('#resumePaused');
      assert(!at('#session').hidden,'Partner did not resume after reconnecting');
      click('#endWorkout');
      await open(null);await importPartner();click('#startBtn');await open();
      click('#newAfterPause');
      assert(!('partnerSession' in read())&&at('#partnerStatus').textContent==='Individual workout','Cancel left partner profile');
      await open(null);click('#scanQR');upload('.modal.open input',{...profile,pushups:'23'});
      await eventually(()=>alerts.length,'Invalid partner profile was not rejected');
      assert(at('#partnerStatus').textContent==='Individual workout','Invalid profile applied');
      click('.modal.open .close');await importPartner();click('#profileQR');click('#progressBtn');click('#hardResetBtn');await eventually(()=>!localStorage.getItem(keys[0]),'Hard reset did not clear local data');
      assert(at('#partnerStatus').textContent==='Individual workout'&&!at('.modal.open')&&!localStorage.getItem(keys[0]),'Reset left a profile or its dialog');
    });
    await test('Pause keeps remaining time and current entries through reload, then End saves and opens home',async()=>{
      await open(runningStage('RB',{
        mode:'home',homeRun:'no',moveEnd:0,sessionEnd:now+1200000,
        performanceLog:[performance()]
      }));
      assert(at('#appTopbar').hidden&&at('#homeHero').hidden&&at('#winterHome').hidden&&at('#homeTools').hidden,'Home header, challenge, or menu remained visible during the workout');
      set('[data-log-id="pushups"]',27);
      click('#pauseWorkout');
      const paused=read();
      assert(paused.pausedAt>0&&at('#session').hidden&&!at('#pausedWorkout').hidden,'Pause did not return to the home screen');
      assert(!at('#appTopbar').hidden&&!at('#homeHero').hidden&&!at('#winterHome').hidden&&!at('#homeTools').hidden,'Home screen did not return after pausing');
      assert(paused.performanceLog.length===1,'Pause logged the unfinished set');
      await open();
      assert(at('#session').hidden&&!at('#resumePaused').disabled&&!at('#newAfterPause').hidden,'The two paused workout choices disappeared after refresh');
      win.advance(600000);
      click('#resumePaused');
      const resumed=read();
      assert(resumed.pausedAt===0&&resumed.stage==='move'&&!at('#session').hidden,'Continue did not open the paused set');
      assert(Math.abs(resumed.moveEnd-win.Date.now()-(paused.moveEnd-paused.pausedAt))<1000,'The set timer ran during the pause');
      assert(Math.abs(resumed.sessionEnd-win.Date.now()-(paused.sessionEnd-paused.pausedAt))<1000,'The workout timer ran during the pause');
      assert(at('[data-log-id="pushups"]').value==='27'&&!at('[data-weight-id="pushups"]'),'Continue lost reps or restored a bodyweight weight field');
      click('#endWorkout');
      assert(at('#session').hidden&&read().completedHome,'End workout did not return home');
      assert(read().calendar.length===1&&read().performanceLog.some(row=>row.reps===27&&!('weight' in row)),'End workout lost progress or added a bodyweight load');
      await open();
      assert(at('#session').hidden&&!at('#completedWorkoutHome').hidden,'Refreshing did not stay home after completing a workout');
      click('#reviewCompletedWorkout');
      assert(at('#stage').textContent.includes('27 reps'),'Last workout did not show the saved set');
    });
    await test('Workout reset and new-workout choice preserve history while Hard reset clears the browser',async()=>{
      const exercise=runningStage('RB');
      const prior=now-60000,current=exercise.sessionStarted;
      await open({...exercise,measurements:[bodyRecord()],pfraRecords:[pfraRecord()],weeklyMilesGoal:5,
        calendar:[{id:prior,date:prior,mode:'pt',place:'RB'}],
        history:[{id:'old-move',movementId:'pushups',name:'Push-ups',group:'upper',date:prior,session:prior},
          {id:'reset-move',movementId:'pushups',name:'Push-ups',group:'upper',date:now,session:current}],
        performanceLog:[performance({session:prior}),performance({id:'reset-result',session:current,reps:42})],
        runLog:[{id:'old-run',date:prior,session:prior,miles:1,kind:'workout'},{id:'reset-run',date:now,session:current,miles:2,kind:'workout'}]
      });
      click('#resetBtn');
      assert(read().stage==='setup'&&at('#session').hidden,'Workout reset did not return home');
      assert(read().calendar.length===1&&read().measurements.length===1&&read().pfraRecords.length===1&&read().weeklyMilesGoal===5,'Workout reset erased prior data');
      assert([read().performanceLog,read().history,read().runLog].every(log=>log.length===1&&log[0].session===prior),'Workout reset did not discard only the current workout');
      click('#startBtn');click('#pauseWorkout');click('#newAfterPause');
      assert(read().stage==='setup'&&!at('#startBtn').hidden&&read().performanceLog.length===1,'Starting fresh did not open a clean setup');
      click('#progressBtn');click('#hardResetBtn');await eventually(()=>keys.every(key=>localStorage.getItem(key)===null),'Hard reset did not finish');
      assert(keys.every(key=>localStorage.getItem(key)===null)&&!at('#progressModal').classList.contains('open'),'Hard reset did not clear local Move Mix data');
    });
    await test('Weight-room selection, logging, pause and resume',async()=>{
      await open({place:'WR',mode:'pt'});
      set('[data-wod="circuit"]',true);set('[data-wod="bike"]',true);
      click('#startBtn');click('#warmupDone');set('[data-log-id="air_squat"]',8);click('#weightNext');
      assert(read().weightIndex===1&&read().performanceLog[0].reps===8,'Weight-room logging');
      click('#pauseWorkout');click('#resumePaused');
      assert(at('#stage h2').textContent==='Bike Intervals'&&read().weightIndex===1,'Weight room restarted on resume');
      set('[data-log-id="stationary_bike"]',36);click('#weightNext');
      assert(read().performanceLog[1].seconds===36&&read().stage==='done','Timed weight-room record');
    });
    await test('Structured Home plans enforce objectives, equipment mode and saved progress',async()=>{
      await open({mode:'home',homeRun:'no',trainingObjective:'strength',trainingMethod:'classic',trainingExperience:'beginner',homeEquipmentMode:'bodyweight'});
      click('#startBtn');
      const plan=read().homePlan;
      assert(plan&&plan.objective==='strength'&&plan.method==='classic'&&plan.items.length>0,'Strength plan was not built before the session');
      assert(plan.items.every(item=>!item.equipment),'Equipment-free plan included a gear-dependent exercise');
      assert(plan.note.includes('available resistance may limit'),'Strength plan promised results without sufficient resistance');
      await finishHomeWarmup();click('#startNow');
      const first=read().current.id;
      click('#pauseWorkout');await open();click('#resumePaused');
      assert(read().stage==='move'&&read().current.id===first&&read().homePlan.items.length===plan.items.length,'Saved Home plan did not resume reliably');
      click('#moveDone');
      assert(read().homePlan.index===1&&read().stage==='transition'&&read().transitionTo==='move','Home plan did not advance through its saved sequence');
      click('#endWorkout');
      await open({mode:'home',homeRun:'no',trainingObjective:'strength',trainingMethod:'classic',homeEquipmentMode:'equipment',gear:['Dumbbells']});
      click('#startBtn');
      assert(read().homePlan.items.every(item=>item.equipment==='Dumbbells'),'Equipment mode mixed in equipment-free exercises or unselected gear');
      click('#endWorkout');
      const oldPlan={version:1,objective:'growth',method:'classic',equipmentMode:'bodyweight',items:[{id:'pushups',level:1,reps:8,seconds:35,rest:60,set:1,variation:'Classic sets'}],index:0,completed:0,sinceRun:0,runEvery:99};await open({mode:'home',stage:'move',current:{id:'pushups'},homePlan:oldPlan,sessionStarted:now-1000,moveEnd:now+35000});assert(read().homePlan?.objective==='strength'&&read().stage==='move','Update did not preserve and map an active legacy Home plan');
      await open({mode:'home',homeRun:'no',trainingObjective:'strength',trainingMethod:'classic'});click('#startBtn');await finishHomeWarmup();click('#startNow');const neverId=read().current.id;click('#neverAgain');assert(read().homeNeverAgain.includes(neverId)&&at('#neverAgain').disabled,'Never again did not save a local home exclusion');click('#endWorkout');await open();click('#startBtn');assert(read().homePlan&&!read().homePlan.items.some(item=>item.id===neverId),'Never again movement returned to a later home plan');
    });
    await test('Assisted single-leg squat and Cossack Squat explain switching and side-to-side form',async()=>{
      await open(runningStage('RB',{current:{id:'assisted-single-squat'}}));
      const assisted=at('#stage .instructions').textContent;
      assert(assisted.includes('switch legs for the other half'),'Assisted single-leg squat omitted the halfway leg switch');
      await open(runningStage('RB',{current:{id:'cossack-squat'}}));
      const cossack=at('#stage .instructions').textContent;
      assert(cossack.includes('bend your right knee')&&cossack.includes('bend your left knee')&&cossack.includes('Alternate sides'),'Cossack Squat did not explain the alternating side sequence');
    });
    await test('Alternating Superman explains the opposite arm and leg sequence',async()=>{
      await open(runningStage('RB',{current:{id:'alternating-superman'}}));
      const instructions=at('#stage .instructions').textContent;
      assert(instructions.includes('left arm and right leg')&&instructions.includes('right arm and left leg')&&instructions.includes('switching sides one pair at a time'),'Alternating Superman instructions do not explain both pairings and the switch');
    });
    await test('Standard Home movement rest is 15 seconds',async()=>{
      await open({mode:'home',homeRun:'no',trainingObjective:'balanced',trainingMethod:'classic',homeEquipmentMode:'bodyweight'});
      click('#startBtn');
      const rests=read().homePlan.items.map(item=>item.rest);
      assert(rests.length>0&&rests.every(seconds=>seconds===15),'Standard balanced Home plan did not use 15-second movement rests');
    });
    await test('Exercise instructions explain Crazy 7s, static holds, and equipment setup',async()=>{
      await open();click('#exerciseLibraryBtn');
      const cardFor=name=>[...doc.querySelectorAll('#bankCards .exercise')].find(card=>card.textContent.includes(name));
      let card=cardFor('Crazy 7s');let instructions=card.querySelector('.instructions').textContent;
      assert(instructions.includes('left armpit')&&instructions.includes('lift your hips')&&instructions.includes('right knee')&&instructions.includes('Side switching'),'Crazy 7s omitted its described sequence or side switch');
      card=cardFor('Copenhagen planks');instructions=card.querySelector('.instructions').textContent;
      assert(instructions.includes('inner thigh')&&instructions.includes('timed hold')&&instructions.includes('Easier variation'),`Copenhagen plank did not distinguish its hold and supported setup: ${instructions}`);
      card=cardFor('Negative pull-ups');instructions=card.querySelector('.instructions').textContent;
      assert(instructions.includes('stable step')&&instructions.includes('lower your body slowly'),'Negative pull-up omitted its step-assisted starting position or lowering action');
      click('#closeModal');
    });
    await test('Home equipment selector is conditional and required in equipment mode',async()=>{
      await open({mode:'home',homeRun:'no',trainingObjective:'strength',trainingMethod:'classic',homeEquipmentMode:'bodyweight',gear:[]});
      assert(at('#gearChoices').hidden,'Equipment list appeared for an equipment-free Home workout');
      set('#homeEquipmentMode','equipment');
      assert(!at('#gearChoices').hidden,'Equipment list stayed hidden after selecting equipment mode');
      click('#startBtn');
      assert(alerts.at(-1)==='Choose at least one available equipment item, or switch to Equipment-free workout.','Missing gear did not get a specific selection prompt');
      assert(!alerts.at(-1).includes('injury selection'),'Missing gear was reported as an injury restriction');
      set('#homeEquipmentMode','bodyweight');
      assert(at('#gearChoices').hidden,'Equipment list stayed visible after switching to equipment-free');
      click('[data-mode="pt"]');
      assert(at('#gearChoices').hidden,'Equipment list appeared outside Home mode');
    });
    await test('Personal rest preference and Shorten rest save shorter local timing',async()=>{
      await open({mode:'home',restPreference:'standard'});
      click('#settingsBtn');
      assert(at('#restPreference').value==='standard','Preferences did not show the saved rest timing');
      set('#restPreference','longer');
      assert(read().restPreference==='longer','Rest preference did not save locally');
      click('#closePreferences');
      await open(runningStage('RB',{mode:'home',stage:'transition',transitionTo:'move',transitionLength:120,transitionEnd:win.Date.now()+120000,restPreference:'standard'}));
      const previousEnd=read().transitionEnd;
      click('#shortenRest');
      assert(read().restPreference==='shorter','Shorten rest did not save the shorter preference');
      assert(read().transitionEnd<previousEnd&&read().transitionEnd>Date.now(),'Shorten rest did not reduce the current rest deadline');
      assert(at('#shortenRest').textContent==='Shorter rests saved','Workout did not confirm shorter rests were saved');
    });
    await test('Home generator covers every objective and compatible training method',async()=>{
      const objectives=['balanced','strength','endurance','cardio','mobility','pfraRecovery'];
      for(const objective of objectives){
        await open({mode:'home',homeRun:'no',trainingObjective:objective,trainingMethod:'auto'});
        click('#startBtn');
        assert(read().homePlan?.objective===objective&&read().homePlan.items.length>0,'Objective generated no plan: '+objective);if(objective==='mobility')assert(read().homePlan.items.every(item=>item.pattern==='mobility'||item.pattern==='balance'),'Mobility plan included a non-mobility movement');if(objective==='cardio')assert(read().homePlan.items.every(item=>item.group==='cardio'||item.pattern==='locomotion'||item.pattern==='plyometrics'||item.cardioDemand==='high'),'Cardio plan included an unrelated movement');if(objective==='pfraRecovery'){const plan=read().homePlan,ids=plan.items.map(item=>item.id);assert(plan.method==='classic'&&plan.runPreference==='yes'&&plan.runEvery===3&&plan.note.includes('60-second easy jog')&&plan.note.includes('two smooth 10-second strides')&&plan.note.includes('fresh'),'PFRA tune-up run config mismatch: '+JSON.stringify({method:plan.method,runPreference:plan.runPreference,runEvery:plan.runEvery,note:plan.note}));assert(['shoulder-circle','wall-slides','dynamic-leg-swing','ankle-rock','handrelease','situps','highknees'].every(id=>ids.includes(id)),'PFRA tune-up omitted a movement rehearsal');assert(plan.items.every(item=>!item.equipment)&&plan.items.find(item=>item.id==='handrelease').reps<=3&&plan.items.find(item=>item.id==='situps').reps<=3,'PFRA tune-up was not equipment-free or light');}
      }
      await open({mode:'home',homeRun:'no',trainingObjective:'pfraRecovery',trainingMethod:'auto',homeEquipmentMode:'equipment',gear:['Dumbbells']});click('#startBtn');assert(read().homePlan?.items.every(item=>!item.equipment)&&read().homePlan.runPreference==='yes','PFRA tune-up did not keep its bodyweight exercises and running with equipment or no-run preferences selected');
      for(const [completed,id,label,detail] of [[3,'homeRecoveryJog','Easy jog · 60 seconds','conversational'],[6,'homeRecoveryStrides','Two relaxed strides · 10 seconds each','70–80% effort']]){const state=read();state.stage='run';state.mode='home';state.sessionStarted=now-60000;state.homePlan.completed=completed;state.homePlan.index=completed;state.homePlan.sinceRun=0;state.current={id:state.homePlan.items[completed].id};state.run=id;await open(state);assert(at('#stage h2').textContent===label&&at('#stage .desc').textContent.includes(detail),'PFRA run sequence was missing or out of order: '+id);}
      const methods=[['balanced','auto'],['balanced','classic'],['balanced','circuit'],['balanced','tempo'],['balanced','isometric'],['balanced','emom'],['endurance','amrap'],['balanced','interval'],['balanced','ladder'],['balanced','classicMix']];
      for(const [objective,method] of methods){
        await open({mode:'home',homeRun:'no',trainingObjective:objective,trainingMethod:method,trainingExperience:'intermediate'});
        click('#startBtn');
        if(method==='classicMix')assert(!read().homePlan,'Move Mix Classic did not preserve its existing generator');
        else assert(read().homePlan?.objective===objective&&read().homePlan.method!=='auto'&&read().homePlan.items.length>0,'Compatible method did not generate a plan: '+method);
      }
    });
    await test('Retired Home methods map to simpler saved choices',async()=>{
      for(const [retired,expected] of [['density','interval'],['plyometric','interval'],['antagonist','circuit'],['prepost','classic']]){await open({mode:'home',trainingMethod:retired});assert(read().trainingMethod===expected&&at('#trainingMethod').value===expected,'Saved '+retired+' preference was not mapped');}
    });
    await test('Home focus, selected gear, optional running, quiet and recovery',async()=>{
      await open({mode:'home',startCategory:'upper',homeMinutes:10,gear:['Dumbbells'],homeEquipmentMode:'equipment',homeRun:'optional',quiet:true});
      click('#startBtn');await finishHomeWarmup();click('#startNow');
      assert(read().current.group==='upper'&&!/Plyometrics/.test(read().current.kind),'Home focus or quiet filter');
      click('#bankBtn');assert(at('.chooseMove[data-id="dbrow"]')&&!at('.chooseMove[data-id="bandrow"]'),'Equipment choices');
      click('#closeModal');
      for(let i=0;i<3;i++){click('#moveDone');if(at('#startNow'))click('#startNow');}
      assert(read().stage==='run','Planned optional run interval did not appear');click('#skipHomeRun');
      assert(read().round===4,'Optional run cannot be skipped or advanced at the planned cadence');
      await open({mode:'home',startCategory:'lower',recovery:true,homeRun:'yes'});
      click('#startBtn');await finishHomeWarmup();click('#startNow');
      assert(read().current.group==='lower'&&!/Plyometrics/.test(read().current.kind),'Recovery workout should follow the chosen lower-body focus and avoid explosive work');
      pressNext('#moveDone');
      assert(read().stage==='move'&&read().homePlan.sinceRun===1,'Recovery workout should use planned recovery without a run interval');
      await open({mode:'home',homeRun:'no',homeWarmup:10});
      assert(at('#warmupSelect').value==='10','10-minute warm-up preference');click('#startBtn');await finishHomeWarmup();click('#startNow');
      const firstNoRunMove=read().current.id;
      click('#moveDone');
      const nextNoRunMove=read().current.id;
      assert(read().stage==='transition'&&read().transitionTo==='move'&&nextNoRunMove!==firstNoRunMove,'No-run workout did not use one transition to the next movement');
      assert(!at('#runDone')&&at('#stage').textContent.includes('Rest & transition')&&at('#stage').textContent.includes('How to perform')&&at('#stage').textContent.includes('UP NEXT:'),'Rest transition did not show the next movement instructions');
      assert(read().transitionLength===read().homePlan.items[1].rest&&read().round===1,'No-run workout added an extra rest interval or failed to advance the round');
      click('#startNow');
      assert(read().stage==='move'&&read().current.id===nextNoRunMove,'The single rest transition did not start the next movement');
    });
    await test('Home muscle focus targets a rotation and respects workout restrictions',async()=>{
      await open({mode:'home',homeRun:'no',startCategory:'lower',rotationExclusions:['pushups']});
      assert(at('#homeFocus').value==='all','Default home workout should be balanced');
      set('#homeFocus','chest');
      assert(at('#startAreaRow').hidden,'The starting category conflicted with the muscle focus');
      const chestMoves=['handrelease','widepush','plyopush','pikepush','burpee','archer_pushup','close_grip_pushup','incline_pushup','decline_pushup','slow_eccentric_pushup','pause_pushup','shoulder_tap_pushup','spiderman_pushup','pushup_t_rotation','pushup_downward_dog','pseudo_planche_pushup','assisted_one_arm_pushup','resistance_band_chest_press','resistance_band_chest_fly'];
      click('#startBtn');
      assert(at('#homeFocusSummary').textContent.includes('Chest'),'Warm-up did not confirm the selected focus');
      await finishHomeWarmup();click('#startNow');
      const first=read().current.id;
      assert(read().homePlan.items[0].primary.includes('chest'),'First exercise did not target the chosen muscle: '+first);
      await open();
      assert(read().homeFocus==='chest'&&read().current.id===first,'Reload lost the current muscle focus');
      pressNext('#moveDone');
      const second=read().current.id;
      assert(second!==first&&read().homePlan.items[1].primary.includes('chest'),'Next exercise did not vary the selected focus');
      pressNext('#moveDone');
      assert(!read().homePlan.items[2].primary.includes('chest'),'Targeted sets did not mix in a supporting movement');
      pressNext('#moveDone');
      assert(read().homePlan.items[3].primary.includes('chest'),'Workout did not return to the selected focus');
      click('#endWorkout');
      assert(at('#homeFocus').value==='all','A new workout kept the previous day’s focus');

      await open({mode:'home',homeRun:'no',injured:true,injuries:[{area:'arm',part:'shoulder'}]});
      set('#homeFocus','chest');click('#startBtn');
      assert(at('#homeFocusSummary').textContent.includes('balanced mix'),'No fallback message when the focus is restricted');
      assert(!['upper','full'].includes(read().current.group),'Muscle focus overrode an injury restriction');
    });
    await test('Typical weekly plan repeats, prompts today, and backs up',async()=>{
      await open({});
      click('#preferencesBtn');
      assert(at('#preferencesModal').classList.contains('open')&&at('#profileSetup').contains(at('#weeklyScheduleEditor'))&&at('#weeklyScheduleEditor')?.children.length===7,'Preferences did not open with the weekly editor');
      for(let day=0;day<7;day++){
        set(`[data-week-focus="${day}"]`,'chest');
        set(`[data-week-run="${day}"]`,'recovery');
      }
      click('#saveWeeklySchedule');
      assert(read().weeklySchedule.length===7&&read().weeklySchedule.every(day=>day.focus==='chest'&&day.runKind==='recovery'),'Weekly schedule did not save all seven days');
      click('#closePreferences');
      await open();
      assert(!at('#todayPlan').hidden&&at('#todayPlan').textContent.includes('Chest home workout')&&at('#todayPlan').textContent.includes('Recovery run'),'Today plan did not prompt from the recurring schedule');
      click('[data-use-plan="home"]');
      assert(read().mode==='home'&&at('#homeFocus').value==='chest'&&at('#todayPlan').hidden,'Continuing the home plan did not apply the focus');
      await open();
      click('[data-use-plan="run"]');
      assert(read().mode==='run'&&at('#runPlanKind').value==='recovery'&&at('#todayPlan').hidden,'Continuing the run plan did not apply its type');
      click('#progressBtn');
      const saved=await exportBackup();
      assert(saved.settings.weeklySchedule.every(day=>day.focus==='chest'&&day.runKind==='recovery'),'Backup omitted the recurring plan');
    });
    await test('Balanced home selection favors muscles with less work in the last seven days',async()=>{
      const history=Array.from({length:24},(_,index)=>({id:'recent-chest-'+index,movementId:'pushups',name:'Push-ups',group:'upper',date:Date.now()-index*3600000,session:Date.now()-index*3600000}));
      await open({mode:'home',homeFocus:'all',homeRun:'no',history});
      const random=win.Math.random;
      win.Math.random=()=>.02;
      click('#startBtn');
      win.Math.random=random;
      assert(!['pushups','handrelease','widepush','plyopush','benchpush'].includes(read().current?.id),'Balanced workout did not reduce weight for recently worked chest muscles');
      await open({mode:'home',homeFocus:'all',homeRun:'no'});
      win.Math.random=()=>.02;click('#startBtn');const baseline=read().current.id;
      const older=Array.from({length:24},(_,index)=>({id:'old-chest-'+index,movementId:'pushups',name:'Push-ups',group:'upper',date:Date.now()-8*86_400_000-index*3600000,session:Date.now()-8*86_400_000-index*3600000}));
      await open({mode:'home',homeFocus:'all',homeRun:'no',history:older});
      win.Math.random=()=>.02;click('#startBtn');const oldHistoryChoice=read().current.id;win.Math.random=random;
      assert(oldHistoryChoice===baseline,'Activity older than seven days affected Balanced home selection');
    });
    await test('Timed home block skips a new set under half time and preserves extensions',async()=>{
      await open(runningStage('RB',{mode:'home',homeRun:'no',moveEnd:0,sessionEnd:Date.now()+12000}));
      const originalSession=read().sessionStarted;
      assert(at('#homeGoalExtend')&&read().stage==='homeGoal'&&!read().moveEnd,'A new set started with under half its time remaining');
      await open();
      assert(at('#homeGoalExtend')&&read().stage==='homeGoal','Reload lost the time goal screen');
      assert([...at('#homeExtraMinutes').options].map(x=>x.value).join(',')==='5,10,15,20,25,30','Extension options');
      set('#homeExtraMinutes',15);
      click('#homeGoalExtend');
      assert(read().sessionStarted===originalSession&&read().homeMinutes===20,'Extension changed the session or saved workout length');
      assert(Math.abs(read().sessionEnd-win.Date.now()-900000)<1000,'Extension must add 15 minutes from the choice');
      click('#startNow');
      assert(read().stage==='move'&&!read().finisher,'The extension should start a regular set');
    });
    await test('Final home set is a shorter, harder finisher and its results survive refresh',async()=>{
      await open(runningStage('RB',{
        mode:'home',recovery:true,homeRun:'no',current:{id:'deadbug'},moveEnd:0,homePeakLevel:2,
        durations:{'100:deadbug':50},rotationExclusions:['bridge','hinge','snowangel'],
        sessionEnd:Date.now()+31000,performanceLog:[performance({movementId:'deadbug',reps:12})]
      }));
      assert(read().stage==='finisher'&&at('#activeMovement').textContent!==read().current.variants[0],'Finisher must use a harder available variation');
      const finisherId=read().current.id;
      assert(read().moveLength<=40&&at('#stage').textContent.includes('Focus on explosiveness'),'Finisher must be shorter and cue explosiveness');
      set(`[data-log-id="${finisherId}"]`,18);
      win.advance(read().sessionEnd-win.Date.now()+500);
      await wait(150);
      assert(read().stage==='finisher'&&!at('#moveStatus').textContent.startsWith('Set complete'),'The time goal cut off the final set');
      win.advance(read().moveEnd-win.Date.now()+100);
      await eventually(()=>at('#moveStatus').textContent.startsWith('Set complete'),'Finisher did not reach the end of its own timer');
      click('#moveDone');click('#homeGoalDone');
      assert(read().stage==='done','Home finisher did not finish the workout');
      await open();
      assert(at('#stage').textContent.includes('18 reps'),'Finisher results disappeared after refresh');
      click('#progressBtn');
      assert(at('#progressContent').textContent.includes('18 reps'),'Finisher results are missing from Performance history');
      click('#closeProgress');
      click('#backToHome');
      assert(at('#session').hidden&&!at('#modeSetup').hidden&&!at('#startBtn').disabled,'Back to home did not return to workout setup');
      assert(read().completedHome&&read().calendar.length===1&&read().performanceLog.some(row=>row.reps===18),'Back to home did not preserve the completed workout');
      assert(at('#appVersion').textContent==='Move Mix v2.0.39','The version was missing after returning home');
    });
    await test('Failed finisher saves preserve results for backup and retry',async()=>{
      await open(runningStage('RB',{mode:'home',stage:'finisher',finisher:true}));
      set('[data-log-id="pushups"]',17);
      const write=win.Storage.prototype.setItem;
      win.Storage.prototype.setItem=function(key,value){
        if(key===keys[0])throw new win.DOMException('Synthetic storage failure','QuotaExceededError');
        return write.call(this,key,value);
      };
      click('#moveDone');
      assert(read().stage==='finisher'&&read().performanceLog.length===0,'The storage failure fixture did not block the save');
      assert(at('#workoutSaveStatus')?.textContent==='Session not saved','The app claimed the failed save succeeded');
      assert(at('#stage').textContent.includes('17 reps'),'Unsaved results disappeared from the summary');
      assert(at('#updateBanner').hidden,'The app offered a reload with unsaved results');
      click('#backupWorkout');
      await eventually(()=>downloads.length,'No backup was downloaded for the failed save');
      const saved=JSON.parse(await downloads.at(-1).blob.text());
      assert(saved.performanceLog.length===1&&saved.performanceLog[0].reps===17&&saved.calendar.length===1,'Backup lost the unsaved finisher');
      win.Storage.prototype.setItem=write;
      click('#retryWorkoutSave');
      assert(at('#workoutSaveStatus').textContent==='Session saved','Retry did not confirm the save');
      await open();
      assert(read().calendar.length===1&&read().performanceLog.length===1&&at('#stage').textContent.includes('17 reps'),'Retry lost or duplicated results after refresh');
    });
    await test('Ending a finisher saves entered results and restores the completed summary',async()=>{
      await open(runningStage('RB',{mode:'home',stage:'finisher',finisher:true}));
      set('[data-log-id="pushups"]',21);
      click('#endWorkout');
      const saved=read();
      assert(saved.performanceLog.length===1&&saved.performanceLog[0].reps===21,'End workout discarded the entered result');
      await open({...saved,sessionLog:[]});
      click('#reviewCompletedWorkout');
      assert(at('#stage').textContent.includes('21 reps'),'Completed summary did not recover records from the performance log');
    });
    await test('Dedicated run warm-up keeps its five-minute sequence and saved plan',async()=>{
      await open({mode:'run'});
      set('#runPlanKind','tempo');
      set('#runPlanMiles',3,'input');
      click('#startBtn');
      const deadline=read().warmupEnd;
      assert(read().stage==='warmup'&&deadline-read().sessionStarted===300000,'Run did not start with a five-minute warm-up');
      assert(at('#runWarmupMovement').textContent==='Easy walk'&&!at('#actualRunMiles'),'Warm-up showed logging before the planned run');
      await open();
      assert(read().warmupEnd===deadline,'Reload restarted the run warm-up');
      for(const [elapsed,name] of [
        [60,'Easy jog'],[120,'High knees'],[150,'Jumping jacks'],[180,'Heel kicks'],
        [210,'Leg swings · Left'],[225,'Leg swings · Right'],[240,'Build toward your run pace']
      ]){
        win.advance(deadline-win.Date.now()-(300-elapsed)*1000+200);
        await eventually(()=>at('#runWarmupMovement').textContent===name,'Run warm-up did not cue '+name);
      }
      win.advance(deadline-win.Date.now()+200);
      await eventually(()=>at('#runWarmupMovement').textContent==='Warm-up complete','Run warm-up did not end at five minutes');
      click('#runWarmupDone');
      assert(read().stage==='plannedRun'&&read().runPlan.miles===3&&at('#stage h2').textContent==='Tempo run','Warm-up lost the selected run plan');
      assert(read().runLog.length===0&&read().sessionEnd===0,'Warm-up logged mileage or started the movement timer');
    });
    await test('Weekly mileage, PFRA run plan, movement timer, and cooldown',async()=>{
      const monday=new Date();
      monday.setHours(0,0,0,0);
      monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
      await open({pfraRecords:[pfraRecord()],goals:{runSeconds:920},runLog:[
        {id:'synthetic-last-week',date:+monday-1,session:+monday-1,miles:7,kind:'easy'}
      ]});
      const noon=new win.Date(win.Date.now());noon.setHours(12,0,0,0);win.advance(noon.getTime()-win.Date.now());
      click('#preferencesBtn');
      set('#weeklyMilesGoal',3);click('#saveWeeklyMiles');
      assert(at('#weeklyMilesProgress').textContent.includes('0 mi of 3 mi'),'Prior week miles counted toward this week');
      click('#closePreferences');
      click('[data-mode="run"]');set('#runPlanKind','long');set('#runPlanMiles',4,'input');set('#runPlanMinutes',5);
      assert(at('#runPlanPace').textContent.includes('10:53 / mile'),'Long run pace did not use the PFRA and goal baseline');
      click('#startBtn');click('#runWarmupDone');
      assert(read().stage==='plannedRun','Run plan did not open');
      await open();
      const resumedNoon=new win.Date(win.Date.now());resumedNoon.setHours(12,0,0,0);win.advance(resumedNoon.getTime()-win.Date.now());
      assert(at('#stage h2').textContent==='Long run','Refresh lost the active run plan');
      set('#actualRunMiles',2.25);set('#actualRunMinutes',23);set('#actualRunSeconds',10);click('#plannedRunDone');
      assert(read().stage==='move'&&Math.abs(read().sessionEnd-win.Date.now()-300000)<1000,'Movement timer did not start after the run');
      assert(read().runLog.at(-1).miles===2.25,'Logged planned miles instead of actual miles');
      assert(read().runLog.at(-1).seconds===1390,'Optional actual run time was not saved');
      win.advance(300000);
      await eventually(()=>at('#moveDone').textContent==='Finish movement block','A finished set must offer to end the movement block at the goal');
      click('#moveDone');
      assert(read().stage==='done'&&at('#sessionRunMiles').textContent.includes('2.25 mi of 3 mi'),'Weekly total did not include the run: '+JSON.stringify({summary:at('#sessionRunMiles')?.textContent,runLog:read().runLog,goal:read().weeklyMilesGoal,now:win.Date.now()}));
      assert(at('#cooldownStretches li:first-child').textContent.includes('Calves')&&at('#cooldownStretches li:first-child').textContent.includes('30 sec'),'Cooldown did not prioritize the most used muscle');
      const pulses=[];
      win.fetch=()=>{throw Error('Unexpected network request');};
      Object.defineProperty(win.navigator,'vibrate',{configurable:true,value:duration=>pulses.push(duration)});
      click('[data-stretch-timer]');
      assert(at('#stretchTimerModal.open')&&at('#stretchTimerTitle').textContent&&at('#stretchSeconds').value==='30','Stretch timer should show the selected stretch and suggested time');
      set('#stretchSeconds',15);click('#startStretchTimer');
      assert(at('#ringNumber').textContent==='15','Stretch clock did not use the selected time');
      for(const elapsed of [12300,1000,1000]){
        win.advance(elapsed);
        await wait(140);
      }
      win.advance(1000);
      await eventually(()=>at('#stretchTimerStatus').textContent==='Stretch complete','Stretch timer did not finish');
      assert(pulses.length===3,'Stretch countdown did not send one cue per second');
      click('#closeStretchTimer');
      assert(!at('#stretchTimerModal.open')&&read().calendar.length===1,'Stretch changed workout results');
      click('#progressBtn');const saved=await exportBackup();
      assert(saved.runLog.length===2&&saved.settings.weeklyMilesGoal===3,'Run history or mileage goal missing from backup');
      await open(null);click('#progressBtn');await imported(saved,true);await imported(saved,true);
      assert(read().runLog.length===2&&read().weeklyMilesGoal===3&&read().runLog.at(-1).seconds===1390,'Restoring mileage lost entries or run time, or counted them twice');
    });
    await test('Run movement block starts a final set when at least half fits',async()=>{
      await open(runningStage('RB',{mode:'run',moveEnd:0,sessionEnd:Date.now()+22000}));
      assert(read().stage==='finisher'&&at('#moveDone').textContent==='Finisher complete','Run did not reserve a finisher');
      win.advance(read().moveEnd-win.Date.now()+100);
      await eventually(()=>at('#moveStatus').textContent.startsWith('Set complete'),'Run finisher was cut short');
      click('#moveDone');
      assert(read().stage==='done'&&read().calendar.length===1,'Run finisher did not save the workout');
      await open(runningStage('RB',{mode:'run',moveEnd:0,sessionEnd:Date.now()+12000}));
      assert(read().stage==='done'&&!at('#activeMovement'),'Run started a set with less than half its time remaining');
    });
    await test('Workout runs log actual miles and skipped runs do not count',async()=>{
      await open(runningStage('SFH',{stage:'run',run:'trackTempo2'}));
      set('#actualRunMiles',.8);click('#runDone');
      assert(read().runLog.length===1&&read().runLog[0].miles===.8,'PT run did not log its actual distance');
      assert(read().workoutActivity.runs===1,'PT run was missing from workout balance');
      await open(runningStage('RB',{mode:'home',stage:'run',homeRun:'optional',sessionEnd:now+1200000}));
      set('#actualRunMiles',.6);click('#skipHomeRun');
      assert(read().runLog.length===0,'Skipped run counted toward mileage');
      assert(read().workoutActivity.runs===0,'Skipped run counted toward workout balance');
    });
    await test('Injury exclusion and safe run transition',async()=>{
      await open(runningStage('SFH',{stage:'run',injured:true,injuries:[{area:'leg',part:'ankle'}]}));
      assert(at('#stage h2').textContent==='Recovery / No running','Injury did not block run');
      await open({injured:true,injuries:[{area:'neck',part:'all'}]});click('#startBtn');
      assert(alerts.some(message=>message.includes('No movements')),'Neck restriction allowed workout');
    });
    await test('Records derive all bests and 25 medallions from local history',async()=>{
      const monday=new Date(now);
      monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
      monday.setHours(0,0,0,0);
      const earlierWeek=+monday-1000;
      await open({
        calendar:[{id:earlierWeek,date:earlierWeek,mode:'pt',place:'RB'},{id:now-400,date:now,mode:'run',place:'RB'}],
        pfraRecords:[
          pfraRecord({id:'pfra-first',date:now-3000,runSeconds:960,score:88}),
          pfraRecord({id:'pfra-fastest',date:now-2000,runSeconds:899,pushups:42,score:91}),
          pfraRecord({id:'pfra-highest',date:now-1000,runSeconds:915,situps:51,score:95})
        ],
        performanceLog:[
          performance({id:'set-reps',reps:24,weight:5,date:now-3000}),
          performance({id:'set-load',reps:10,weight:30,date:now-2000}),
          {id:'set-bike',movementId:'stationary_bike',name:'Stationary bike',metric:'seconds',seconds:70,date:now-1000}
        ],
        runLog:[
          {id:'run-a',date:now,session:now-1000,miles:2,kind:'long',seconds:1300},
          {id:'run-b',date:now,session:now-1000,miles:2,kind:'easy',seconds:1190},
          {id:'run-c',date:earlierWeek,session:earlierWeek,miles:2.5,kind:'easy'}
        ]
      });
      click('#recordsBtn');
      const pfra=at('#pfraRecords').textContent;
      assert(['95','14:59','42','51'].every(value=>pfra.includes(value)),'PFRA personal bests missing');
      assert(at('#runRecords').textContent.includes('2.5 mi')&&at('#runRecords').textContent.includes('4 mi'),'Distance and weekly mileage bests');
      assert(at('#runRecords tbody').textContent.includes('19:50')&&at('#runRecords tbody tr:last-child')===at('#runRecords tbody tr:first-child'),'Fastest recorded time by distance');
      assert(at('#exerciseRecords').textContent.includes('24')&&at('#exerciseRecords').textContent.includes('30 lb')&&at('#exerciseRecords').textContent.includes('1:10'),'Exercise records missing');
      click('#medallionsTab');
      assert(doc.querySelectorAll('.medallion-grid li').length===25,'Expected exactly 25 medallions');
      assert(at('#medallionCount').textContent.includes('10 of 25'),'Incorrect unlocks from existing workout, run and PFRA records');
      await open();click('#recordsBtn');click('#medallionsTab');
      assert(at('#medallionCount').textContent.includes('10 of 25'),'Earned medallions did not survive refresh');

      await open(runningStage('RB'));
      click('#endWorkout');click('#reviewCompletedWorkout');
      assert(at('#newWorkoutMedallions').textContent.includes('First Workout'),'New medallion was not shown on the completed workout');
      click('#workoutRecords');
      assert(at('#medallionCount').textContent.includes('1 of 25'),'Workout summary did not open earned medallions');
    });
    await test('Backups omit unfinished workout and injury data, and stale tabs protect newer saves',async()=>{
      await open(runningStage('RB',{injured:true,injuries:[{area:'arm',part:'wrist'}],current:{id:'deadbug'}}));
      set('[data-log-id]',15);click('#moveDone');click('#progressBtn');
      const active=await exportBackup();
      assert(active.performanceLog.length===0&&active.history.length===0&&!JSON.stringify(active).includes('wrist'),'Unfinished workout or injury data exported');
      click('#closeProgress');click('#endWorkout');click('#progressBtn');
      const finished=await exportBackup();
      assert(finished.performanceLog.length===1&&finished.history.length===1&&finished.calendar.length===1,'Completed session did not enter backup');
      localStorage.setItem(keys[0],JSON.stringify({...read(),measurements:[bodyRecord()]}));
      await imported(backup({measurements:[bodyRecord({weight:162,updatedAt:now})]}),false);
      assert(read().measurements[0].weight===161&&at('#storageStatus').textContent.includes('Another Move Mix tab'),'Stale tab overwrote newer data');
    });
    await test('Calendar goals can be planned, edited, checked off, and restored',async()=>{
      const today=new Date(now);
      const dayString=date=>[String(date.getFullYear()),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
      await open({calendar:[{id:now-1000,date:now,mode:'home',place:'RB'}]});
      click('#progressBtn');
      const todayCell='[data-calendar-day="'+dayString(today)+'"]';
      assert(at(todayCell).querySelector('.workout-dot')&&at('.calendar-detail').textContent.includes('At-home workout'),'Completed workout is missing from the calendar');
      const initialWidth=frame.style.width;
      try{
        frame.style.width='320px';
        const calendar=at('#trainingCalendar');
        const overflow=[...calendar.querySelectorAll('*')].filter(node=>node.scrollWidth>node.clientWidth+1)
          .map(node=>[node.id||node.className||node.tagName,node.scrollWidth,node.clientWidth]);
        assert(calendar.scrollWidth<=calendar.clientWidth+1,'Calendar overflowed at phone width '+JSON.stringify([calendar.scrollWidth,calendar.clientWidth,overflow]));
      }finally{
        frame.style.width=initialWidth;
      }
      const month=at('#calendarMonth').textContent;
      click('#calendarNext');
      assert(at('#calendarMonth').textContent!==month,'Calendar did not navigate to the next month');
      set('#calendarGoalTitle','Run easy for 20 minutes');
      click('#calendarGoalForm [type=submit]');
      click('[data-calendar-edit]');
      set('#calendarGoalTitle','Run easy for 25 minutes');
      click('#calendarGoalForm [type=submit]');
      click('.calendar-goal input');
      assert(read().calendarGoals.length===1&&read().calendarGoals[0].done&&at('[aria-pressed="true"][data-calendar-day] .done-dot'),'Goal completion failed');
      const storedDay=read().calendarGoals[0].day;
      const saved=await exportBackup();
      assert(saved.calendarGoals[0].title==='Run easy for 25 minutes','Edited calendar goal was missing from the backup');
      await open(null);click('#progressBtn');await imported(saved,true);
      click('#calendarNext');click('[data-calendar-day="'+storedDay+'"]');
      assert(at('.calendar-goal input').checked&&at('.calendar-goal').textContent.includes('25 minutes'),'Restored goal disappeared');
      click('[data-calendar-delete]');
      await imported(saved,true);
      assert(read().calendarGoals[0].deleted&&!at('.calendar-goal'),'An older backup restored a removed calendar goal');
    });
    await test('Workout charts include historical logs and avoid double-counting cardio and strength',async()=>{
      const first=now-6000,second=now-4000,old=now-40*86400000;
      const movement=(id,group,session,date)=>({id:'history-'+id,movementId:id,name:id,group,session,date});
      await open({
        calendar:[
          {id:first,date:now-5000,mode:'home',place:'RB',activity:{runs:2,circuits:[]}},
          {id:second,date:now-3000,mode:'pt',place:'WR',activity:{runs:0,circuits:['upper']}},
          {id:old,date:old,mode:'home',place:'RB'}
        ],
        history:[movement('pushups','upper',first,first),movement('calfraise','lower',first,first),
          movement('sideplank','core',first,first),movement('jumpjack','cardio',old,old)],
        performanceLog:[performance({id:'recorded-pushups',session:first,date:first}),
          performance({id:'recorded-row',session:second,date:second,movementId:'dumbbell_row',name:'Dumbbell rows',reps:8})],
        runLog:[{id:'logged-run',date:first,session:first,miles:1,kind:'workout'}]
      });
      click('#progressBtn');
      const mixes=()=>[...doc.querySelectorAll('#workoutBalance .balance-card')];
      const counts=card=>[...card.querySelectorAll('.balance-legend strong')].map(node=>Number(node.textContent.split(' · ')[0]));
      const initialWidth=frame.style.width;
      try{
        frame.style.width='320px';
        const charts=at('#workoutBalance');
        assert(charts.scrollWidth<=charts.clientWidth+1,'Workout charts overflowed at phone width');
      }finally{frame.style.width=initialWidth;}
      assert(mixes().length===2&&counts(mixes()[0]).join(',')==='2,5','Cardio or strength double-counted a logged result');
      assert(counts(mixes()[1]).join(',')==='1,0,1,1,2,0','Strength muscle regions are incorrect');
      set('#balancePeriod','all');
      assert(counts(mixes()[0]).join(',')==='3,5','All time did not include an older exercise');
      const saved=await exportBackup();
      assert(saved.calendar[0].id===first&&saved.calendar[1].activity.circuits[0]==='upper','Workout mix data was not backed up');
    });
    await test('Both PFRA tracks, heart rate zones, nutrition, measurements and goals',async()=>{
      await open(legacy);click('#splitOpen');
      assert(at('#splitResults').textContent.includes('320.7 m'),'322 m finish segment');
      set('#splitTrack',400,'input');
      assert(at('#splitResults').textContent.includes('18.7 m')&&at('#splitResults tr:last-child td:last-child').textContent==='15:00','400 m splits and cumulative goal');
      click('#splitClose');click('#nutritionBtn');
      assert(at('#nutResults').textContent.includes('117–161 g/day'),'Nutrition protein or prefill');
      set('#nutGoal','endurance','input');assert(read().nutritionGoal==='endurance','Nutrition preference');
      click('#closeNutrition');click('#progressBtn');
      assert(at('#progressContent').textContent.includes('Training calendar'),'Calendar view');
      set('#measureHeight',71);set('#measureWeight',170);set('#measureWaist',32);click('#saveMeasure');
      assert(read().measurements.length===2,'Measurement form');
      set('#pfraMinutes',16);set('#pfraSeconds',10);set('#pfraPushups',40);set('#pfraSitups',45);click('#savePFRA');
      assert(read().pfraRecords.length===2,'PFRA form');
      set('#goalType','runSeconds');set('#goalTarget',910);click('#goalSave');
      assert(read().goals.runSeconds===910,'Personal goal form');
      await open(runningStage('RB',{finisher:false,sessionStarted:now-1510000}));
      click('#moveDone');click('#hrReady');win.advance(15100);
      await eventually(()=>!at('#hrEntry').hidden,'Heart rate countdown');
      set('#checkAge',22);set('#hrBeats',35);click('#hrCalc');
      assert(at('#hrOutput').textContent.includes('140 bpm')&&at('#hrOutput').textContent.includes('Zone 3'),'Heart rate estimate and zone');
      click('#hrContinue');assert(at('#startNow'),'Heart rate flow did not resume');
    });
    await test('Version manifest requests and active workout update protection',async()=>{
      await open(runningStage('RB'));
      await eventually(()=>win.performance.getEntriesByType('resource').some(entry=>entry.name.endsWith('/version.json')),'Version manifest was not requested');
      await eventually(()=>win.performance.getEntriesByType('resource').filter(entry=>entry.name.endsWith('/version.json')).some(entry=>entry.responseEnd>0),'Automatic update check did not finish');
      const priorChecks=win.performance.getEntriesByType('resource').filter(entry=>entry.name.endsWith('/version.json')).length;
      click('#appVersion');
      await eventually(()=>at('#updateCheckStatus').textContent.includes('2.99.0 is available'),'Manual version check did not report the newer version');
      assert(win.performance.getEntriesByType('resource').filter(entry=>entry.name.endsWith('/version.json')).length>priorChecks,'Manual update check was blocked by the automatic check cooldown');
      const requests=win.performance.getEntriesByType('resource');
      assert(requests.some(entry=>new URL(entry.name).pathname.endsWith('/version.json'))&&requests.every(entry=>{const url=new URL(entry.name);return url.origin===location.origin&&!url.search&&(/\/version\.json$/.test(url.pathname)||/\/assets\/guide-[a-z]+\.png$/.test(url.pathname));}),'Unexpected app request or private URL');
      assert(at('#updateBanner').hidden,'Update offered during an active workout');
      const href=win.location.href;click('#updateNow');
      assert(win.location.href===href&&read().stage==='move','Update interrupted active workout');
      assert(doc.documentElement.scrollWidth<=frame.clientWidth+1,'Horizontal viewport overflow');
      click('#endWorkout');
      if(at('#closeWhatsNew'))click('#closeWhatsNew');
      await open();
      await eventually(()=>at('#updateMessage').textContent.includes('2.99.0'),`Newer version check did not finish after the workout (dialog=${at('#ptDialog').open}, bannerHidden=${at('#updateBanner').hidden}, stage=${read().stage})`);
      if(at('#updateMessage').textContent.includes('2.99.0')){
        assert(!at('#updateBanner').hidden,`Update was not offered after completion (dialog=${at('#ptDialog').open}, cooldown=${at('#ptCooldownModal').classList.contains('open')}, stretch=${at('#stretchTimerModal').classList.contains('open')}, paused=${read().pausedAt}, stage=${read().stage}, status=${at('#workoutSaveStatus')?.textContent})`);
        const loaded=new Promise(resolve=>{frame.onload=resolve;});
        click('#updateNow');
        await loaded;
        assert(read().stage==='done'&&read().calendar.length===1,'Installing update lost workout history');
      }else lines.push('SKIP  Newer manifest and refresh path (run the Python test runner)');
    });
  }finally{
    frame.removeAttribute('src');
    keys.forEach(key=>localStorage.removeItem(key));
    document.cookie='moveMixTest=; Max-Age=0; Path=/; SameSite=Lax';
    result.textContent=lines.join('\n')+'\nComplete.';
    result.dataset.complete='true';
    if(location.search==='?runner=1')await fetch('/tests/result',{method:'POST',body:result.textContent});
  }
}
run().catch(error=>{result.textContent+='\n'+error.message;});
