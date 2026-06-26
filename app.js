// app.js - simple UI wiring
document.addEventListener('DOMContentLoaded', async ()=>{
  await db.init();
  const tabs = document.querySelectorAll('#mainTabs .nav-link');
  tabs.forEach(t=>t.addEventListener('click', ()=>{
    document.querySelectorAll('#mainTabs .nav-link').forEach(x=>x.classList.remove('active'));
    t.classList.add('active');
    showView(t.getAttribute('data-target'));
  }));

  function showView(name){
    document.querySelectorAll('.view').forEach(v=>v.classList.add('d-none'));
    document.getElementById(name).classList.remove('d-none');
    refresh();
  }

  // forms
  document.getElementById('expenseForm').addEventListener('submit', async e=>{
    e.preventDefault();
    const f = e.target;
    const item = { date:f.date.value, amount:parseFloat(f.amount.value), category:f.category.value||'Other', note:f.note.value||'', createdAt:new Date().toISOString() };
    await db.addExpense(item);
    f.reset();
    refresh();
  });

  document.getElementById('renterForm').addEventListener('submit', async e=>{
    e.preventDefault();
    const f = e.target;
    const renter = { name:f.name.value, rent:parseFloat(f.rent.value), note:f.note.value||'', createdAt:new Date().toISOString(), lastPaid:null };
    await db.addRenter(renter);
    f.reset();
    refresh();
  });

  document.getElementById('installmentForm').addEventListener('submit', async e=>{
    e.preventDefault();
    const f = e.target;
    const it = { title:f.title.value, total:parseFloat(f.total.value), installment:parseFloat(f.installment.value), nextDue:f.nextDue.value||null, createdAt:new Date().toISOString(), paid:[] };
    await db.addInstallment(it);
    f.reset();
    refresh();
  });

  document.getElementById('exportBtn').addEventListener('click', async ()=>{
    const data = await db.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download='daily-manager-export.json'; document.body.appendChild(a); a.click(); a.remove();
  });

  document.getElementById('importFile').addEventListener('change', async e=>{
    const f = e.target.files[0]; if(!f) return;
    const text = await f.text();
    try{ const data = JSON.parse(text); await db.importAll(data); alert('Import complete'); refresh(); }catch(err){ alert('Invalid file') }
  });

  // refresh UI
  async function refresh(){
    const expenses = await db.getExpenses();
    const renters = await db.getRenters();
    const installments = await db.getInstallments();

    // summary
    const sumToday = expenses.filter(e=>e.date===new Date().toISOString().slice(0,10)).reduce((s,i)=>s+i.amount,0);
    document.getElementById('summary').innerHTML = `
      <div class="col-md-4 card p-3">Today's spending: <strong>${sumToday.toFixed(2)}</strong></div>
      <div class="col-md-4 card p-3">Renter count: <strong>${renters.length}</strong></div>
      <div class="col-md-4 card p-3">Installments: <strong>${installments.length}</strong></div>
    `;

    // expense list
    document.getElementById('expenseList').innerHTML = expenses.slice().reverse().map(e=>
      `<div class="d-flex justify-content-between py-1 border-bottom"><div><strong>${e.amount.toFixed(2)}</strong> <span class="small-muted">${e.date} • ${e.category}</span><div>${e.note||''}</div></div><div><button class="btn btn-sm btn-danger" data-id="${e.id}" data-type="del-exp">Del</button></div></div>`
    ).join('') || '<div class="small-muted">No expenses</div>';

    document.querySelectorAll('[data-type="del-exp"]').forEach(b=>b.addEventListener('click', async ev=>{ await db.deleteExpense(b.getAttribute('data-id')); refresh(); }));

    // renters
    document.getElementById('renterList').innerHTML = renters.map(r=>
      `<div class="d-flex justify-content-between py-1 border-bottom align-items-center"><div><strong>${r.name}</strong> <span class="small-muted">${r.rent.toFixed(2)}</span><div>${r.note||''}</div></div><div><button class="btn btn-sm btn-success" data-id="${r.id}" data-type="paid-rent">Mark Paid</button></div></div>`
    ).join('') || '<div class="small-muted">No renters</div>';
    document.querySelectorAll('[data-type="paid-rent"]').forEach(b=>b.addEventListener('click', async e=>{ await db.markRenterPaid(b.getAttribute('data-id')); refresh(); }));

    // installments
    document.getElementById('installmentList').innerHTML = installments.map(it=>
      `<div class="d-flex justify-content-between py-1 border-bottom"><div><strong>${it.title}</strong> <span class="small-muted">Total ${it.total.toFixed(2)} • ${it.installment.toFixed(2)}/inst</span><div>Next due: ${it.nextDue||'—'}</div></div><div><button class="btn btn-sm btn-success" data-id="${it.id}" data-type="pay-inst">Mark Paid</button></div></div>`
    ).join('') || '<div class="small-muted">No installments</div>';
    document.querySelectorAll('[data-type="pay-inst"]').forEach(b=>b.addEventListener('click', async e=>{ await db.markInstallmentPaid(b.getAttribute('data-id')); refresh(); }));
  }

  // initial
  refresh();
  showView('dashboard');
});
