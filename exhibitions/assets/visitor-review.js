export async function visitorPanel(root,{rpc, desk, showError}) {
  const section = document.createElement('section');
  const text = (tag,value,parent=section) => {
    const node=document.createElement(tag);node.textContent=value;parent.append(node);return node;
  };
  const button = (parent,title,run) => {
    const node=text('button',title,parent);node.type='button';node.className='btn light-btn';
    node.onclick=async()=>{node.disabled=true;try{await run();}catch(error){showError(error.message);}finally{node.disabled=false;}};
  };
  const report=await rpc('visit_report');
  if(!desk && !report.length)return;
  root.append(section);
  text('h2','Exhibition visits');
  const names={show_page:'Show page',artwork_page:'Artwork page',walk_start:'Started the walk',room_auto:'Room reached on autoplay',
    room_manual:'Room reached manually',artwork_selected:'Selected a painting',artwork_detail:'Opened a detail',enquiry_click:'Tapped an enquiry',book_signed:'Signed the book'};
  for(const show of new Set(report.map(row=>row.exhibition))){
    text('h3',show);const list=text('ul','');
    for(const row of report.filter(r=>r.exhibition===show))text('li',(names[row.event] || row.event)+(row.target?' · '+row.target:'')+' — '+row.total,list);
  }
  if(!report.length)text('p','No visits have been recorded yet.');
  if(!desk)return;
  text('h2','Visitor book entries');const queue=text('div','');let skip=0;
  async function refresh(){
    const entries=await rpc('book_queue',{skip_rows:skip});queue.replaceChildren();
    if(!entries.length)text('p','There are no entries on this page.',queue);
    for(const item of entries){
      const card=text('article','',queue);card.className='ex-record';
      const visibility = !item.may_publish ? 'Private' : {published:'Public',hidden:'Removed',pending:'Earlier entry awaiting review'}[item.decision];
      text('h3',item.credit,card);text('p',[item.exhibition,item.work,visibility].filter(Boolean).join(' · '),card);
      if(item.comment)text('p',item.comment,card);
      const decide=async publish=>{await rpc('book_decide',{entry:item.id,publish});skip=0;await refresh();};
      if(item.may_publish && item.decision!=='published')button(card,item.decision==='hidden'?'Restore public entry':'Publish earlier entry',()=>decide(true));
      if(item.may_publish && item.decision!=='hidden')button(card,item.decision==='published'?'Remove from public book':'Keep private',()=>decide(false));
    }
    if(skip)button(queue,'Previous entries',async()=>{skip=Math.max(0,skip-20);await refresh();});
    if(entries.length===20)button(queue,'More entries',async()=>{skip+=20;await refresh();});
  }
  await refresh();
}
