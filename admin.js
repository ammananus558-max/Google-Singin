// Firebase settings are the same project settings used by the user login page.
const firebaseConfig = {
  apiKey: "AIzaSyA-_k9vzh_fEe9DXQ3oouozVUOIsCOYxTQ",
  authDomain: "singin-18deb.firebaseapp.com",
  databaseURL: "https://singin-18deb-default-rtdb.firebaseio.com",
  projectId: "singin-18deb",
  storageBucket: "singin-18deb.firebasestorage.app",
  messagingSenderId: "464084430227",
  appId: "1:464084430227:web:115204279c465bcf4fcc66",
  measurementId: "G-PLX8PXK1W4"
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

const loginPanel = document.getElementById("adminLogin");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");
const googleButton = document.getElementById("googleButton");
const tableBody = document.getElementById("usersTable");
const searchInput = document.getElementById("searchUsers");
let allUsers = [];

function message(text) { loginMessage.textContent = text; }
function setBusy(busy) {
  loginButton.disabled = busy;
  googleButton.disabled = busy;
}
function showLogin(text = "") {
  dashboard.classList.add("hidden");
  loginPanel.classList.remove("hidden");
  message(text);
}
function showDashboard(user) {
  loginPanel.classList.add("hidden");
  dashboard.classList.remove("hidden");
  document.getElementById("adminEmail").textContent = user.email || "Admin account";
  document.getElementById("adminName").textContent = user.displayName || "Administrator";
  document.getElementById("adminAvatar").textContent = (user.displayName || user.email || "A").charAt(0).toUpperCase();
  loadUsers();
}
async function checkAdmin(user) {
  if (!user) { showLogin(); return; }
  try {
    const snapshot = await db.ref("admins/" + user.uid).once("value");
    if (snapshot.val() === true) showDashboard(user);
    else {
      await auth.signOut();
      showLogin("This account is not approved as an administrator.");
    }
  } catch (error) {
    showLogin("Access check failed. Confirm that Firebase Database Rules are installed.");
    console.error(error);
  }
}
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setBusy(true); message("");
  try {
    await auth.signInWithEmailAndPassword(
      document.getElementById("email").value.trim(),
      document.getElementById("password").value
    );
  } catch (error) { message(error.message || "Sign in failed."); }
  finally { setBusy(false); }
});
googleButton.addEventListener("click", async () => {
  setBusy(true); message("");
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await auth.signInWithPopup(provider);
  } catch (error) { message(error.message || "Google sign in failed."); }
  finally { setBusy(false); }
});
auth.onAuthStateChanged(checkAdmin);
document.getElementById("logoutButton").addEventListener("click", () => auth.signOut());

function renderUsers() {
  const term = searchInput.value.trim().toLowerCase();
  const filtered = allUsers.filter(user =>
    (user.name || "").toLowerCase().includes(term) ||
    (user.email || "").toLowerCase().includes(term) ||
    (user.uid || "").toLowerCase().includes(term)
  );
  tableBody.replaceChildren();
  if (!filtered.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5; cell.className = "empty"; cell.textContent = "No matching users found.";
    row.appendChild(cell); tableBody.appendChild(row); return;
  }
  filtered.forEach(user => {
    const row = document.createElement("tr");
    const userCell = document.createElement("td");
    const wrap = document.createElement("div"); wrap.className = "user-cell";
    const avatar = document.createElement("img"); avatar.className = "user-avatar";
    avatar.src = user.photoURL || ""; avatar.alt = ""; avatar.onerror = () => { avatar.style.display = "none"; };
    const details = document.createElement("span");
    const name = document.createElement("strong"); name.textContent = user.name || "Unnamed user";
    const email = document.createElement("small"); email.textContent = user.email || "No email";
    details.append(name, email); wrap.append(avatar, details); userCell.appendChild(wrap);
    const providerCell = document.createElement("td");
    const badge = document.createElement("span"); badge.className = "provider"; badge.textContent = user.provider || "Unknown";
    providerCell.appendChild(badge);
    const dateCell = document.createElement("td"); dateCell.textContent = user.lastLogin ? new Date(user.lastLogin).toLocaleString() : "—";
    const uidCell = document.createElement("td"); uidCell.textContent = user.uid || "—";
    const actionCell = document.createElement("td");
    const remove = document.createElement("button"); remove.className = "delete-btn"; remove.type = "button"; remove.textContent = "Remove profile";
    remove.addEventListener("click", async () => {
      if (!confirm("Remove this user's database profile? Their Firebase Auth account will remain active.")) return;
      try { await db.ref("users/" + user.uid).remove(); }
      catch (error) { alert("Could not remove profile. Check Database Rules."); console.error(error); }
    });
    actionCell.appendChild(remove); row.append(userCell, providerCell, dateCell, uidCell, actionCell); tableBody.appendChild(row);
  });
}
function loadUsers() {
  db.ref("users").on("value", snapshot => {
    const data = snapshot.val() || {};
    allUsers = Object.entries(data).map(([uid, value]) => ({ uid, ...value }));
    document.getElementById("totalUsers").textContent = allUsers.length;
    document.getElementById("googleUsers").textContent = allUsers.filter(user => user.provider === "Google").length;
    document.getElementById("emailUsers").textContent = allUsers.filter(user => user.provider === "Email/Gmail").length;
    renderUsers();
  }, error => {
    tableBody.innerHTML = '<tr><td colspan="5" class="empty">Unable to load users. Check Firebase Database Rules.</td></tr>';
    console.error(error);
  });
}
searchInput.addEventListener("input", renderUsers);
