(function(){

/* ========== STORAGE KEYS ========== */
const USERS_KEY   = 'khoanhkhac_users_v1';
const SESSION_KEY = 'khoanhkhac_session_v1';

/* ========== QUẢN LÝ TÀI KHOẢN ========== */
function loadUsers(){
  try{ return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; }
  catch(e){ return {}; }
}
function saveUsers(users){
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}
function getSession(){
  return localStorage.getItem(SESSION_KEY) || null;
}
function setSession(username){
  localStorage.setItem(SESSION_KEY, username);
}
function clearSession(){
  localStorage.removeItem(SESSION_KEY);
}

(function ensureAdmin(){
  const users = loadUsers();
  if(!users['ADMIN']){
    users['ADMIN'] = { password: 'ADMIN', createdAt: Date.now(), avatar: null };
    saveUsers(users);
  }
})();

/* ========== PHẦN TỬ AUTH ========== */
const authScreen   = document.getElementById('authScreen');
const appWrap      = document.getElementById('appWrap');
const profileScreen= document.getElementById('profileScreen');
const tabLogin     = document.getElementById('tabLogin');
const tabRegister  = document.getElementById('tabRegister');
const formLogin    = document.getElementById('formLogin');
const formRegister = document.getElementById('formRegister');
const loginUser    = document.getElementById('loginUser');
const loginPass    = document.getElementById('loginPass');
const loginError   = document.getElementById('loginError');
const loginBtn     = document.getElementById('loginBtn');
const regUser      = document.getElementById('regUser');
const regPass      = document.getElementById('regPass');
const regPass2     = document.getElementById('regPass2');
const regError     = document.getElementById('regError');
const registerBtn  = document.getElementById('registerBtn');
const userBadge    = document.getElementById('userBadge');
const menuLogoutBtn= document.getElementById('menuLogoutBtn');
const menuProfileBtn=document.getElementById('menuProfileBtn');

function switchTab(tab){
  if(tab==='login'){
    tabLogin.classList.add('active'); tabRegister.classList.remove('active');
    formLogin.style.display=''; formRegister.style.display='none';
    loginError.textContent=''; loginUser.value=''; loginPass.value='';
  } else {
    tabRegister.classList.add('active'); tabLogin.classList.remove('active');
    formRegister.style.display=''; formLogin.style.display='none';
    regError.textContent=''; regUser.value=''; regPass.value=''; regPass2.value='';
    [regUser,regPass,regPass2].forEach(i=>i.classList.remove('invalid'));
  }
}
tabLogin.addEventListener('click', ()=> switchTab('login'));
tabRegister.addEventListener('click', ()=> switchTab('register'));

[loginUser, loginPass].forEach(el => el.addEventListener('keydown', e=>{ if(e.key==='Enter') loginBtn.click(); }));
[regUser, regPass, regPass2].forEach(el => el.addEventListener('keydown', e=>{ if(e.key==='Enter') registerBtn.click(); }));

loginBtn.addEventListener('click', ()=>{
  loginError.textContent='';
  const u = loginUser.value.trim();
  const p = loginPass.value;
  if(!u || !p){ loginError.textContent='Vui lòng nhập đầy đủ tài khoản và mật khẩu.'; return; }
  const users = loadUsers();
  if(!users[u]){ loginError.textContent='Tài khoản không tồn tại.'; return; }
  if(users[u].password !== p){ loginError.textContent='Mật khẩu không đúng.'; return; }
  setSession(u);
  startApp(u);
});

registerBtn.addEventListener('click', ()=>{
  regError.textContent='';
  [regUser,regPass,regPass2].forEach(i=>i.classList.remove('invalid'));
  const u = regUser.value.trim();
  const p = regPass.value;
  const p2 = regPass2.value;
  let err = '';
  if(!u){ err='Vui lòng nhập tên tài khoản.'; regUser.classList.add('invalid'); }
  else if(!/^[a-zA-Z0-9_\u00C0-\u024F\u1E00-\u1EFF]+$/u.test(u)){ err='Tên tài khoản chỉ được dùng chữ, số và dấu gạch dưới.'; regUser.classList.add('invalid'); }
  else if(p.length < 4){ err='Mật khẩu phải có ít nhất 4 ký tự.'; regPass.classList.add('invalid'); }
  else if(p !== p2){ err='Mật khẩu xác nhận không khớp.'; regPass2.classList.add('invalid'); }
  if(err){ regError.textContent=err; return; }
  const users = loadUsers();
  if(users[u]){ regError.textContent='Tên tài khoản này đã được sử dụng.'; regUser.classList.add('invalid'); return; }
  users[u] = { password: p, createdAt: Date.now(), avatar: null };
  saveUsers(users);
  showToast('Tạo tài khoản thành công! Hãy đăng nhập.');
  switchTab('login');
  loginUser.value = u;
});

menuLogoutBtn.addEventListener('click', ()=>{
  document.getElementById('menuDropdown').classList.remove('open');
  if(confirm('Bạn có chắc muốn đăng xuất?')){
    clearSession();
    location.reload();
  }
});

/* ========== CẬP NHẬT BADGE (avatar + tên) ========== */
function updateBadge(username){
  const users = loadUsers();
  const avatar = users[username] && users[username].avatar;
  const badgeAvatar = document.getElementById('badgeAvatarImg');
  const badgeDefault = document.getElementById('badgeDefaultIcon');
  if(avatar && badgeAvatar){
    badgeAvatar.src = avatar;
    badgeAvatar.classList.add('show');
    if(badgeDefault) badgeDefault.style.display='none';
  } else {
    if(badgeAvatar) badgeAvatar.classList.remove('show');
    if(badgeDefault) badgeDefault.style.display='';
  }
}

/* ========== KHỞI ĐỘNG APP ========== */
function startApp(username){
  authScreen.style.display = 'none';
  profileScreen.style.display = 'none';
  appWrap.style.display = '';
  // Render badge
  userBadge.innerHTML =
    '<img class="badge-avatar" id="badgeAvatarImg" src="" alt="avatar">' +
    '<span class="badge-default-icon" id="badgeDefaultIcon">👥</span>' +
    ' ' + username;
  updateBadge(username);
  userBadge.addEventListener('click', ()=> openProfile(username));
  initApp(username);
}

/* ========== TRANG HỒ SƠ ========== */
function openProfile(username){
  document.getElementById('menuDropdown').classList.remove('open');
  appWrap.style.display = 'none';
  profileScreen.style.display = '';
  renderProfilePage(username);
}

function closeProfile(username){
  profileScreen.style.display = 'none';
  appWrap.style.display = '';
  updateBadge(username);
}

function renderProfilePage(username){
  const users = loadUsers();
  const user = users[username] || {};

  // Username
  document.getElementById('profileUsername').textContent = username;
  // Password display
  const passDisplay = document.getElementById('profilePasswordDisplay');
  passDisplay.textContent = '●●●●●●●●';
  passDisplay.dataset.revealed = '0';

  // Avatar
  const img = document.getElementById('profileAvatarImg');
  const def = document.getElementById('profileAvatarDefault');
  if(user.avatar){
    img.src = user.avatar;
    img.style.display = 'block';
    def.style.display = 'none';
  } else {
    img.style.display = 'none';
    def.style.display = '';
  }

  // Reset change-pass form
  document.getElementById('profileChangePassForm').style.display = 'none';
  document.getElementById('profileCurrPass').value = '';
  document.getElementById('profileNewPass').value = '';
  document.getElementById('profileNewPass2').value = '';
  document.getElementById('profilePassError').textContent = '';
  [document.getElementById('profileCurrPass'),
   document.getElementById('profileNewPass'),
   document.getElementById('profileNewPass2')].forEach(i=>i.classList.remove('invalid'));
}

/* -- Sự kiện profile -- */
document.getElementById('profileBackBtn').addEventListener('click', ()=>{
  const u = getSession();
  if(u) closeProfile(u);
});

menuProfileBtn.addEventListener('click', ()=>{
  const u = getSession();
  if(u) openProfile(u);
});

// Xem / ẩn mật khẩu (yêu cầu nhập mật khẩu hiện tại)
document.getElementById('profileViewPassBtn').addEventListener('click', ()=>{
  const u = getSession();
  if(!u) return;
  const passDisplay = document.getElementById('profilePasswordDisplay');
  if(passDisplay.dataset.revealed === '1'){
    passDisplay.textContent = '●●●●●●●●';
    passDisplay.dataset.revealed = '0';
    document.getElementById('profileViewPassBtn').textContent = '👁 Xem';
    return;
  }
  const entered = prompt('Nhập mật khẩu hiện tại để xem:');
  if(entered === null) return;
  const users = loadUsers();
  if(!users[u] || users[u].password !== entered){
    showToast('❌ Mật khẩu không đúng.');
    return;
  }
  passDisplay.textContent = users[u].password;
  passDisplay.dataset.revealed = '1';
  document.getElementById('profileViewPassBtn').textContent = '🙈 Ẩn';
});

// Mở / đóng form đổi mật khẩu
document.getElementById('profileChangePassBtn').addEventListener('click', ()=>{
  const form = document.getElementById('profileChangePassForm');
  const isOpen = form.style.display !== 'none';
  form.style.display = isOpen ? 'none' : '';
  if(!isOpen) document.getElementById('profileCurrPass').focus();
});
document.getElementById('profileCancelPassBtn').addEventListener('click', ()=>{
  document.getElementById('profileChangePassForm').style.display = 'none';
});

// Lưu mật khẩu mới
document.getElementById('profileSavePassBtn').addEventListener('click', ()=>{
  const u = getSession();
  if(!u) return;
  const currInput = document.getElementById('profileCurrPass');
  const newInput  = document.getElementById('profileNewPass');
  const new2Input = document.getElementById('profileNewPass2');
  const errEl     = document.getElementById('profilePassError');
  errEl.textContent = '';
  [currInput, newInput, new2Input].forEach(i=>i.classList.remove('invalid'));

  const curr = currInput.value;
  const nw   = newInput.value;
  const nw2  = new2Input.value;
  const users = loadUsers();

  if(!curr){ errEl.textContent='Vui lòng nhập mật khẩu hiện tại.'; currInput.classList.add('invalid'); return; }
  if(!users[u] || users[u].password !== curr){ errEl.textContent='Mật khẩu hiện tại không đúng.'; currInput.classList.add('invalid'); return; }
  if(nw.length < 4){ errEl.textContent='Mật khẩu mới phải có ít nhất 4 ký tự.'; newInput.classList.add('invalid'); return; }
  if(nw !== nw2){ errEl.textContent='Mật khẩu xác nhận không khớp.'; new2Input.classList.add('invalid'); return; }

  users[u].password = nw;
  saveUsers(users);
  document.getElementById('profileChangePassForm').style.display = 'none';
  // Reset các ô
  currInput.value=''; newInput.value=''; new2Input.value='';
  // Ẩn lại nếu đang hiện
  const passDisplay = document.getElementById('profilePasswordDisplay');
  passDisplay.textContent = '●●●●●●●●';
  passDisplay.dataset.revealed = '0';
  document.getElementById('profileViewPassBtn').textContent = '👁 Xem';
  showToast('✅ Đổi mật khẩu thành công!');
});

// Đổi avatar
document.getElementById('profileChangeAvatarBtn').addEventListener('click', ()=>{
  document.getElementById('avatarFileInput').click();
});

document.getElementById('avatarFileInput').addEventListener('change', (e)=>{
  const file = e.target.files && e.target.files[0];
  if(!file) return;
  const isGif = file.type === 'image/gif';
  const maxBytes = 10 * 1024 * 1024; // 10MB
  if(file.size > maxBytes){
    showToast('⚠️ File quá lớn! Tối đa 10MB.');
    e.target.value = '';
    return;
  }
  if(isGif){
    // GIF: đọc trực tiếp, không nén (giữ animation)
    const reader = new FileReader();
    reader.onload = (ev)=>{
      saveAvatar(getSession(), ev.target.result);
    };
    reader.readAsDataURL(file);
  } else {
    // Ảnh tĩnh: nén xuống còn max 400x400 để tiết kiệm localStorage
    const reader = new FileReader();
    reader.onload = (ev)=>{
      const imgEl = new Image();
      imgEl.onload = ()=>{
        const MAX = 400;
        let w = imgEl.width, h = imgEl.height;
        if(w > MAX || h > MAX){
          if(w > h){ h = Math.round(h * MAX / w); w = MAX; }
          else { w = Math.round(w * MAX / h); h = MAX; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(imgEl, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        saveAvatar(getSession(), compressed);
      };
      imgEl.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }
  e.target.value = '';
});

function saveAvatar(username, dataUrl){
  if(!username) return;
  const users = loadUsers();
  if(!users[username]) return;
  try{
    users[username].avatar = dataUrl;
    saveUsers(users);
    // Cập nhật trang profile
    const img = document.getElementById('profileAvatarImg');
    const def = document.getElementById('profileAvatarDefault');
    img.src = dataUrl;
    img.style.display = 'block';
    def.style.display = 'none';
    // Cập nhật badge trang chủ
    updateBadge(username);
    showToast('✅ Đã cập nhật avatar!');
  } catch(err){
    showToast('⚠️ Không lưu được avatar — bộ nhớ trình duyệt đầy.');
  }
}

/* ========== APP CHÍNH ========== */
function initApp(currentUser){

const DATA_KEY = 'khoanhkhac_data_v2_' + currentUser;

const feed        = document.getElementById('feed');
const emptyState  = document.getElementById('emptyState');
const overlay     = document.getElementById('overlay');
const openModalBtn= document.getElementById('openModalBtn');
const closeModalBtn=document.getElementById('closeModalBtn');
const dropZone    = document.getElementById('dropZone');
const dropZoneText= document.getElementById('dropZoneText');
const fileInput   = document.getElementById('fileInput');
const preview     = document.getElementById('preview');
const nameInput   = document.getElementById('nameInput');
const captionInput= document.getElementById('captionInput');
const nameError   = document.getElementById('nameError');
const captionError= document.getElementById('captionError');
const submitBtn   = document.getElementById('submitBtn');
const albumSelect = document.getElementById('albumSelect');
const albumAddBtn = document.getElementById('albumAddBtn');
const albumBar    = document.getElementById('albumBar');

const FRAMES = [
  {id:'classic',name:'Cổ điển'},{id:'minimal',name:'Tối giản'},{id:'film',name:'Phim ảnh'},
  {id:'vintage',name:'Vintage'},{id:'neon',name:'Neon'},{id:'washi',name:'Washi'},
  {id:'gold',name:'Vàng kim'},{id:'stamp',name:'Tem bưu chính'},{id:'comic',name:'Comic'},
  {id:'wood',name:'Vân gỗ'},{id:'rose',name:'Hồng phấn'},{id:'ocean',name:'Đại dương'},
  {id:'sunset',name:'Hoàng hôn'},{id:'forest',name:'Rừng xanh'},{id:'lavender',name:'Oải hương'},
  {id:'cherry',name:'Anh đào'},{id:'mint',name:'Bạc hà'},{id:'midnight',name:'Nửa đêm'},
  {id:'coffee',name:'Cà phê'},{id:'silver',name:'Bạc'},{id:'dashed',name:'Nét đứt'},
  {id:'emboss',name:'Dập nổi'},{id:'glass',name:'Kính mờ'},{id:'retro',name:'Retro'},
  {id:'pop',name:'Pop màu'},{id:'sketch',name:'Phác thảo'},{id:'royal',name:'Hoàng gia'},
  {id:'candy',name:'Kẹo ngọt'},{id:'aqua',name:'Aqua'},{id:'ink',name:'Mực đậm'}
];

let posts = [];
let albums = [];
let currentAlbum = 'all';
let pendingImage = null;

function saveData(){
  try{
    localStorage.setItem(DATA_KEY, JSON.stringify({ posts, albums, frame: document.body.dataset.frame, currentAlbum }));
  }catch(err){
    showToast('⚠️ Không lưu được — bộ nhớ trình duyệt đã đầy.');
  }
}
function loadData(){
  try{
    const raw = localStorage.getItem(DATA_KEY);
    if(!raw) return;
    const data = JSON.parse(raw);
    posts = Array.isArray(data.posts) ? data.posts : [];
    albums = Array.isArray(data.albums) ? data.albums : [];
    if(data.frame) document.body.dataset.frame = data.frame;
    if(data.currentAlbum) currentAlbum = data.currentAlbum;
  }catch(err){}
}

/* ----- Modal ----- */
function openModal(){ overlay.classList.add('open'); resetForm(); renderAlbumSelect(); }
function closeModal(){ overlay.classList.remove('open'); }
function resetForm(){
  pendingImage = null;
  preview.style.display='none'; preview.src='';
  dropZoneText.style.display='block';
  nameInput.value = currentUser;
  captionInput.value=''; fileInput.value='';
  nameInput.classList.remove('invalid'); captionInput.classList.remove('invalid');
  nameError.classList.remove('show'); captionError.classList.remove('show');
  submitBtn.disabled = true;
}
openModalBtn.addEventListener('click', ()=>{
  openModalBtn.classList.remove('pop'); void openModalBtn.offsetWidth; openModalBtn.classList.add('pop');
  openModal();
});
closeModalBtn.addEventListener('click', closeModal);
overlay.addEventListener('click', (e)=>{ if(e.target===overlay) closeModal(); });
document.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && overlay.classList.contains('open')) closeModal(); });

/* ----- Frame panel ----- */
const frameEditBtn = document.getElementById('frameEditBtn');
const framePanel   = document.getElementById('framePanel');
function renderFramePanel(){
  const current = document.body.dataset.frame;
  let html = '<div class="frame-panel-title">Kiểu khung ảnh (30 loại)</div>';
  FRAMES.forEach(f=>{
    html += `<button data-frame="${f.id}" class="${f.id===current?'active':''}">
    <span class="frame-swatch swatch-${f.id}"></span><span>${f.name}</span></button>`;
  });
  framePanel.innerHTML = html;
}
renderFramePanel();
frameEditBtn.addEventListener('click', (e)=>{ e.stopPropagation(); framePanel.classList.toggle('open'); });
framePanel.addEventListener('click', (e)=>{
  const b = e.target.closest('button[data-frame]');
  if(!b) return;
  document.body.dataset.frame = b.dataset.frame;
  renderFramePanel(); framePanel.classList.remove('open'); saveData();
  const f = FRAMES.find(x=>x.id===b.dataset.frame);
  showToast('Đã đổi khung: '+(f?f.name:''));
});
document.addEventListener('click', (e)=>{ if(!e.target.closest('.frame-edit-wrap')) framePanel.classList.remove('open'); });

/* ----- Album ----- */
function renderAlbumBar(){
  let html='';
  const total = posts.length;
  html += `<span class="album-chip ${currentAlbum==='all'?'active':''}" data-album="all">📌 Tất cả <span class="album-count">${total}</span></span>`;
  albums.forEach(a=>{
    const count = posts.filter(p=>p.albumId===a.id).length;
    html += `<span class="album-chip ${currentAlbum===a.id?'active':''}" data-album="${a.id}">📁 ${escapeHtml(a.name)} <span class="album-count">${count}</span><button class="edit-album" data-edit-album="${a.id}" title="Đổi tên">✎</button></span>`;
  });
  html += `<span class="album-chip add-album" data-add-album="1">＋ Album mới</span>`;
  albumBar.innerHTML = html;
}
albumBar.addEventListener('click', (e)=>{
  const edit = e.target.closest('[data-edit-album]');
  if(edit){ e.stopPropagation(); renameAlbum(edit.dataset.editAlbum); return; }
  const add = e.target.closest('[data-add-album]');
  if(add){ createAlbum(); return; }
  const chip = e.target.closest('[data-album]');
  if(chip){ currentAlbum=chip.dataset.album; renderAlbumBar(); renderFeed(); saveData(); }
});
function createAlbum(){
  const name = prompt('Tên album mới:');
  if(name===null) return;
  const trimmed = name.trim();
  if(!trimmed){ showToast('Tên album không được để trống.'); return; }
  const album = { id:'al_'+Date.now(), name:trimmed };
  albums.push(album);
  saveData(); renderAlbumBar(); renderAlbumSelect();
  showToast('Đã tạo album "'+trimmed+'"');
  return album.id;
}
function renameAlbum(id){
  const album = albums.find(a=>a.id===id);
  if(!album) return;
  const name = prompt('Đổi tên album:', album.name);
  if(name===null) return;
  const trimmed = name.trim();
  if(!trimmed){ showToast('Tên album không được để trống.'); return; }
  album.name = trimmed;
  saveData(); renderAlbumBar(); renderAlbumSelect();
  showToast('Đã đổi tên album.');
}
function renderAlbumSelect(){
  let html='<option value="">— Không có album —</option>';
  albums.forEach(a=>{ html+=`<option value="${a.id}">${escapeHtml(a.name)}</option>`; });
  albumSelect.innerHTML=html;
}
albumAddBtn.addEventListener('click', ()=>{
  const id=createAlbum(); if(id) albumSelect.value=id;
});

/* ----- Upload ảnh ----- */
dropZone.addEventListener('click', ()=> fileInput.click());
dropZone.addEventListener('dragover', (e)=>{ e.preventDefault(); dropZone.classList.add('drag'); });
dropZone.addEventListener('dragleave', ()=> dropZone.classList.remove('drag'));
dropZone.addEventListener('drop', (e)=>{
  e.preventDefault(); dropZone.classList.remove('drag');
  if(e.dataTransfer.files&&e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', (e)=>{ if(e.target.files&&e.target.files[0]) handleFile(e.target.files[0]); });
function handleFile(file){
  if(!file.type.startsWith('image/')){ showToast('Vui lòng chọn một tệp ảnh.'); return; }
  const reader=new FileReader();
  reader.onload=(ev)=>{
    pendingImage=ev.target.result;
    preview.src=pendingImage; preview.style.display='block';
    dropZoneText.style.display='none'; validateForm();
  };
  reader.readAsDataURL(file);
}
function validateForm(){
  const hasName=nameInput.value.trim().length>0;
  const hasCaption=captionInput.value.trim().length>0;
  submitBtn.disabled=!(pendingImage&&hasName&&hasCaption);
  return{hasName,hasCaption};
}
nameInput.addEventListener('input', ()=>{ if(nameInput.value.trim()){ nameInput.classList.remove('invalid'); nameError.classList.remove('show'); } validateForm(); });
captionInput.addEventListener('input', ()=>{ if(captionInput.value.trim()){ captionInput.classList.remove('invalid'); captionError.classList.remove('show'); } validateForm(); });

submitBtn.addEventListener('click', ()=>{
  const{hasName,hasCaption}=validateForm();
  if(!pendingImage||!hasName||!hasCaption){
    if(!hasName){ nameInput.classList.add('invalid'); nameError.classList.add('show'); }
    if(!hasCaption){ captionInput.classList.add('invalid'); captionError.classList.add('show'); }
    showToast('Vui lòng nhập đủ thông tin trước khi ghim ảnh.'); return;
  }
  const post={
    id:Date.now(), img:pendingImage,
    name:nameInput.value.trim(), caption:captionInput.value.trim(),
    albumId:albumSelect.value||null, createdAt:Date.now(),
    liked:false, likeCount:0, comments:[]
  };
  posts.unshift(post);
  saveData(); renderAlbumBar(); renderFeed(); closeModal();
  showToast('Đã ghim ảnh lên bảng!');
});

/* ----- Render feed ----- */
function renderFeed(){
  feed.innerHTML='';
  const list=currentAlbum==='all'?posts:posts.filter(p=>p.albumId===currentAlbum);
  emptyState.style.display=list.length?'none':'block';
  list.forEach(post=>{
    const album=albums.find(a=>a.id===post.albumId);
    const albumTag=album?`<span class="post-album-tag">📁 ${escapeHtml(album.name)}</span>`:'';
    const card=document.createElement('div');
    card.className='polaroid';
    const commentsHtml=post.comments.map(c=>`<div class="comment-item"><b>${escapeHtml(c.name)}:</b> ${escapeHtml(c.text)}</div>`).join('');
    card.innerHTML=
      '<div class="tape left"></div><div class="tape right"></div>'+
      '<div class="photo-frame">'+
      '<img src="'+post.img+'" alt="Ảnh đăng bởi '+escapeHtml(post.name)+'">'+
      '<span class="corner-mark tl"></span><span class="corner-mark tr"></span>'+
      '<span class="corner-mark bl"></span><span class="corner-mark br"></span>'+
      '<span class="big-heart" data-heart="'+post.id+'">♥</span>'+
      '</div>'+
      '<div class="caption">'+escapeHtml(post.caption)+'</div>'+
      '<div class="post-time">🕒 '+formatTime(post.createdAt)+albumTag+'</div>'+
      '<div class="meta-row">'+
      '<span class="author">'+escapeHtml(post.name)+'</span>'+
      '<div class="actions">'+
      '<button class="like-btn '+(post.liked?'liked':'')+'" data-id="'+post.id+'" data-action="like">♥ <span>'+post.likeCount+'</span></button>'+
      '<button class="share-btn" data-id="'+post.id+'" data-action="share">↗ Chia sẻ</button>'+
      '<button class="del-btn" data-id="'+post.id+'" data-action="delete">Gỡ</button>'+
      '<div class="share-panel" data-panel="'+post.id+'">'+
      '<button data-action="share-fb" data-id="'+post.id+'">📘 Facebook</button>'+
      '<button data-action="share-msg" data-id="'+post.id+'">💬 Messenger</button>'+
      '<button data-action="share-zalo" data-id="'+post.id+'">🔵 Zalo</button>'+
      '<div class="share-sep"></div>'+
      '<button data-action="save-img" data-id="'+post.id+'">💾 Lưu ảnh về máy</button>'+
      '<button data-action="get-link" data-id="'+post.id+'">🔗 Lấy đường dẫn</button>'+
      '<div class="share-link-box" data-linkbox="'+post.id+'">'+
      '<input type="text" readonly value="'+escapeHtml(buildPostLink(post.id))+'">'+
      '<button data-action="copy-link" data-id="'+post.id+'">Sao chép</button>'+
      '</div></div></div></div>'+
      '<div class="comments" data-comments="'+post.id+'">'+commentsHtml+
      '<div class="comment-form" data-id="'+post.id+'">'+
      '<input type="text" class="comment-input" placeholder="Viết bình luận..." data-id="'+post.id+'">'+
      '<button type="button" data-action="comment" data-id="'+post.id+'">Gửi</button>'+
      '</div></div>';
    feed.appendChild(card);
  });
}

/* ----- Tương tác feed ----- */
feed.addEventListener('click', (e)=>{
  const btn=e.target.closest('button[data-action]');
  if(!btn){
    if(!e.target.closest('.share-panel')) document.querySelectorAll('.share-panel.open').forEach(p=>p.classList.remove('open'));
    return;
  }
  const id=Number(btn.dataset.id);
  const post=posts.find(p=>p.id===id);
  if(!post) return;
  const action=btn.dataset.action;
  if(action==='like'){
    post.liked=!post.liked; post.likeCount+=post.liked?1:-1;
    if(post.likeCount<0) post.likeCount=0;
    saveData(); renderFeed();
    if(post.liked){
      const heart=feed.querySelector('.big-heart[data-heart="'+id+'"]');
      if(heart){ heart.classList.remove('burst'); void heart.offsetWidth; heart.classList.add('burst'); }
      const lb=feed.querySelector('.like-btn[data-id="'+id+'"]');
      if(lb) lb.classList.add('bump');
    }
  } else if(action==='delete'){
    posts=posts.filter(p=>p.id!==id);
    saveData(); renderAlbumBar(); renderFeed(); showToast('Đã gỡ ảnh khỏi bảng.');
  } else if(action==='share'){
    const panel=feed.querySelector('.share-panel[data-panel="'+id+'"]');
    const wasOpen=panel.classList.contains('open');
    document.querySelectorAll('.share-panel.open').forEach(p=>p.classList.remove('open'));
    if(!wasOpen) panel.classList.add('open');
  } else if(action==='share-fb'){
    openShare('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(buildPostLink(id)));
  } else if(action==='share-msg'){
    openShare('fb-messenger://share?link='+encodeURIComponent(buildPostLink(id))); showToast('Đang mở Messenger...');
  } else if(action==='share-zalo'){
    openShare('https://sp.zalo.me/plugins/share?url='+encodeURIComponent(buildPostLink(id)));
  } else if(action==='save-img'){
    const a=document.createElement('a'); a.href=post.img; a.download='khoanh-khac-'+post.id+'.jpg';
    document.body.appendChild(a); a.click(); a.remove();
    showToast('Đang tải ảnh về máy...'); btn.closest('.share-panel').classList.remove('open');
  } else if(action==='get-link'){
    feed.querySelector('.share-link-box[data-linkbox="'+id+'"]').classList.toggle('open');
  } else if(action==='copy-link'){
    const input=btn.closest('.share-link-box').querySelector('input');
    input.select(); input.setSelectionRange(0,99999);
    const finish=()=>showToast('Đã sao chép đường dẫn!');
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(input.value).then(finish).catch(()=>{ document.execCommand('copy'); finish(); });
    } else { document.execCommand('copy'); finish(); }
  } else if(action==='comment'){
    submitComment(id);
  }
});

function openShare(url){ window.open(url,'_blank','noopener,noreferrer,width=600,height=600'); }
function submitComment(id){
  const input=feed.querySelector('.comment-input[data-id="'+id+'"]');
  const post=posts.find(p=>p.id===id);
  if(!input||!post) return;
  const text=input.value.trim(); if(!text){ input.focus(); return; }
  post.comments.push({name:currentUser,text});
  saveData(); renderFeed();
  const ni=feed.querySelector('.comment-input[data-id="'+id+'"]'); if(ni) ni.focus();
}
feed.addEventListener('keydown',(e)=>{
  if(e.key==='Enter'&&e.target.classList.contains('comment-input')){ e.preventDefault(); submitComment(Number(e.target.dataset.id)); }
});

document.addEventListener('click',(e)=>{
  if(!e.target.closest('.actions')) document.querySelectorAll('.share-panel.open').forEach(p=>p.classList.remove('open'));
});

/* ----- Toolbar / Menu ----- */
const homeBtn        = document.getElementById('homeBtn');
const menuToggleBtn  = document.getElementById('menuToggleBtn');
const menuDropdown   = document.getElementById('menuDropdown');
const menuHomeBtn    = document.getElementById('menuHomeBtn');
const menuNewAlbumBtn= document.getElementById('menuNewAlbumBtn');
const menuClearBtn   = document.getElementById('menuClearBtn');

function goHome(){
  menuDropdown.classList.remove('open'); framePanel.classList.remove('open');
  document.querySelectorAll('.share-panel.open').forEach(p=>p.classList.remove('open'));
  currentAlbum='all'; renderAlbumBar(); renderFeed(); saveData();
  document.querySelector('.board-wrap').scrollIntoView({behavior:'smooth',block:'start'});
  showToast('🏠 Đã về trang chủ');
}
menuToggleBtn.addEventListener('click',(e)=>{ e.stopPropagation(); menuDropdown.classList.toggle('open'); framePanel.classList.remove('open'); });
menuHomeBtn.addEventListener('click',()=>{ goHome(); menuDropdown.classList.remove('open'); });
menuNewAlbumBtn.addEventListener('click',()=>{ menuDropdown.classList.remove('open'); createAlbum(); });
menuClearBtn.addEventListener('click',()=>{
  menuDropdown.classList.remove('open');
  if(confirm('Xóa toàn bộ ảnh và album của tài khoản "'+currentUser+'"?')){
    posts=[]; albums=[]; currentAlbum='all';
    localStorage.removeItem(DATA_KEY);
    renderAlbumBar(); renderAlbumSelect(); renderFeed();
    showToast('Đã xóa toàn bộ dữ liệu.');
  }
});
homeBtn.addEventListener('click', goHome);
document.addEventListener('click',(e)=>{ if(!e.target.closest('.menu-dropdown')) menuDropdown.classList.remove('open'); });

/* ----- Khởi tạo ----- */
loadData();
renderFramePanel();
renderAlbumBar();
renderAlbumSelect();
renderFeed();
setInterval(()=>{ if(posts.length) renderFeed(); }, 60000);

} // end initApp

/* ========== KHỞI ĐỘNG NẾU ĐÃ CÓ SESSION ========== */
const existingSession = getSession();
if(existingSession){
  const users = loadUsers();
  if(users[existingSession]){
    startApp(existingSession);
  } else {
    clearSession();
  }
}

/* ========== HELPERS GLOBAL ========== */
const toast = document.getElementById('toast');
function showToast(msg){
  toast.textContent=msg; toast.classList.add('show');
  setTimeout(()=>toast.classList.remove('show'),2400);
}
function formatTime(ts){
  const d=new Date(ts), now=Date.now(), diff=Math.floor((now-ts)/1000);
  if(diff<60) return 'vừa xong';
  if(diff<3600) return Math.floor(diff/60)+' phút trước';
  if(diff<86400) return Math.floor(diff/3600)+' giờ trước';
  const pad=n=>(n<10?'0':'')+n;
  return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function buildPostLink(id){
  return (location.href.split('#')[0]||'https://khoanhkhac.app/')+'#anh-'+id;
}
function escapeHtml(str){
  const div=document.createElement('div'); div.textContent=str==null?'':str; return div.innerHTML;
}

})();