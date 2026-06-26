// db.js - small IndexedDB wrapper for MVP
const db = (function(){
  const name = 'daily-manager-db';
  const version = 1;
  let dbp;

  function open(){
    if(dbp) return dbp;
    dbp = new Promise((resolve, reject)=>{
      const r = indexedDB.open(name, version);
      r.onupgradeneeded = ev=>{
        const idb = ev.target.result;
        if(!idb.objectStoreNames.contains('expenses')) idb.createObjectStore('expenses', {keyPath:'id'});
        if(!idb.objectStoreNames.contains('renters')) idb.createObjectStore('renters', {keyPath:'id'});
        if(!idb.objectStoreNames.contains('installments')) idb.createObjectStore('installments', {keyPath:'id'});
      };
      r.onsuccess = ()=>resolve(r.result);
      r.onerror = ()=>reject(r.error);
    });
    return dbp;
  }

  function tid(){ return Math.random().toString(36).slice(2,9); }

  async function tx(store, mode='readonly'){ const c = await open(); return c.transaction(store, mode).objectStore(store); }

  return {
    init: async ()=>{ await open(); },
    addExpense: async (item)=>{ item.id = 'e_'+tid(); const s = await tx('expenses','readwrite'); s.add(item); },
    getExpenses: async ()=>{ const s = await tx('expenses'); return new Promise(res=>{ const r = s.getAll(); r.onsuccess=()=>res(r.result||[]); }); },
    deleteExpense: async id=>{ const s = await tx('expenses','readwrite'); s.delete(id); },
    addRenter: async it=>{ it.id='r_'+tid(); const s=await tx('renters','readwrite'); s.add(it); },
    getRenters: async ()=>{ const s=await tx('renters'); return new Promise(res=>{ const r=s.getAll(); r.onsuccess=()=>res(r.result||[]); }); },
    markRenterPaid: async id=>{ const c = await open(); const t = c.transaction('renters','readwrite'); const s = t.objectStore('renters'); const r = s.get(id); r.onsuccess = ()=>{ const obj = r.result; if(!obj) return; obj.lastPaid = new Date().toISOString(); s.put(obj); } },
    addInstallment: async it=>{ it.id='i_'+tid(); const s=await tx('installments','readwrite'); s.add(it); },
    getInstallments: async ()=>{ const s = await tx('installments'); return new Promise(res=>{ const r=s.getAll(); r.onsuccess=()=>res(r.result||[]); }); },
    markInstallmentPaid: async id=>{ const c = await open(); const t = c.transaction('installments','readwrite'); const s = t.objectStore('installments'); const r = s.get(id); r.onsuccess = ()=>{ const obj = r.result; if(!obj) return; obj.paid = obj.paid||[]; obj.paid.push({date:new Date().toISOString()}); // advance nextDue naive
      s.put(obj);
    } },
    exportAll: async ()=>{
      const exp = await db.getExpenses(); const rent = await db.getRenters(); const inst = await db.getInstallments(); return {expenses:exp, renters:rent, installments:inst};
    },
    importAll: async data=>{
      if(!data) return;
      const c = await open();
      if(data.expenses){ const t=c.transaction('expenses','readwrite'); const s=t.objectStore('expenses'); data.expenses.forEach(it=>s.put(it)); }
      if(data.renters){ const t=c.transaction('renters','readwrite'); const s=t.objectStore('renters'); data.renters.forEach(it=>s.put(it)); }
      if(data.installments){ const t=c.transaction('installments','readwrite'); const s=t.objectStore('installments'); data.installments.forEach(it=>s.put(it)); }
    }
  };
})();
