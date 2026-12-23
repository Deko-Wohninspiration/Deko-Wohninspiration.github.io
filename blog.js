const $=s=>document.querySelector(s), main=$('main'), dialog=$('dialog'), input=$('input')
const title=document.title, key='deko-ideen-v1', saved=new Set()
try{for(const id of JSON.parse(localStorage.getItem(key)||'[]'))if(posts.some(p=>p.id===id))saved.add(id)}catch{}
let hero=0, filter='Alle', timer
const route=()=>location.hash.slice(1)||'start'
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
function mark(p){
 const on=saved.has(p.id)
 return '<button class="save" data-save="'+p.id+'" aria-pressed="'+on+'" aria-label="'+p.title+' '+(on?'entfernen':'merken')+'">'+icon('mark')+'</button>'
}
const photo=p=>'<img src="'+p.image+'" alt="'+p.alt+'">'
const back='<a class="back" href="#start">'+icon('arrow')+' Startseite</a>'
const pages={
 ueber:['Über uns','Deko Ideen ist ein deutschsprachiges Wohnmagazin für alle, die gern mit Farben, Licht und Materialien experimentieren. Unsere Einrichtungsideen beginnen mit einer Alltagssituation. Wo steht die Tasse beim Lesen? Wie bleibt auf dem Flur Platz für die Einkaufstasche?</p><p>Die Räume sind mit künstlicher Intelligenz gestaltete Wohnbeispiele. Sie zeigen mögliche Kombinationen. Probiere deine Lieblingsidee mit den Dingen aus, die du schon besitzt.'],
 kontakt:['Kontakt','Schreib uns deine Frage oder deinen Vorschlag für ein Wohnthema an <a href="mailto:contact@carolynadamsulo-creator.github.io">contact@carolynadamsulo-creator.github.io</a>.'],
 datenschutz:['Datenschutz','Die Merkliste speichert die Kennungen ausgewählter Artikel in deinem Browser auf diesem Gerät. Entferne einzelne Einträge über das Lesezeichen oder lösche die Website-Daten in deinem Browser. Wenn dein Browser das Speichern blockiert, bleibt die Liste nur bis zum Neuladen erhalten.</p><p>Die Suche läuft auf deinem Gerät. Diese Seite verwendet keine externen Schriftarten oder Analysedienste. Beim Öffnen eines E-Mail-Links startet dein E-Mail-Programm.']
}
function feature(){
 const p=posts[hero]
 $('.hero').innerHTML='<a href="#'+p.id+'" class="cover">'+photo(p)+'</a><div class="copy"><span class="label">Im Fokus · '+p.room+'</span><h1>'+p.title+'</h1><p>'+p.lead+'</p><a class="pill" href="#'+p.id+'">Artikel lesen '+icon('arrow')+'</a><div class="steps"><div class="controls"><button class="prev" data-move="-1" aria-label="Vorheriger Beitrag">'+icon('arrow')+'</button><button data-move="1" aria-label="Nächster Beitrag">'+icon('arrow')+'</button></div><small>0'+(hero+1)+'</small><span class="track"><i style="width:'+((hero+1)*100/posts.length)+'%"></i></span><small>09</small></div></div>'
}
const groups=['Alle','Wohnen','Küche & Essen','Schlafen','Bad & Flur','Balkon']
function gallery(){
 const home=route()==='start', list=route()==='merkliste'
 const rows=posts.filter((p,i)=>list?saved.has(p.id):filter==='Alle'?(!home||i!==hero):p.group===filter)
 $('#gallery').innerHTML='<div class="row"><h2>'+(list?'Meine Merkliste':home?'Weitere Wohnideen':'Alle Wohnideen')+'</h2>'+(list?'':'<div class="filter">'+groups.map(g=>'<button class="'+(g===filter?'on':'')+'" data-group="'+g+'" aria-pressed="'+(g===filter)+'">'+g+'</button>').join('')+'</div>')+'</div><div class="grid">'+rows.map(p=>'<div class="card"><a href="#'+p.id+'">'+photo(p)+'<span class="label">'+p.room+'</span><h3>'+p.title+'</h3></a>'+mark(p)+'</div>').join('')+'</div>'+(rows.length?'':'<p class="empty">Mit dem Lesezeichen speicherst du deine Lieblingsartikel hier. <a href="#ideen">Wohnideen entdecken</a></p>')
}
function render(){
 const id=route(), p=posts.find(p=>p.id===id), page=Object.hasOwnProperty.call(pages,id)&&pages[id]
 document.title=p?p.title+' | Deko Ideen':page?page[0]+' | Deko Ideen':title
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+(p?'ideen':id)))
 $('#count').textContent=saved.size
 if(p){
 const next=posts[(posts.indexOf(p)+1)%posts.length]
 main.innerHTML='<article class="article"><div class="row">'+back+mark(p)+'</div><span class="label">'+p.room+'</span><h1>'+p.title+'</h1><small>'+new Date(p.date).toLocaleDateString('de-DE',{dateStyle:'long'})+' · '+Math.ceil(p.content.replace(/<[^>]+>/g,' ').trim().split(/\s+/).length/220)+' Min. Lesezeit</small>'+photo(p)+p.content+'<a class="pill" href="#'+next.id+'">Weiterlesen · '+next.room+icon('arrow')+'</a></article>'
 }else if(page)main.innerHTML='<section class="page">'+back+'<h1>'+page[0]+'</h1><p>'+page[1]+'</p></section>'
 else if(['start','ideen','merkliste'].includes(id)){
 main.innerHTML=(id==='start'?'<section class="hero" aria-label="Ausgewählte Artikel" aria-live="polite"></section>':back)+'<section id="gallery"></section>'
 if(id==='start')feature()
 gallery()
 }else main.innerHTML=back+'<h1>Beitrag nicht gefunden</h1>'
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {save,move,group}=b.dataset
 if(move){hero=(hero+Number(move)+posts.length)%posts.length;feature();gallery();$('[data-move="'+move+'"]').focus({preventScroll:true})}
 if(group){filter=group;gallery();$('[data-group="'+group+'"]').focus({preventScroll:true})}
 if(save){
 saved.has(save)?saved.delete(save):saved.add(save)
 let msg=saved.has(save)?'In der Merkliste gespeichert':'Aus der Merkliste entfernt'
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{msg+=' (nur für diese Sitzung)'}
 $('#status').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#status').textContent='',2300)
 $('#count').textContent=saved.size
 if(route()==='merkliste')gallery()
 else{b.outerHTML=mark(posts.find(p=>p.id===save));$('[data-save="'+save+'"]').focus({preventScroll:true})}
 }
})
function search(){
 const q=input.value.trim().toLowerCase()
 $('#results').innerHTML=posts.filter(p=>[p.title,p.room,p.excerpt,p.content.replace(/<[^>]*>/g,' ')].join(' ').toLowerCase().includes(q)).map(p=>'<a href="#'+p.id+'">'+photo(p)+p.title+'</a>').join('')||'Keine passenden Beiträge gefunden.'
}
$('#search').onclick=()=>{input.value='';search();dialog.showModal();input.focus()}
input.oninput=search
dialog.onclick=e=>{if(e.target.closest('a')||e.target===dialog)dialog.close()}
window.onhashchange=()=>{filter='Alle';render();window.scrollTo(0,0)}
render()