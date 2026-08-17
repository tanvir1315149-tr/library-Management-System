const $=id=>document.getElementById(id);
let books=JSON.parse(localStorage.getItem("lms_books")||"[]");
let members=JSON.parse(localStorage.getItem("lms_members")||"[]");
let issues=JSON.parse(localStorage.getItem("lms_issues")||"[]");
const save=()=>{localStorage.setItem("lms_books",JSON.stringify(books));localStorage.setItem("lms_members",JSON.stringify(members));localStorage.setItem("lms_issues",JSON.stringify(issues));};

document.querySelectorAll(".nav").forEach(btn=>btn.onclick=()=>{document.querySelectorAll(".nav").forEach(x=>x.classList.remove("active"));btn.classList.add("active");document.querySelectorAll(".section").forEach(x=>x.classList.remove("active"));$(btn.dataset.section).classList.add("active");render();});

function render(){
  $("totalBooks").textContent=books.reduce((s,b)=>s+b.qty,0);
  $("availableBooks").textContent=books.reduce((s,b)=>s+b.available,0);
  $("totalMembers").textContent=members.length;
  $("issuedBooks").textContent=issues.filter(i=>!i.returned).length;
  renderBooks();renderMembers();renderIssues();
}
function renderBooks(filter=""){
  const q=filter.toLowerCase();
  const rows=books.filter(b=>(b.title+" "+b.author+" "+b.category).toLowerCase().includes(q));
  $("bookTable").innerHTML=rows.map(b=>`<tr><td>${b.id}</td><td>${esc(b.title)}</td><td>${esc(b.author)}</td><td>${esc(b.category)}</td><td>${b.qty}</td><td>${b.available}</td><td><button class="action edit" onclick="editBook(${b.id})">Edit</button><button class="action delete" onclick="deleteBook(${b.id})">Delete</button></td></tr>`).join("")||`<tr><td colspan="7">No books found.</td></tr>`;
}
function renderMembers(){
  $("memberTable").innerHTML=members.map(m=>`<tr><td>${m.id}</td><td>${esc(m.name)}</td><td>${esc(m.phone)}</td><td><button class="action delete" onclick="deleteMember(${m.id})">Delete</button></td></tr>`).join("")||`<tr><td colspan="4">No members found.</td></tr>`;
}
function renderIssues(){
  $("issueTable").innerHTML=issues.map(i=>{const b=books.find(x=>x.id===i.bookId),m=members.find(x=>x.id===i.memberId);return `<tr><td>${i.id}</td><td>${esc(b?.title||"Deleted")}</td><td>${esc(m?.name||"Deleted")}</td><td>${i.issueDate}</td><td>${i.returnDate||"-"}</td><td><span class="status ${i.returned?"returned":""}">${i.returned?"Returned":"Issued"}</span></td><td>${i.returned?"":`<button class="action return" onclick="returnBook(${i.id})">Return</button>`}</td></tr>`}).join("")||`<tr><td colspan="7">No issue records.</td></tr>`;
}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function openModal(title,html,submit){$("modalTitle").textContent=title;$("modalForm").innerHTML=html+`<button class="primary form-submit">Save</button>`;$("modal").classList.add("show");$("modalForm").onsubmit=e=>{e.preventDefault();submit(new FormData(e.target));closeModal();render();save();}}
function closeModal(){$("modal").classList.remove("show")}
$("closeModal").onclick=closeModal;
$("modal").onclick=e=>{if(e.target===$("modal"))closeModal()};

$("addBookBtn").onclick=()=>openModal("Add Book",`<div class="form-group"><label>Title</label><input name="title" required></div><div class="form-group"><label>Author</label><input name="author" required></div><div class="form-group"><label>Category</label><input name="category"></div><div class="form-group"><label>Quantity</label><input name="qty" type="number" min="1" value="1" required></div>`,f=>{const qty=+f.get("qty");books.push({id:Date.now(),title:f.get("title"),author:f.get("author"),category:f.get("category"),qty,available:qty});});
function editBook(id){const b=books.find(x=>x.id===id);openModal("Edit Book",`<div class="form-group"><label>Title</label><input name="title" value="${esc(b.title)}" required></div><div class="form-group"><label>Author</label><input name="author" value="${esc(b.author)}" required></div><div class="form-group"><label>Category</label><input name="category" value="${esc(b.category)}"></div><div class="form-group"><label>Quantity</label><input name="qty" type="number" min="1" value="${b.qty}" required></div>`,f=>{const old=b.qty; b.title=f.get("title");b.author=f.get("author");b.category=f.get("category");const n=+f.get("qty");b.available=Math.max(0,b.available+(n-old));b.qty=n;});}
function deleteBook(id){if(confirm("Delete this book?")){books=books.filter(b=>b.id!==id);save();render();}}
$("bookSearch").oninput=e=>renderBooks(e.target.value);

$("addMemberBtn").onclick=()=>openModal("Add Member",`<div class="form-group"><label>Name</label><input name="name" required></div><div class="form-group"><label>Phone</label><input name="phone"></div>`,f=>members.push({id:Date.now(),name:f.get("name"),phone:f.get("phone")}));
function deleteMember(id){if(issues.some(i=>i.memberId===id&&!i.returned)){alert("This member has an active issue.");return}if(confirm("Delete this member?")){members=members.filter(m=>m.id!==id);save();render();}}

$("issueBtn").onclick=()=>{if(!books.some(b=>b.available>0)||!members.length){alert("Add an available book and a member first.");return}openModal("Issue Book",`<div class="form-group"><label>Book</label><select name="bookId">${books.filter(b=>b.available>0).map(b=>`<option value="${b.id}">${esc(b.title)} (${b.available} available)</option>`).join("")}</select></div><div class="form-group"><label>Member</label><select name="memberId">${members.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join("")}</select></div>`,f=>{const b=books.find(x=>x.id==f.get("bookId"));b.available--;issues.push({id:Date.now(),bookId:+f.get("bookId"),memberId:+f.get("memberId"),issueDate:new Date().toLocaleDateString(),returnDate:null,returned:false});});};
function returnBook(id){const i=issues.find(x=>x.id===id);if(!i)return;const b=books.find(x=>x.id===i.bookId);if(b)b.available++;i.returned=true;i.returnDate=new Date().toLocaleDateString();save();render();}

render();
