\
let DATA = [];
let SORT = {col: "rownum", dir: "asc"};
const TBody = () => document.querySelector("#clients tbody");

async function loadData() {
  // Load from localStorage or seeds.json
  const stored = localStorage.getItem("qenani_clients");
  if (stored) {
    DATA = JSON.parse(stored);
  } else {
    const res = await fetch("/static/seeds.json");
    DATA = await res.json();
    localStorage.setItem("qenani_clients", JSON.stringify(DATA));
  }
  renderTable();
}

function persist() {
  localStorage.setItem("qenani_clients", JSON.stringify(DATA));
}

function renderTable() {
  // Filter
  const q = document.getElementById("search").value?.toLowerCase() || "";
  const f_name = document.getElementById("f_name").value?.toLowerCase() || "";
  const f_nipt = document.getElementById("f_nipt").value?.toLowerCase() || "";
  const f_addr = document.getElementById("f_address").value?.toLowerCase() || "";
  const f_type = document.getElementById("f_type").value?.toLowerCase() || "";
  const f_admin = document.getElementById("f_admin").value?.toLowerCase() || "";
  const f_part = document.getElementById("f_partners").value?.toLowerCase() || "";

  let list = DATA.filter(r => {
    const txt = (r.rownum+" "+r.name+" "+r.nipt+" "+r.address+" "+r.client_type+" "+r.admin_display+" "+r.partners_display).toLowerCase();
    if (q && !txt.includes(q)) return false;
    if (f_name && !r.name.toLowerCase().includes(f_name)) return false;
    if (f_nipt && !r.nipt.toLowerCase().includes(f_nipt)) return false;
    if (f_addr && !r.address.toLowerCase().includes(f_addr)) return false;
    if (f_type && !r.client_type.toLowerCase().includes(f_type)) return false;
    if (f_admin && !r.admin_display.toLowerCase().includes(f_admin)) return false;
    if (f_part && !r.partners_display.toLowerCase().includes(f_part)) return false;
    return true;
  });

  // Sort
  list.sort((a,b)=>{
    const A = (a[SORT.col]||"").toString().toLowerCase();
    const B = (b[SORT.col]||"").toString().toLowerCase();
    if (A < B) return SORT.dir==="asc" ? -1 : 1;
    if (A > B) return SORT.dir==="asc" ? 1 : -1;
    return 0;
  });

  // Render
  const rows = list.map((r,idx)=>`
    <tr>
      <td>${r.rownum || idx+1}</td>
      <td>${escapeHtml(r.name||"")}</td>
      <td>${escapeHtml(r.nipt||"")}</td>
      <td>${escapeHtml(r.address||"")}</td>
      <td>${escapeHtml(r.client_type||"")}</td>
      <td>${escapeHtml(r.admin_display||"")}</td>
      <td>${escapeHtml(r.partners_display||"")}</td>
      <td>
        <button onclick="editClient(${idx})">Hap</button>
        <button class="danger" onclick="deleteClient(${idx})">Fshi</button>
      </td>
    </tr>
  `).join("");
  TBody().innerHTML = rows || `<tr><td colspan="8" style="opacity:.7;padding:18px">Nuk ka rezultate.</td></tr>`;
}

function quickSearch(){ renderTable(); }
for (const id of ["f_name","f_nipt","f_address","f_type","f_admin","f_partners"]) {
  document.addEventListener("input", e => { if (e.target && e.target.id===id) renderTable(); });
}

// Sorting handlers
document.addEventListener("click", e => {
  const th = e.target.closest("th.sortable");
  if (!th) return;
  const col = th.dataset.col;
  if (SORT.col === col) {
    SORT.dir = (SORT.dir==="asc" ? "desc" : "asc");
  } else {
    SORT.col = col; SORT.dir="asc";
  }
  renderTable();
});

// CRUD
function openForm(){
  document.getElementById("client_id").value = "";
  document.getElementById("formTitle").innerText = "Shto Klient";
  document.getElementById("name").value = "";
  document.getElementById("nipt").value = "";
  document.getElementById("address").value = "";
  document.getElementById("client_type").value = "";
  document.getElementById("status").value = "";
  document.getElementById("notes").value = "";
  document.getElementById("partnersList").innerHTML = "";
  document.getElementById("adminsList").innerHTML = "";
  document.getElementById("formDialog").showModal();
}

function closeForm(){ document.getElementById("formDialog").close(); }

function editClient(idx){
  const r = DATA[idx];
  if (!r) return;
  document.getElementById("client_id").value = idx;
  document.getElementById("formTitle").innerText = "Përditëso Klient";
  document.getElementById("name").value = r.name||"";
  document.getElementById("nipt").value = r.nipt||"";
  document.getElementById("address").value = r.address||"";
  document.getElementById("client_type").value = r.client_type||"";
  document.getElementById("status").value = r.status||"";
  document.getElementById("notes").value = r.notes||"";
  document.getElementById("partnersList").innerHTML = "";
  document.getElementById("adminsList").innerHTML = "";
  addPartnerRow(r.partners_display||"");
  addAdminRow(r.admin_display||"");
  document.getElementById("formDialog").showModal();
}

function saveClient(){
  const idx = document.getElementById("client_id").value;
  const rec = {
    rownum: "",
    name: val("name"), nipt: val("nipt"), address: val("address"),
    client_type: val("client_type"),
    status: val("status"), notes: val("notes"),
    partners_display: collectPartners(),
    admin_display: collectAdmins()
  };
  if (idx==="") {
    DATA.push(rec);
  } else {
    DATA[parseInt(idx)] = {...DATA[parseInt(idx)], ...rec};
  }
  persist();
  renderTable();
  closeForm();
  return false;
}

function deleteClient(idx){
  if (!confirm("Je i sigurt që do ta fshish?")) return;
  DATA.splice(idx,1);
  persist();
  renderTable();
}

function val(id){ return document.getElementById(id).value || ""; }

function addPartnerRow(value=""){
  const div = document.getElementById("partnersList");
  const row = document.createElement("div");
  row.innerHTML = `<input class="partner" placeholder="p.sh. Emër 50.00%" value="${escapeAttr(value)}">`;
  div.appendChild(row);
}

function addAdminRow(value=""){
  const div = document.getElementById("adminsList");
  const row = document.createElement("div");
  row.innerHTML = `<input class="admin" placeholder="p.sh. Emër (01/01/2024–01/01/2026)" value="${escapeAttr(value)}">`;
  div.appendChild(row);
}

function collectPartners(){
  return Array.from(document.querySelectorAll("#partnersList .partner")).map(i=>i.value).filter(Boolean).join("; ");
}
function collectAdmins(){
  return Array.from(document.querySelectorAll("#adminsList .admin")).map(i=>i.value).filter(Boolean).join("; ");
}

// CSV import/export
function exportCSV(){
  const headers = ["rownum","name","nipt","address","client_type","admin_display","partners_display"];
  const rows = [headers.join(",")].concat(DATA.map(r=>headers.map(h=>csvEscape(r[h]||"")).join(",")));
  const blob = new Blob([rows.join("\n")], {type:"text/csv;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "clients_export.csv"; a.click();
  URL.revokeObjectURL(url);
}
function csvEscape(v){
  const s = (v||"").toString().replace(/"/g,'""');
  return /[",\n]/.test(s) ? `"${s}"` : s;
}

function importCSV(){
  const input = document.getElementById("csvfile");
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const lines = (e.target.result || "").split(/\r?\n/).filter(Boolean);
    const headers = lines.shift().split(",").map(h=>h.trim());
    const idx = (name)=> headers.findIndex(h => h.toLowerCase() === name);
    const col = {
      rownum: idx("rownum"), name: idx("name"), nipt: idx("nipt"),
      address: idx("address"), client_type: idx("client_type"),
      admin_display: idx("admin_display"), partners_display: idx("partners_display")
    };
    for (const ln of lines) {
      const cells = parseCSVLine(ln);
      const rec = {};
      for (const k of Object.keys(col)) {
        const i = col[k];
        rec[k] = i>=0 ? (cells[i]||"") : "";
      }
      DATA.push(rec);
    }
    persist();
    renderTable();
    input.value = "";
  };
  reader.readAsText(file, "utf-8");
}
function parseCSVLine(line){
  const out = []; let s = "", inq=false;
  for (let i=0;i<line.length;i++){
    const c = line[i];
    if (c === '"' ) {
      if (inq && line[i+1] === '"'){ s+='"'; i++; }
      else { inq = !inq; }
    } else if (c === ',' && !inq){
      out.push(s); s="";
    } else {
      s+=c;
    }
  }
  out.push(s);
  return out;
}

function importExcel(){
  alert("Importi nga Excel kërkon bibliotekë shtesë (SheetJS). Mund ta shtojmë më vonë; tani përdor CSV.");
}

// helpers
function escapeHtml(s){ return (s||"").replace(/[&<>"']/g, m=>({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[m])); }
function escapeAttr(s){ return escapeHtml(s).replace(/"/g, '&quot;'); }

// Init
window.addEventListener("DOMContentLoaded", loadData);
document.getElementById("btnSaveClient").addEventListener("click", saveClient);
