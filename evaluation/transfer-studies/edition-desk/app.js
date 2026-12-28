/* Original editorial task. TanStack owns row identity, sorting, filtering and selection. */
(() => {
  'use strict';
  const core = globalThis.TableCore;
  const $ = id => document.getElementById(id);
  const stories = [
    {id:'canal',title:'The last mile of the canal',section:'Places',editor:'Mara Ellis',words:1580,status:'Ready'},
    {id:'seed',title:'A seed library for the city',section:'Field notes',editor:'Jo Bell',words:1600,status:'Ready'},
    {id:'wind',title:'A language for the wind',section:'Essay',editor:'Nina Shah',words:2210,status:'Editing'},
    {id:'orchard',title:'After the orchard',section:'Places',editor:'Mara Ellis',words:1850,status:'Ready'},
    {id:'stairs',title:'The stairs we share',section:'Photo essay',editor:'Eli Reed',words:870,status:'Ready'},
    {id:'repair',title:'Repairing the everyday',section:'Field notes',editor:'Jo Bell',words:1320,status:'Editing'},
    {id:'maps',title:'Maps of quiet places',section:'Essay',editor:'Nina Shah',words:1980,status:'Ready'},
    {id:'rain',title:'Learning to read the rain',section:'Field notes',editor:'Eli Reed',words:1140,status:'Ready'},
    {id:'river',title:'Where the river remembers',section:'Places',editor:'Mara Ellis',words:2460,status:'Editing'},
    {id:'tools',title:'A room for many tools',section:'Interview',editor:'Jo Bell',words:1430,status:'Editing'},
    {id:'harvest',title:'The shape of a harvest',section:'Photo essay',editor:'Eli Reed',words:920,status:'Pitched'},
    {id:'roads',title:'Two roads out of town',section:'Interview',editor:'Nina Shah',words:1760,status:'Pitched'}
  ];
  const fmt = n => n.toLocaleString('en-US');
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const storageKey = 'fieldnotes-edition04-v1';
  let saved = null;
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey));
    if(Array.isArray(raw) && raw.length === 3 && new Set(raw).size === 3 && raw.every(id=>stories.some(s=>s.id===id&&s.status==='Ready'))&&stories.filter(s=>raw.includes(s.id)).reduce((n,s)=>n+s.words,0)<=5000) saved=raw;
  } catch { /* browser storage may be unavailable */ }
  const columns = [
    {accessorKey:'title'}, {accessorKey:'section'}, {accessorKey:'editor'},
    {accessorKey:'words',enableGlobalFilter:false,sortingFn:'basic'},
    {accessorKey:'status',enableGlobalFilter:false,filterFn:'equalsString'}
  ];
  let state;
  const table = core.createTable({
    data:stories,columns,getRowId:s=>s.id,
    enableRowSelection:row=>row.original.status==='Ready',
    getCoreRowModel:core.getCoreRowModel(),
    getFilteredRowModel:core.getFilteredRowModel(),
    getSortedRowModel:core.getSortedRowModel(),
    globalFilterFn:'includesString',autoResetAll:false,
    state:{},onStateChange:updater=>{
      state=core.functionalUpdate(updater,state);
      table.setOptions(prev=>({...prev,state}));
      render();
    },renderFallbackValue:null
  });
  state = {...table.initialState,rowSelection:Object.fromEntries((saved??['canal','seed']).map(id=>[id,true])),columnFilters:[],globalFilter:'',sorting:[]};
  table.setOptions(prev=>({...prev,state}));
  const selection = () => table.getSelectedRowModel().rows.map(r=>r.original);
  const budget = () => selection().reduce((n,s)=>n+s.words,0);
  const signature = ids => [...ids].sort().join('|');
  function render(){
    const focused=document.activeElement?.dataset?.selectId;
    const rows=table.getRowModel().rows;
    const selected=selection();
    const sum=budget(),left=5000-sum,count=selected.length,valid=count===3&&left>=0;
    const selectedIDs=selected.map(s=>s.id);
    $('stories').innerHTML=rows.length?rows.map(row=>{
      const s=row.original,can=row.getCanSelect(),checked=row.getIsSelected();
      return `<tr data-row="${s.id}" class="${checked?'selected':''}">
        <td class="check-cell"><label><input type="checkbox" data-select-id="${s.id}" aria-label="Select ${esc(s.title)}" ${checked?'checked':''} ${can?'':'disabled'}><span class="sr-only">${can?'Add to or remove from issue':'Not ready for print'}</span></label></td>
        <td><span class="story-title">${esc(s.title)}</span><span class="story-meta">${esc(s.section)}<span class="mobile-editor"> · ${esc(s.editor)}</span></span></td>
        <td class="editor-cell">${esc(s.editor)}</td><td class="words">${fmt(s.words)}</td>
        <td><span class="status ${s.status.toLowerCase()}"><span class="dot" aria-hidden="true"></span>${s.status}</span></td></tr>`;
    }).join(''):'<tr><td colspan="5" class="empty">No stories match. Try another search or status.</td></tr>';
    if(focused)document.querySelector(`[data-select-id="${focused}"]`)?.focus({preventScroll:true});
    const filter=table.getColumn('status').getFilterValue()??'';
    document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
    document.querySelectorAll('[data-sort-head]').forEach(th=>{
      const direction=table.getColumn(th.dataset.sortHead).getIsSorted();
      th.setAttribute('aria-sort',direction==='asc'?'ascending':direction==='desc'?'descending':'none');
      th.querySelector('button span').textContent=direction==='asc'?'↑':direction==='desc'?'↓':'↕';
    });
    $('visible-count').textContent=`${rows.length} ${rows.length===1?'story':'stories'}`;
    const hidden=count-rows.filter(row=>row.getIsSelected()).length;
    $('table-status').textContent=`${count} selected${hidden?` · ${hidden} outside this view`:''}`;
    $('mobile-count').textContent=`${count} / 3 stories`;
    $('mobile-words').textContent=`${fmt(sum)} / 5,000 words`;
    document.querySelector('.mobile-summary').classList.toggle('over',left<0||count>3);
    $('selection-count').textContent=`${count} / 3`;
    $('selected-words').textContent=fmt(sum);
    $('meter-fill').style.width=`${Math.min(sum/50,100)}%`;
    document.querySelector('.meter').setAttribute('aria-valuenow',Math.min(sum,5000));
    document.querySelector('.meter').setAttribute('aria-valuetext',`${fmt(sum)} of 5,000 words${left<0?', over allocation':''}`);
    document.querySelector('.budget').classList.toggle('over',left<0);
    $('budget-status').textContent=left>=0?`${fmt(left)} words available`:`${fmt(-left)} words over allocation`;
    $('selected-stories').innerHTML=selected.map((s,i)=>`<li><span class="index">${String(i+1).padStart(2,'0')}</span><div><p class="name">${esc(s.title)}</p><p class="length">${fmt(s.words)} words · ${esc(s.section)}</p></div><button type="button" data-remove="${s.id}" class="remove" aria-label="Remove ${esc(s.title)}">×</button></li>`).join('')+(count<3?`<li class="slot">${3-count===1?'1 story':' '+(3-count)+' stories'} still to choose</li>`:'');
    const message=count>3?`Remove ${count-3} ${count-3===1?'story':'stories'} to make a three-story lineup.`:left<0?`Choose shorter stories to stay within the allocation.`:count<3?`Choose ${3-count} more ${3-count===1?'story':'stories'} to complete the lineup.`:'Three ready stories within the word allocation.';
    $('validation').textContent=message;$('validation').classList.toggle('error',count>3||left<0);
    $('save').disabled=!valid;
    $('clear').disabled=count===0;
    $('save-status').textContent=saved&&signature(saved)===signature(selectedIDs)?'Saved locally':saved?'Unsaved changes':'Not saved';
  }
  $('stories').addEventListener('change',event=>{
    const id=event.target.dataset.selectId;
    if(id)table.getRow(id).toggleSelected(event.target.checked);
  });
  document.querySelector('.filters').addEventListener('click',event=>{
    const button=event.target.closest('[data-filter]');
    if(button)table.getColumn('status').setFilterValue(button.dataset.filter||undefined);
  });
  $('query').addEventListener('input',event=>table.setGlobalFilter(event.target.value.trim()));
  document.querySelector('thead').addEventListener('click',event=>{
    const button=event.target.closest('[data-sort]');
    if(button)table.getColumn(button.dataset.sort).toggleSorting();
  });
  $('selected-stories').addEventListener('click',event=>{
    const button=event.target.closest('[data-remove]');
    if(button){table.getRow(button.dataset.remove).toggleSelected(false);$('clear').focus({preventScroll:true});}
  });
  $('clear').addEventListener('click',()=>{table.setRowSelection({});$('query').focus({preventScroll:true});});
  $('save').addEventListener('click',()=>{
    const ids=selection().map(s=>s.id);
    if(ids.length!==3||budget()>5000)return;
    try{localStorage.setItem(storageKey,JSON.stringify(ids));saved=ids;render();}
    catch{$('save-status').textContent='Storage unavailable';}
  });
  render();
  document.documentElement.dataset.ready='true';
})();
