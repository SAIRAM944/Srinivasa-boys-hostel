const API = "/api";
const token = localStorage.getItem("sbh-admin-token");
const auth = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${token}` });
let students = [], rooms = [], payments = [], revenueChart, occupancyChart;

async function json(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) {
    if (response.status === 401 && !location.pathname.endsWith("admin-login.html")) {
      localStorage.removeItem("sbh-admin-token"); location.href = "admin-login.html";
    }
    throw new Error(data.message || "Request failed.");
  }
  return data;
}
function notice(message, error = false) { const box = document.querySelector("#adminNotice"); if (!box) return; box.className = `notice show${error ? " error" : ""}`; box.textContent = message; setTimeout(() => box.className = "notice", 3500); }
function money(value) { return `₹${Number(value).toLocaleString("en-IN")}`; }
function csv(name, rows) { const content = rows.map(row => row.map(value => `"${String(value ?? "").replaceAll('"','""')}"`).join(",")).join("\n"); const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([content], { type: "text/csv" })), download: name }); link.click(); URL.revokeObjectURL(link.href); }

const loginForm = document.querySelector("#loginForm");
if (loginForm) loginForm.onsubmit = async event => {
  event.preventDefault();
  try {
    const data = await json(`${API}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(loginForm))) });
    localStorage.setItem("sbh-admin-token", data.token); location.href = "admin.html";
  } catch (error) { const box = document.querySelector("#loginNotice"); box.className = "notice error"; box.textContent = error.message; }
};

async function loadStats() {
  const data = await json(`${API}/dashboard/stats`, { headers: auth() });
  const cards = [["fa-users",data.totalStudents,"Total Students"],["fa-bed",data.totalRooms,"Total Rooms"],["fa-door-closed",data.occupiedRooms,"Occupied Rooms"],["fa-door-open",data.availableRooms,"Available Rooms"],["fa-indian-rupee-sign",money(data.totalRevenue),"Total Revenue"],["fa-layer-group",data.availableBeds,"Available Beds"]];
  document.querySelector("#stats").innerHTML = cards.map(([icon,value,label])=>`<article class="glass stat"><i class="fa-solid ${icon}"></i><strong>${value}</strong><span>${label}</span></article>`).join("");
  revenueChart?.destroy(); occupancyChart?.destroy();
  revenueChart = new Chart(document.querySelector("#revenueChart"), { type:"line", data:{ labels:data.monthlyRevenue.map(x=>x._id), datasets:[{ label:"Revenue",data:data.monthlyRevenue.map(x=>x.total),borderColor:"#2563eb",backgroundColor:"rgba(37,99,235,.16)",fill:true,tension:.35 }] }, options:{ responsive:true,maintainAspectRatio:false } });
  occupancyChart = new Chart(document.querySelector("#occupancyChart"), { type:"doughnut", data:{ labels:data.occupancyByType.map(x=>x.roomType),datasets:[{ data:data.occupancyByType.map(x=>x.occupied),backgroundColor:["#1d4ed8","#60a5fa","#0f766e","#f59e0b"] }] },options:{ responsive:true,maintainAspectRatio:false } });
}
async function loadStudents(search="") {
  students = await json(`${API}/students?search=${encodeURIComponent(search)}`, { headers: auth() });
  document.querySelector("#studentRows").innerHTML = students.map(s=>`<tr><td>${s.studentId}</td><td>${s.studentName}</td><td>${s.studentPhone}</td><td>${s.roomType}</td><td>${s.roomNumber||"-"}</td><td><span class="status ${s.status==="Left"?"full":""}">${s.status}</span></td><td>${s.roomNumber?`<button class="mini-btn release" onclick="releaseRoom('${s.roomNumber}','${s.studentId}')">Release</button>`:""}<button class="mini-btn" onclick="editStudent('${s.studentId}')">Edit</button><button class="mini-btn danger" onclick="deleteStudent('${s.studentId}')">Delete</button></td></tr>`).join("") || `<tr><td colspan="7">No student records found.</td></tr>`;
}
async function loadRooms() {
  rooms = await json(`${API}/rooms`);
  document.querySelector("#roomRows").innerHTML = rooms.map(r=>`<tr><td>${r.roomNumber}</td><td>${r.roomType}</td><td>${r.capacity}</td><td>${r.occupiedBeds}</td><td>${r.availableBeds}</td><td><span class="status ${r.status==="Occupied"?"full":""}">${r.status}</span></td></tr>`).join("");
  document.querySelector("#allocationRoom").innerHTML = `<option value="">Choose available room</option>`+rooms.filter(r=>r.availableBeds>0).map(r=>`<option value="${r.roomNumber}">${r.roomNumber} - ${r.roomType} (${r.availableBeds} free)</option>`).join("");
}
async function loadPayments() {
  payments = await json(`${API}/payments`, { headers: auth() });
  document.querySelector("#paymentRows").innerHTML = payments.map(p=>`<tr><td>${p.receiptNumber}</td><td>${p.studentId}</td><td>${p.studentName}</td><td>${p.roomNumber}</td><td>${money(p.amount)}</td><td>${p.paymentMode}</td><td>${new Date(p.paymentDate).toLocaleDateString("en-IN")}</td><td><a class="mini-btn" href="${API}/payments/${p.receiptNumber}/pdf">PDF</a></td></tr>`).join("") || `<tr><td colspan="8">No payments recorded yet.</td></tr>`;
}
async function refresh() { await Promise.all([loadStats(),loadStudents(),loadRooms(),loadPayments()]); }
async function releaseRoom(roomNumber, studentId) { if (!confirm(`Release room ${roomNumber} for ${studentId}?`)) return; try { await json(`${API}/rooms/${roomNumber}/release`,{method:"POST",headers:auth(),body:JSON.stringify({studentId})});notice("Room released.");await refresh(); } catch(e){notice(e.message,true);} }
async function deleteStudent(studentId) { if (!confirm(`Delete ${studentId}?`)) return; try { await json(`${API}/students/${studentId}`,{method:"DELETE",headers:auth()});notice("Student deleted.");refresh(); } catch(e){notice(e.message,true);} }
async function editStudent(studentId) { const student=students.find(s=>s.studentId===studentId); const phone=prompt("Update student phone number",student.studentPhone); if(!phone||phone===student.studentPhone)return; try{await json(`${API}/students/${studentId}`,{method:"PUT",headers:auth(),body:JSON.stringify({studentPhone:phone})});notice("Student updated.");loadStudents();}catch(e){notice(e.message,true);} }

if (document.querySelector(".admin-shell")) {
  if (!token) location.href="admin-login.html";
  document.querySelectorAll(".side-links a[href^='#']").forEach(link=>link.onclick=()=>{document.querySelectorAll(".admin-view").forEach(v=>v.classList.remove("active"));document.querySelector(link.hash)?.classList.add("active");document.querySelectorAll(".side-links a").forEach(a=>a.classList.remove("active"));link.classList.add("active");document.querySelector("#sidebar").classList.remove("open");});
  document.querySelector("#logout").onclick=()=>{localStorage.removeItem("sbh-admin-token");location.href="admin-login.html";};
  document.querySelector("#adminMenu").onclick=()=>document.querySelector("#sidebar").classList.toggle("open");
  document.querySelector("#adminTheme").onclick=()=>document.body.classList.toggle("dark");
  document.querySelector("#searchBtn").onclick=()=>loadStudents(document.querySelector("#studentSearch").value);
  document.querySelector("#allocationForm").onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));try{await json(`${API}/rooms/${data.roomNumber}/allocate`,{method:"POST",headers:auth(),body:JSON.stringify({studentId:data.studentId})});notice("Room allocated.");e.target.reset();await refresh();}catch(error){notice(error.message,true);}};
  document.querySelector("#announcementForm").onsubmit=async e=>{e.preventDefault();try{await json(`${API}/announcements`,{method:"POST",headers:auth(),body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});notice("Announcement published.");e.target.reset();}catch(error){notice(error.message,true);}};
  document.querySelector("#studentCsv").onclick=()=>csv("students-report.csv",[["Student ID","Name","Phone","Room Type","Room","Status"],...students.map(s=>[s.studentId,s.studentName,s.studentPhone,s.roomType,s.roomNumber,s.status])]);
  document.querySelector("#paymentCsv").onclick=()=>csv("payments-report.csv",[["Receipt","Student ID","Name","Room","Amount","Mode","Date"],...payments.map(p=>[p.receiptNumber,p.studentId,p.studentName,p.roomNumber,p.amount,p.paymentMode,new Date(p.paymentDate).toLocaleDateString("en-IN")])]);
  refresh().catch(error=>notice(error.message,true));
}
