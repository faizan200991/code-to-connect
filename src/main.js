import './style.css';
import { auth, db, missingConfig } from './firebase.js';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, setDoc, serverTimestamp } from 'firebase/firestore';

const $ = id => document.getElementById(id);
const show = (id, visible) => { $(id).hidden = !visible; };
const message = (text, error = false) => {
  $('notice').textContent = text;
  $('notice').classList.toggle('error', error);
  show('notice', Boolean(text));
};
const errors = {
  'auth/invalid-credential': 'Incorrect email or password, or account not found.',
  'auth/email-already-in-use': 'Account already exists. Try signing in.',
  'auth/operation-not-allowed': 'Enable Email/Password in Firebase Authentication.',
  'auth/network-request-failed': 'Network request failed. Check your internet connection.',
  'auth/unauthorized-domain': 'Check Firebase Authentication authorized domains.',
  'permission-denied': 'Permission denied. Check the published Firestore rules and admin UID.',
  'unavailable': 'Firebase is temporarily unavailable. Try again.',
};
const report = error => message(errors[error.code] || `Operation failed (${error.code || 'unknown error'}). Check the setup guide.`, true);
let user = null;
let session = 0;
let isAdmin = false;

async function busy(button, task) {
  button.disabled = true;
  try { await task(); } catch (error) { report(error); } finally { button.disabled = false; }
}

async function readOwn() {
  if (!user) return;
  const uid = user.uid;
  const snapshot = await getDoc(doc(db, 'registrations', uid));
  if (user?.uid !== uid) return;
  show('own-details', snapshot.exists());
  $('own-status').textContent = snapshot.exists() ? 'Saved in Cloud Firestore.' : 'No registration yet.';
  if (snapshot.exists()) {
    const data = snapshot.data();
    $('saved-name').textContent = data.name;
    $('saved-programme').textContent = data.programme;
    $('saved-level').textContent = data.level;
    $('name').value = data.name;
    $('programme').value = data.programme;
    $('level').value = data.level;
  }
}

async function readAdmin() {
  if (!user || !isAdmin) return;
  const uid = user.uid;
  const snapshot = await getDocs(collection(db, 'registrations'));
  if (user?.uid !== uid || !isAdmin) return;
  const rows = snapshot.docs.map(item => item.data()).sort((a,b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
  $('admin-rows').replaceChildren();
  for (const row of rows) {
    const tr = document.createElement('tr');
    for (const value of [row.name, row.programme, row.level, row.updatedAt?.toDate().toLocaleString() || 'Pending']) {
      const td = document.createElement('td');
      td.textContent = value; // Treat student input as text, not executable HTML.
      tr.append(td);
    }
    $('admin-rows').append(tr);
  }
  $('admin-status').textContent = `${rows.length} registration(s) loaded from Firestore.`;
}

if (!auth) {
  message(`Firebase setup is missing: ${missingConfig.join(', ')}. Copy .env.example to .env.local, fill the four values, then restart Vite.`, true);
} else {
  $('auth-form').addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.submitter || $('auth-form').querySelector('button');
    const email = $('email').value.trim();
    const password = $('password').value;
    const register = button.value === 'register';
    await busy(button, async () => {
      message('');
      if (register) await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
      $('auth-form').reset();
    });
  });

  $('logout').addEventListener('click', () => busy($('logout'), () => signOut(auth)));
  $('refresh-own').addEventListener('click', () => busy($('refresh-own'), readOwn));
  $('refresh-admin').addEventListener('click', () => busy($('refresh-admin'), readAdmin));
  $('registration-form').addEventListener('submit', async event => {
    event.preventDefault();
    if (!user) return;
    const button = event.submitter || $('registration-form').querySelector('button');
    const uid = user.uid;
    const name = $('name').value.trim();
    if (!name) { message('Enter a name.', true); return; }
    await busy(button, async () => {
      // One document per authenticated account; rules verify UID and fields.
      await setDoc(doc(db, 'registrations', uid), {
        name, programme: $('programme').value, level: $('level').value,
        updatedAt: serverTimestamp(),
      });
      if (user?.uid !== uid) return;
      message('Registration saved successfully.');
      await readOwn();
      if (isAdmin) await readAdmin();
    });
  });

  onAuthStateChanged(auth, async currentUser => {
    const currentSession = ++session;
    user = currentUser;
    isAdmin = false;
    show('auth-panel', !user);
    show('dashboard', Boolean(user));
    show('admin-panel', false);
    show('own-details', false);
    $('registration-form').reset();
    $('admin-rows').replaceChildren();
    $('own-status').textContent = 'Loading…';
    $('role').textContent = 'Student';
    message('');
    if (!user) return;
    $('session-email').textContent = user.email || '';
    try {
      const admin = await getDoc(doc(db, 'admins', user.uid));
      if (currentSession !== session) return;
      isAdmin = admin.exists();
      $('role').textContent = isAdmin ? 'Admin' : 'Student';
      show('admin-panel', isAdmin);
      await readOwn();
      if (currentSession === session && isAdmin) await readAdmin();
    } catch (error) { if (currentSession === session) report(error); }
  });
}
