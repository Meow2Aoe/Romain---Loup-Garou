const FIREBASE_CONFIG = {
	apiKey: "AIzaSyDEdV_qlV4kc4KeJakHaWLJcbVJWhdkwTg",
	authDomain: "romain-loup-garou.firebaseapp.com",
	databaseURL: "https://romain-loup-garou-default-rtdb.europe-west1.firebasedatabase.app",
	projectId: "romain-loup-garou",
	storageBucket: "romain-loup-garou.firebasestorage.app",
	messagingSenderId: "124234696098",
	appId: "1:124234696098:web:6a755cb077a7a27b159efb"
};
const ADMIN_USERNAME = 'Nath';
const FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/13.4.0/';
const EMAIL_DOMAIN = 'example.com';
const THEME_KEY = 'la-veillee-theme-v1';
const SET_KEYS = new Set(['players', 'dead', 'lovers', 'doused']);
const MAX_OPS_PER_SYNC = 250;
const ROLE_INFO = {
	'Loup-garou': 'Se réveille pendant le tour des loups et choisit une victime à dévorer.',
	'Villageois': 'Aucun pouvoir. Trouvez les loups et solotaire pendant le jour.',
	'Voyante': "À chaque nuit vous pouvez voir le rôle de quelqu'un.",
	'Sorcière': "Possède une potion qui ramène à la vie et une potion qui tue quelqu'u",
	'Chasseur': 'Après sa mort, il peut tirer sur un joueur et le tuer.',
	'Cupidon': 'Lors de la première nuit, il désigne deux amoureux.',
	'Petite fille': 'Peut discrètement espionner les loups pendant leur tour.',
	'Ancien': 'Résiste à une première attaque des loups-garous, mais si il est tué par le village tout les villageois perdent leurs pouvoirs',
	'Salvateur': 'Protège un joueur contre les attaques des loups garous.',
	'Montreur d’ours': 'Choisit trois personnes pendant la nuit. Si au moins une est un loup, le maître du jeu annonce un grondement.',
	'Enfant sauvage': 'Choisit un modèle au début de la partie et rejoint les loups si ce modèle meurt.',
	'Chien-loup': 'Choisit au début de la partie de rejoindre le village ou les loups-garous.',
	"L'infect père des loups": 'Peut infecter une victime des loups une fois dans la partie au lieu de la tuer.',
	'Grand méchant loup': 'Peut choisir une victime supplémentaire tant qu’aucun loup-garou n’a été éliminé.',
	'Loup-garou blanc': 'Loup solitaire qui peut éliminer un loup-garou une nuit sur deux.',
	'Ange': 'Remporte la partie s’il est éliminé lors du premier vote du village.',
	'Pyromane': "Peut mettre de l'essence sur des joueurs puis peut enflammer ces joueurs.",
	'Dormeur': "Choisit une personne qui ne pourra pas parler pendant le prochain jour. La personne n'a pas accès au vote, y compris à celle du maire.",
	'Tripidon': 'Désigne trois amoureux pendant la première nuit.',
	'Voyeur': 'Observe si la personne choisie a utilisé un pouvoir ou a été ciblée par les loups pendant la nuit.',
	'Goblin': 'Désigne une personne dont il mangera la nourriture; cette action se déroule irl.',
	'Usurpateur': 'Vole un vêtement à une personne et en copie le rôle pour un tour puis le mj applique ses effets.',
	'Loup-garou voyante': 'Loup-garou qui découvre chaque nuit le rôle d’un joueur, juste avant le réveil des loups. Elle ne vote pas pour dévorer, sauf si elle abandonne définitivement son pouvoir pendant son tour.',
	'Chaise longue': 'Chaque nuit, change de place irl avec une autre personne. Le maître du jeu confirme le déplacement.',
	'Doduick': 'Doit énoncer à l’oral une notion de SES pendant la nuit. Le mj décide avant le début du jour s’il survit.'
};
const ROLE_CATEGORIES = {
	Vanilla: [
		{ name: 'Village', roles: ['Villageois', 'Voyante', 'Sorcière', 'Chasseur', 'Cupidon', 'Petite fille', 'Ancien', 'Salvateur', 'Montreur d’ours'] },
		{ name: 'Ambigus', roles: ['Enfant sauvage', 'Chien-loup'] },
		{ name: 'Loups-garous', roles: ['Loup-garou', "L'infect père des loups", 'Grand méchant loup'] },
		{ name: 'Solitaires', roles: ['Loup-garou blanc', 'Ange', 'Pyromane'] }
	],
	Custom: [
		{ name: 'Village', roles: ['Dormeur', 'Tripidon', 'Voyeur', 'Goblin', 'Usurpateur', 'Doduick', 'Chaise longue'] },
		{ name: 'Loups-garous', roles: ['Loup-garou voyante'] }
	]
};
const INFECT_ROLE = "L'infect père des loups";
const WOLF_SEER = 'Loup-garou voyante';
const PACK_ROLES = ['Loup-garou', "L'infect père des loups", 'Grand méchant loup'];
const WOLF_CAMP = [...PACK_ROLES, WOLF_SEER];
const NIGHT_ORDER = [
	{ role: 'Usurpateur', prompt: 'Choisis la personne dont tu copieras le rôle pour un tour. Le MJ appliquera les effets.' },
	{ role: 'Cupidon', firstNight: true, prompt: 'Désigne deux joueurs qui seront amoureux.' },
	{ role: 'Tripidon', firstNight: true, prompt: 'Désigne trois joueurs qui formeront un trouple.' },
	{ role: 'Amoureux', firstNight: true, gmOnly: true, when: game => game.players.some(player => isAlive(player) && ['Cupidon', 'Tripidon'].includes(game.assignments[player])), prompt: 'Les amoureux se réveillent et se reconnaissent. Le MJ confirme quand c’est fait.' },
	{ role: 'Goblin', gmOnly: true, prompt: 'Choisis la personne dont tu mangeras la nourriture en présentiel.' },
	{ role: 'Chaise longue', gmOnly: true, prompt: 'La Chaise longue change de place en présentiel avec une autre personne. Le MJ confirme le déplacement.' },
	{ role: 'Voyante', prompt: 'Choisis un joueur dont tu veux voir le rôle.' },
	{ role: 'Montreur d’ours', prompt: 'Choisis trois personnes. Le maître du jeu annoncera un grondement si un loup est parmi elles.' },
	{ role: 'Enfant sauvage', firstNight: true, prompt: 'Choisis le joueur qui sera ton modèle.' },
	{ role: 'Chien-loup', firstNight: true, prompt: 'Choisis si tu rejoins le village ou les loups-garous.' },
	{ role: 'Salvateur', prompt: 'Choisis un joueur à protéger pour cette nuit.' },
	{ role: 'Dormeur', prompt: 'Choisis la personne qui ne pourra pas parler au prochain tour de parole. Elle garde son droit de vote.' },
	{ role: WOLF_SEER, prompt: 'Choisis un joueur dont tu veux voir le rôle, ou abandonne définitivement ton pouvoir pour voter avec la meute dès cette nuit.' },
	{ role: 'Loups-garous', roles: PACK_ROLES, prompt: 'Les loups se réveillent ensemble et choisissent une victime. La Petite Fille peut les espionner en même temps.' },
	{ role: "L'infect père des loups", when: game => !game.infectionUsed, prompt: 'L’infect père des loups peut infecter la victime de la meute au lieu de la tuer (une seule fois par partie).' },
	{ role: 'Loup-garou blanc', everyOtherNight: true, prompt: 'Choisis un loup-garou à éliminer.' },
	{ role: 'Grand méchant loup', prompt: 'Le grand méchant loup peut choisir une victime supplémentaire.' },
	{ role: 'Sorcière', prompt: 'La sorcière peut utiliser une potion de vie ou de mort.' },
	{ role: 'Pyromane', prompt: 'Marque une personne avec de l’essence ou enflamme les personnes déjà marquées.' },
	{ role: 'Voyeur', prompt: 'Observe si la personne choisie utilise un pouvoir ou est ciblée par les loups cette nuit.' },
	{ role: 'Doduick', gmOnly: true, prompt: 'Le joueur doit énoncer à l’oral une notion de SES. Le MJ décide s’il survit.' }
];
const DEFAULT_ROLES = Object.fromEntries(Object.keys(ROLE_INFO).map(role => [role, 0]));
let data = { users: [], currentUser: null, game: null, online: [] };
let authMode = 'login';
let roleCategoryOpenState = new Set();
let fb = null;
let uid = '';
let booting = true;
let bootError = '';
let pendingName = '';
let usersByUid = {};
let presenceUids = [];
let listeners = [];
let gameLoaded = false;
let deferredGame;
let connectedOnce = false;
let base = null;
let pending = [];
let inflight = null;
let connectionLost = false;
let sandbox = null; // mode test de l'admin : partie fictive gardée sur cet appareil, jamais envoyée à Firebase

function clone(value) { return value === undefined ? null : JSON.parse(JSON.stringify(value)); }
function same(left, right) { return JSON.stringify(left) === JSON.stringify(right); }
function isObj(value) { return Boolean(value) && typeof value === 'object' && !Array.isArray(value); }

function diffGame(before, after, path = [], ops = []) {
	if (same(before, after)) return ops;
	if (path.length < 7 && isObj(before) && isObj(after) && !Object.keys(after).includes('') && !Object.keys(before).includes('')) {
		for (const key of Object.keys(before)) {
			if (!Object.hasOwn(after, key)) ops.push({ p: [...path, key], d: 1 });
		}
		for (const key of Object.keys(after)) {
			if (!Object.hasOwn(before, key)) ops.push({ p: [...path, key], v: after[key] });
			else diffGame(before[key], after[key], [...path, key], ops);
		}
		return ops;
	}
	if (path.length && Array.isArray(before) && Array.isArray(after)) {
		const op = arrayOp(before, after, path[path.length - 1]);
		if (op) { ops.push({ p: path, ...op }); return ops; }
	}
	ops.push({ p: path, v: after });
	return ops;
}
function arrayOp(before, after, key) {
	const afterSigs = after.map(item => JSON.stringify(item));
	const pool = afterSigs.slice();
	const kept = [];
	const rem = [];
	before.forEach(item => {
		const sig = JSON.stringify(item);
		const index = pool.indexOf(sig);
		if (index >= 0) { pool.splice(index, 1); kept.push(sig); } else rem.push(item);
	});
	const added = after.length - kept.length;
	const op = {};
	if (rem.length) op.rem = rem;
	if (same(afterSigs.slice(added), kept)) {
		if (added) { op.add = after.slice(0, added); op.front = 1; }
	} else if (same(afterSigs.slice(0, kept.length), kept)) {
		if (added) op.add = after.slice(kept.length);
	} else return null;
	if (op.add && SET_KEYS.has(key)) op.uniq = 1;
	return op;
}
function applyLeaf(current, op) {
	if (Object.hasOwn(op, 'add') || Object.hasOwn(op, 'rem')) {
		const list = Array.isArray(current) ? current.slice() : [];
		for (const item of op.rem || []) {
			const sig = JSON.stringify(item);
			const index = list.findIndex(existing => JSON.stringify(existing) === sig);
			if (index >= 0) list.splice(index, 1);
		}
		let add = op.add || [];
		if (op.uniq) {
			const known = new Set(list.map(item => JSON.stringify(item)));
			add = add.filter(item => { const sig = JSON.stringify(item); if (known.has(sig)) return false; known.add(sig); return true; });
		}
		return op.front ? [...clone(add), ...list] : [...list, ...clone(add)];
	}
	if (Object.hasOwn(op, 'v')) return clone(op.v);
	return current;
}
function applyAt(node, path, index, op) {
	if (index === path.length) return applyLeaf(node, op);
	if (!isObj(node)) return node;
	const key = path[index];
	if (index === path.length - 1) {
		if (op.d) delete node[key]; else node[key] = applyLeaf(Object.hasOwn(node, key) ? node[key] : null, op);
		return node;
	}
	if (!Object.hasOwn(node, key)) return node;
	node[key] = applyAt(node[key], path, index + 1, op);
	return node;
}
function applyOp(game, op) {
	const next = applyAt(game, op.p, 0, op);
	return next === null || isObj(next) ? next : game;
}

function usernameEmail(username) {
	const lower = username.toLowerCase();
	if (/^[a-z0-9_-]+$/.test(lower)) return `${lower}@${EMAIL_DOMAIN}`;
	const hex = [...new TextEncoder().encode(lower)].map(byte => byte.toString(16).padStart(2, '0')).join('');
	return `x.${hex}@${EMAIL_DOMAIN}`;
}
function authMessage(error) {
	const code = String(error?.code || '');
	if (code.includes('email-already-in-use')) return 'Cet identifiant est déjà pris.';
	if (/invalid-credential|wrong-password|user-not-found|invalid-login|invalid-email/.test(code)) return 'Identifiant ou mot de passe incorrect.';
	if (code.includes('weak-password')) return 'Le mot de passe doit contenir au moins 6 caractères.';
	if (code.includes('too-many-requests')) return 'Trop d’essais. Réessaie dans quelques minutes.';
	if (code.includes('network-request-failed')) return 'Impossible de joindre le serveur. Vérifie ta connexion internet.';
	if (/operation-not-allowed|configuration-not-found/.test(code)) return 'La connexion par e-mail / mot de passe n’est pas activée dans Firebase.';
	if (/api-key|invalid-app/.test(code)) return 'La configuration Firebase du site est incorrecte.';
	if (code.includes('permission-denied') || /permission/i.test(String(error?.message))) return 'Accès refusé par Firebase : vérifie les règles de la base de données.';
	return error?.message || 'Erreur inattendue.';
}
async function startFirebase() {
	if (String(FIREBASE_CONFIG.apiKey).includes('A_REMPLIR')) {
		booting = true; bootError = 'Le site n’est pas encore relié à Firebase : remplis FIREBASE_CONFIG au début du script de index.html.';
		return render();
	}
	try {
		const [appSdk, authSdk, dbSdk] = await Promise.all(['app', 'auth', 'database'].map(name => import(`${FIREBASE_SDK}firebase-${name}.js`)));
		const app = appSdk.initializeApp(FIREBASE_CONFIG);
		fb = { ...authSdk, ...dbSdk, auth: authSdk.getAuth(app), db: dbSdk.getDatabase(app) };
	} catch (error) {
		bootError = 'Impossible de charger Firebase. Vérifie ta connexion internet puis recharge la page.';
		return render();
	}
	fb.onValue(fb.ref(fb.db, '.info/connected'), snapshot => {
		const connected = snapshot.val() === true;
		if (connected) connectedOnce = true;
		if (connected && uid) markPresence();
		const lost = connectedOnce && !connected;
		if (lost !== connectionLost) { connectionLost = lost; renderRemote(); }
	});
	fb.onAuthStateChanged(fb.auth, account => { account ? openSession(account) : closeSession(); });
}
function dbRef(path) { return fb.ref(fb.db, path); }
function listen(path, callback) {
	listeners.push(fb.onValue(dbRef(path), snapshot => callback(snapshot.val()), error => {
		bootError = authMessage(error); booting = true; render();
	}));
}
function stopListening() { listeners.forEach(stop => stop()); listeners = []; }
async function openSession(account) {
	if (uid === account.uid) return;
	stopListening();
	uid = account.uid;
	booting = true; bootError = ''; gameLoaded = false; render();
	try {
		let name = (await fb.get(dbRef(`users/${uid}/name`))).val();
		if (!name && pendingName && usernameEmail(pendingName) === account.email) {
			try { await fb.set(dbRef(`usernames/${pendingName.toLowerCase()}`), uid); }
			catch (_) { throw new Error('Cet identifiant est déjà pris.'); }
			name = pendingName;
			await fb.set(dbRef(`users/${uid}`), { name });
		}
		if (!name) throw new Error('Profil introuvable pour ce compte.');
		fb.set(dbRef(`usernames/${name.toLowerCase()}`), uid).catch(() => {});
		data.currentUser = name;
		usersByUid[uid] = { name };
	} catch (error) {
		bootError = authMessage(error);
		return render();
	}
	pendingName = '';
	listen('users', value => { usersByUid = value || {}; refreshPeople(); });
	listen('presence', value => { presenceUids = Object.keys(value || {}); refreshPeople(); });
	listen('game', value => receiveGame(value));
	markPresence();
}
function closeSession() {
	stopListening();
	uid = '';
	data = { users: [], currentUser: null, game: null, online: [] };
	usersByUid = {}; presenceUids = []; base = null; pending = []; deferredGame = undefined;
	booting = false; bootError = ''; gameLoaded = false;
	render();
}
function markPresence() {
	const presence = dbRef(`presence/${uid}`);
	fb.onDisconnect(presence).remove().then(() => fb.set(presence, true)).catch(() => {});
}
function refreshPeople() {
	const users = Object.values(usersByUid).filter(item => typeof item?.name === 'string')
		.map(item => ({ username: item.name, admin: item.name.toLowerCase() === ADMIN_USERNAME.toLowerCase() }))
		.sort((left, right) => left.username.localeCompare(right.username, 'fr'));
	const online = presenceUids.map(id => usersByUid[id]?.name).filter(Boolean).sort();
	if (sandbox) { sandbox.realUsers = users; sandbox.realOnline = online; return; }
	if (same(users, data.users) && same(online, data.online)) return;
	data.users = users; data.online = online;
	if (gameLoaded) renderRemote();
}
function parseGame(raw) {
	if (typeof raw !== 'string') return null;
	try { const game = cleanStrings(JSON.parse(raw)); return isObj(game) ? game : null; } catch (_) { return null; }
}
const UNSAFE_CHARS = { '<': '‹', '>': '›', '"': '”', '`': 'ʼ', '&': '＆' };
function cleanText(text) { return text.replace(/[<>"`&]/g, char => UNSAFE_CHARS[char]); }
function cleanStrings(value) {
	if (typeof value === 'string') return cleanText(value);
	if (Array.isArray(value)) return value.map(cleanStrings);
	if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [cleanText(key), cleanStrings(item)]));
	return value;
}
function receiveGame(raw) {
	if (sandbox) { sandbox.latestRaw = raw; return; }
	if (inflight) { deferredGame = raw; return; }
	let game = parseGame(raw);
	for (const op of pending) game = applyOp(game, op);
	const changed = !same(game, clone(data.game));
	data.game = game;
	base = clone(game);
	const first = !gameLoaded;
	gameLoaded = true;
	if (first) { booting = false; render(); } else if (changed) renderRemote();
}
function save() {
	if (sandbox) return sandboxSave();
	if (!uid) return;
	const ops = diffGame(base, clone(data.game));
	base = clone(data.game);
	if (!ops.length) return;
	pending.push(...ops);
	sync();
}
function sync() {
	if (!uid || !fb) return Promise.resolve();
	if (inflight) return inflight;
	inflight = (async () => {
		while (uid && pending.length) {
			const sent = pending.splice(0, MAX_OPS_PER_SYNC);
			try {
				const result = await fb.runTransaction(dbRef('game'), current => {
					let game = parseGame(current);
					for (const op of sent) game = applyOp(game, op);
					return game === null ? null : JSON.stringify(game);
				}, { applyLocally: false });
				if (deferredGame === undefined) deferredGame = result.snapshot.val();
			} catch (error) {
				pending = sent.concat(pending);
				toast(/permission/i.test(String(error?.message)) ? 'Modification refusée par Firebase.' : 'Synchronisation impossible, nouvel essai…');
				await new Promise(resolve => setTimeout(resolve, 3000));
			}
		}
	})().finally(() => {
		inflight = null;
		if (deferredGame !== undefined) { const raw = deferredGame; deferredGame = undefined; receiveGame(raw); }
	});
	return inflight;
}
async function flush() {
	for (let attempt = 0; attempt < 6 && uid && (inflight || pending.length); attempt++) await sync();
}
function onlineUsers() { return data.online.slice(); }
function renderRemote() {
	const app = document.getElementById('app');
	const active = document.activeElement;
	const activeId = active && app.contains(active) ? active.id : '';
	const fields = [...app.querySelectorAll('select[id], input[id]')]
		.filter(field => field.type !== 'number' || field === active)
		.map(field => [field.id, field.type === 'checkbox' ? field.checked : field.value]);
	const scroll = window.scrollY;
	render();
	for (const [id, value] of fields) {
		const field = document.getElementById(id);
		if (!field) continue;
		if (field.type === 'checkbox') field.checked = value;
		else if (field.tagName === 'SELECT') { if ([...field.options].some(option => option.value === value && !option.disabled)) field.value = value; }
		else field.value = value;
	}
	if (activeId) document.getElementById(activeId)?.focus({ preventScroll: true });
	window.scrollTo(0, scroll);
}
function setTheme(theme) {
	document.documentElement.dataset.theme = theme;
	localStorage.setItem(THEME_KEY, theme);
	document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#171717' : '#ffffff';
	const button = document.getElementById('theme-toggle');
	if (button) {
		button.innerHTML = themeLabel(theme);
		button.setAttribute('aria-label', theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre');
	}
}
function themeLabel(theme) { return theme === 'dark' ? '<span class="label-long">Clair</span><span class="label-short">L</span>' : '<span class="label-long">Sombre</span><span class="label-short">S</span>'; }
function toggleTheme() { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); }
function esc(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }
function jsArg(value) { return esc(JSON.stringify(String(value ?? ''))); }
function user() { return data.users.find(item => item.username === data.currentUser) || null; }
function isAdmin() { return !sandbox && Boolean(user()?.admin); }
function isGM() { return data.game?.gameMaster === data.currentUser; }
function canManage() { return isAdmin() || isGM(); }
function isAlive(name) { return !data.game?.dead.includes(name); }
function hasNightRole(role) {
	const game = data.game;
	const stage = currentStages()[game.stage];
	if (!stage) return false;
	const roles = stage.roles || [stage.role];
	return game.players.includes(data.currentUser) && isAlive(data.currentUser) && roles.includes(game.assignments[data.currentUser]) && (role === stage.role || roles.includes(role));
}
function canSubmitRoleAction(role) {
	const stage = currentStages()[data.game?.stage];
	if (!stage || stage.role !== role) return false;
	if (stage.gmOnly) return canManage();
	return hasNightRole(role);
}
function nightActionKey(role) { return role === 'Loups-garous' ? 'Loups' : role; }
function nightActionSubmitted(game, role) {
	const action = game.actions[nightActionKey(role)];
	if (!action) return false;
	return role !== 'Doduick' || typeof action.survives === 'boolean';
}
function setError(message) { const el = document.getElementById('form-error'); if (el) el.textContent = message; }
function villageHistory(game) {
	return (game.history || []).filter(entry => !/sont liés par Cupidon\.|Tripidon a formé un trouple\./.test(entry));
}
function recordAudit(message) {
	const game = data.game;
	if (!Array.isArray(game.auditHistory)) game.auditHistory = [];
	game.auditHistory.unshift({ message, actor: data.currentUser, round: game.round, phase: game.phase, timestamp: Date.now() });
}
function describeNightAction(role, action) {
	const names = values => (values || []).filter(Boolean).join(', ');
	switch (role) {
		case 'Cupidon': return `lie ${(action.players || []).filter(Boolean).join(' et ')}.`;
		case 'Tripidon': return `forme un trouple avec ${names(action.players)}.`;
		case 'Loup-garou voyante': return action.renounced ? 'abandonne son pouvoir pour voter avec la meute.' : `observe ${action.target} (rôle : ${action.role || 'non attribué'}).`;
		case 'Voyante': return `observe ${action.target} (rôle : ${action.role || 'non attribué'}).`;
		case 'Loups-garous': return `choisit ${action.target || 'aucune cible'} comme victime${action.infect ? ' et tente de l’infecter' : ''}${action.extraTarget ? `; victime supplémentaire : ${action.extraTarget}` : ''}.`;
		case 'Salvateur': return `protège ${action.target}.`;
		case 'Enfant sauvage': return `choisit ${action.model} comme modèle.`;
		case 'Chien-loup': return `choisit le camp ${action.camp === 'Loup-garou' ? 'des loups-garous' : 'du village'}.`;
		case 'Montreur d’ours': return `observe ${names(action.targets)}; ${action.growls ? 'l’ours gronde' : 'l’ours ne gronde pas'}.`;
		case 'Dormeur': return `empêche ${action.target} de parler au prochain tour.`;
		case 'Voyeur': return `observe ${action.target} : ${action.usedPower ? 'pouvoir utilisé' : 'aucun pouvoir repéré'}, ${action.targetedByWolves ? 'ciblé(e) par les loups' : 'non ciblé(e) par les loups'}.`;
		case 'Goblin': return `prévoit de manger la nourriture de ${action.target} (en présentiel).`;
		case 'Usurpateur': return `copie le rôle de ${action.target} (${action.copiedRole || 'sans rôle'}) pour un tour.`;
		case 'Amoureux': return 'les amoureux se sont reconnus.';
		case 'Chaise longue': return `a changé de place${action.target ? ` avec ${action.target}` : ''} (confirmé par le MJ).`;
		case "L'infect père des loups": return action.infect ? `infecte ${action.target}.` : 'n’infecte personne.';
		case 'Grand méchant loup': return action.target ? `choisit ${action.target} comme victime supplémentaire.` : 'ne choisit pas de victime supplémentaire.';
		case 'Doduick': return `le MJ décide que Doduick ${action.survives ? 'survit' : 'meurt'}.`;
		case 'Petite fille': return `espionne le réveil des loups${action.target ? ` et observe ${action.target}` : ''}.`;
		case 'Loup-garou blanc': return `choisit ${action.target} comme cible.`;
		case 'Pyromane': return action.ignite ? `enflamme ${names(action.targets)}.` : action.target ? `marque ${action.target} avec de l’essence.` : 'n’agit pas cette nuit.';
		case 'Sorcière': return action.target ? `utilise sa potion de mort contre ${action.target}.` : 'n’utilise pas sa potion de mort.';
		default: return Object.entries(action).map(([key, value]) => `${key} : ${Array.isArray(value) ? names(value) : String(value)}`).join('; ');
	}
}
function formatAuditMessage(entry) {
	const message = String(entry.message || '');
	const legacyAction = message.match(/ \(([^)]+)\) : (\{.*\})$/);
	if (legacyAction) {
		try { return `${legacyAction[1]} : ${describeNightAction(legacyAction[1], JSON.parse(legacyAction[2]))}`; }
		catch (_) { return message; }
	}
	const actorPrefix = `${entry.actor || ''} `;
	return entry.actor && message.startsWith(actorPrefix) ? message.slice(actorPrefix.length) : message;
}
function auditPhaseLabel(entry) {
	const labels = { lobby: 'Préparation', election: 'Élection du maire', night: 'Nuit', day: 'Jour', vote: 'Vote du village', ended: 'Fin de partie' };
	const phase = labels[entry.phase] || entry.phase || 'Partie';
	return ['night', 'day'].includes(entry.phase) && entry.round ? `${phase} ${entry.round}` : phase;
}
function roleGroups() {
	const assigned = new Set();
	return Object.entries(ROLE_CATEGORIES).map(([name, definitions]) => {
		const subcategories = definitions.map(group => ({
			...group,
			roles: group.roles.filter(role => ROLE_INFO[role] && !assigned.has(role) && assigned.add(role))
				.sort((left, right) => left.localeCompare(right, 'fr')),
			emptyMessage: `Aucun rôle ${group.name.toLowerCase()} défini.`
		}));
		const categoryRoles = new Set(definitions.flatMap(group => group.roles));
		const extras = Object.keys(ROLE_INFO).filter(role => !assigned.has(role) && (name === 'Vanilla' ? !Object.values(ROLE_CATEGORIES).flatMap(groups => groups.flatMap(group => group.roles)).includes(role) : categoryRoles.has(role)));
		if (extras.length && subcategories.length) {
			subcategories[0].roles.push(...extras.sort((left, right) => left.localeCompare(right, 'fr')));
			extras.forEach(role => assigned.add(role));
		}
		return { name, subcategories };
	});
}
function renderRoleCategories(renderRole, scope = 'help') {
	return roleGroups().map(group => {
		const categoryKey = `${scope}:category:${group.name}`;
		const content = group.subcategories.map(subcategory => {
			const subcategoryKey = `${scope}:subcategory:${group.name}:${subcategory.name}`;
			return `<details class="role-subcategory" data-role-category-key="${esc(subcategoryKey)}" ${roleCategoryOpenState.has(subcategoryKey) ? 'open' : ''}>
			<summary>${subcategory.name}</summary>
			<div class="role-subcategory-body">${subcategory.roles.length ? subcategory.roles.map(renderRole).join('') : `<p class="player-meta">${subcategory.emptyMessage}</p>`}</div>
		</details>`;
		}).join('');
		return `<details class="role-category" data-role-category-key="${esc(categoryKey)}" ${roleCategoryOpenState.has(categoryKey) ? 'open' : ''}>
			<summary>${group.name}</summary>
			<div class="role-category-body">${content}</div>
		</details>`;
	}).join('');
}
function toast(message) {
	const el = document.getElementById('toast'); el.textContent = message; el.classList.add('show');
	clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2400);
}
async function authenticate(action, form, username, password) {
	const button = form.querySelector('button[type="submit"]');
	if (!fb) return setError(bootError || 'Connexion au serveur en cours, réessaie dans un instant.');
	button.disabled = true;
	setError('');
	pendingName = username;
	try {
		if (action === 'register') await fb.createUserWithEmailAndPassword(fb.auth, usernameEmail(username), password);
		else await fb.signInWithEmailAndPassword(fb.auth, usernameEmail(username), password);
	} catch (error) {
		pendingName = '';
		setError(authMessage(error));
		button.disabled = false;
	}
}
function login(event) {
	event.preventDefault();
	const form = new FormData(event.currentTarget);
	authenticate('login', event.currentTarget, String(form.get('username')).trim(), String(form.get('password')));
}
function register(event) {
	event.preventDefault();
	const form = new FormData(event.currentTarget);
	const username = String(form.get('username')).trim();
	const password = String(form.get('password'));
	if (!/^[\p{L}\p{N}_-]{3,18}$/u.test(username)) return setError('Choisis un identifiant de 3 à 18 caractères (lettres, chiffres, _ ou -).');
	if (password.length < 6) return setError('Le mot de passe doit contenir au moins 6 caractères.');
	authenticate('register', event.currentTarget, username, password);
}
function leaveActiveGame(name) {
	const game = data.game;
	if (!['lobby', 'playing', 'ended'].includes(game?.status) || !game.players.includes(name)) return;
	game.players = game.players.filter(player => player !== name);
	delete game.assignments[name];
	for (const [voter, target] of Object.entries(game.votes)) {
		if (voter === name || target === name) delete game.votes[voter];
	}
	game.dead = game.dead.filter(player => player !== name);
	game.lovers = game.lovers.filter(player => player !== name);
	if (game.mayor === name) game.mayor = null;
	if (game.pendingHunter === name) game.pendingHunter = null;
	if (game.silenced === name) game.silenced = null;
	game.doused = (game.doused || []).filter(player => player !== name);
	for (const action of Object.values(game.actions)) {
		if (action?.target === name) action.target = null;
		if (action?.model === name) action.model = null;
		if (action?.extraTarget === name) action.extraTarget = null;
		if (Array.isArray(action?.players)) action.players = action.players.filter(player => player !== name);
		if (Array.isArray(action?.targets)) action.targets = action.targets.filter(player => player !== name);
	}
	game.history.unshift(`${name} a quitté la partie.`);
	refreshNightStagesAfterRemoval(game);
	if (game.status === 'playing') checkWinner();
}
function refreshNightStagesAfterRemoval(game) {
	if (game.status !== 'playing' || !Array.isArray(game.nightStages)) return;
	const currentRole = game.nightStages[game.stage];
	const remaining = game.nightStages.filter(stageRole => {
		const stage = NIGHT_ORDER.find(item => item.role === stageRole);
		return stage && stageIsPresent(game, stage);
	});
	game.nightStages = remaining;
	game.stage = Math.max(0, currentRole ? remaining.indexOf(currentRole) : 0);
}
function ejectPlayer(name) {
	const game = data.game;
	if (!canManage() || !game?.players.includes(name)) return;
	if (!confirm(`Éjecter ${name} de la partie ?`)) return;
	leaveActiveGame(name);
	save(); render(); toast(`${name} a été éjecté(e) de la partie.`);
}
async function logout() {
	if (sandbox) exitSandbox();
	if (data.game?.players?.includes(data.currentUser)) {
		if (!confirm('Te déconnecter te retire de la partie en cours. Continuer ?')) return;
		leaveActiveGame(data.currentUser);
		save();
	}
	await flush();
	try { await fb.remove(dbRef(`presence/${uid}`)); } catch (_) {}
	await fb.signOut(fb.auth);
	toast('Tu es déconnecté(e).');
}
function createGame(event) {
	event.preventDefault();
	const form = new FormData(event.currentTarget);
	const master = String(form.get('gameMaster'));
	const playerLimit = Number(form.get('playerLimit'));
	if (!Number.isInteger(playerLimit) || playerLimit < 6 || playerLimit > 22) return setError('Choisis entre 6 et 22 joueurs.');
	if (!onlineUsers().includes(master)) return setError('Le maître du jeu doit être connecté au site.');
	const title = String(form.get('title')).trim() || 'La partie du village';
	data.game = {
		title, gameMaster: master, playerLimit, status: 'lobby', phase: 'lobby', round: 0,
		players: data.currentUser === master ? [] : [data.currentUser], roles: { ...DEFAULT_ROLES }, assignments: {}, dead: [],
		votes: {}, mayor: null, stage: 0, actions: {}, history: ['Le village attend ses habitants.'], auditHistory: [],
		potions: { save: true, kill: true }, lovers: []
	};
	save(); render(); toast('Le salon est ouvert.');
}
function joinGame() {
	if (!data.game || data.game.status !== 'lobby') return toast('Aucun salon ouvert pour le moment.');
	if (data.currentUser === data.game.gameMaster) return toast('Le maître du jeu ne peut pas rejoindre les joueurs.');
	if (!onlineUsers().includes(data.currentUser)) return toast('Connecte-toi au site pour rejoindre cette partie.');
	if (data.game.players.length >= data.game.playerLimit) return toast('La partie a atteint sa limite de joueurs.');
	if (data.game.players.includes(data.currentUser)) return toast('Tu as déjà rejoint le village.');
	data.game.players.push(data.currentUser);
	save(); render(); toast('Tu as rejoint le village.');
}
function setMaster(name) {
	if (!isAdmin() || !data.game || data.game.status !== 'lobby' || !onlineUsers().includes(name)) return toast('Le maître du jeu doit être connecté au site avant le lancement.');
	if (data.game.players.includes(name)) leaveActiveGame(name);
	data.game.gameMaster = name; save(); render(); toast('Maître du jeu désigné.');
}
function showPlayerInfo(name) {
	if (!isGM() || !data.game?.players.includes(name)) return;
	const game = data.game;
	const role = game.assignments[name] || 'Rôle non attribué';
	const facts = [`Rôle : ${role}`, `État : ${isAlive(name) ? 'En vie' : 'Éliminé(e)'}`];
	if (game.mayor === name) facts.push('Maire du village');
	if (game.votes[name]) facts.push(`Vote actuel : ${game.votes[name]}`);
	if (game.lovers.includes(name)) facts.push(`Amoureux(se) de : ${game.lovers.filter(player => player !== name).join(', ')}`);
	const actions = [];
	const wolfTarget = game.actions.Loups?.target || game.actions['Loup-garou']?.target;
	const witchTarget = game.actions.Sorcière?.target;
	const seerAction = game.actions.Voyante;
	if (role === 'Loup-garou' && wolfTarget) actions.push(`La meute a choisi ${wolfTarget}.`);
	const wolfSeerAction = game.actions[WOLF_SEER];
	if (role === WOLF_SEER && wolfSeerAction?.target) actions.push(`A observé ${wolfSeerAction.target} (${wolfSeerAction.role}).`);
	if (wolfSeerAction?.renounced && wolfSeerAction.player === name) actions.push('A abandonné son pouvoir de voyante cette nuit pour voter avec la meute.');
	if (role === 'Voyante' && seerAction) actions.push(`A observé ${seerAction.target} (${seerAction.role}).`);
	if (role === 'Sorcière') {
		actions.push(`Potion de vie : ${game.potions.save ? 'disponible' : 'utilisée'}.`);
		actions.push(`Potion de mort : ${game.potions.kill ? 'disponible' : 'utilisée'}.`);
		if (witchTarget) actions.push(`A ciblé ${witchTarget} avec la potion de mort.`);
	}
	if (role === 'Cupidon' && game.lovers.length) actions.push(`A lié ${game.lovers.join(' et ')}.`);
	if (wolfTarget === name) actions.push('Ciblé(e) par la meute cette nuit.');
	if (witchTarget === name) actions.push('Ciblé(e) par la potion de mort cette nuit.');
	if (seerAction?.target === name) actions.push(`Rôle révélé à la voyante : ${seerAction.role}.`);
	const dialog = document.createElement('dialog');
	dialog.className = 'player-dialog';
	dialog.innerHTML = `<form method="dialog"><button class="btn btn-quiet btn-small dialog-close" aria-label="Fermer">✕</button></form><div class="eyebrow">Fiche joueur · MJ</div><h2>${esc(name)}</h2><div class="feed">${facts.map(fact => `<div class="feed-item">${esc(fact)}</div>`).join('')}${actions.map(action => `<div class="feed-item">${esc(action)}</div>`).join('') || '<div class="feed-item">Aucune action enregistrée pour le moment.</div>'}</div>`;
	dialog.addEventListener('close', () => dialog.remove(), { once: true });
	document.body.append(dialog);
	dialog.showModal();
}
function roleSelect(name, current) {
	const options = Object.entries(data.game.roles).filter(([role, count]) => count > 0 && ROLE_INFO[role]).map(([role, count]) => {
		const assignedElsewhere = Object.entries(data.game.assignments).filter(([player, assignedRole]) => player !== name && assignedRole === role).length;
		const full = assignedElsewhere >= count && current !== role;
		return `<option value="${esc(role)}" ${current === role ? 'selected' : ''} ${full ? 'disabled' : ''}>${esc(role)}</option>`;
	}).join('');
	return `<select aria-label="Rôle de ${esc(name)}" onchange="assignRole(${jsArg(name)}, this.value)"><option value="">Choisir un rôle</option>${options}</select>`;
}
function assignRole(name, role) {
	if (!canManage() || data.game.status !== 'lobby') return;
	if (name === data.game.gameMaster) return toast('Le maître du jeu ne peut pas recevoir de rôle.');
	if (role && role !== data.game.assignments[name]) {
		const assignedCount = Object.values(data.game.assignments).filter(assignedRole => assignedRole === role).length;
		if (assignedCount >= (data.game.roles[role] || 0)) return toast('Tous les exemplaires de ce rôle sont déjà attribués.');
	}
	if (role) data.game.assignments[name] = role; else delete data.game.assignments[name];
	save(); render();
}
function roleCountsMatchAssignments(game) {
	return Object.entries(game.roles).every(([role, count]) => Object.values(game.assignments).filter(assignedRole => assignedRole === role).length === count);
}
function setRoleCount(role, value) {
	if (!canManage() || data.game.status !== 'lobby') return;
	const game = data.game;
	if (['Cupidon', 'Tripidon'].includes(role) && Number(value) > 0 && game.roles[role === 'Cupidon' ? 'Tripidon' : 'Cupidon'] > 0) {
		render();
		return toast('Cupidon et Tripidon ne peuvent pas être dans la même partie.');
	}
	const otherRoleCount = Object.entries(game.roles).reduce((sum, [name, count]) => sum + (name === role ? 0 : count), 0);
	const parsed = Math.max(0, Math.min(game.playerLimit - otherRoleCount, Number(value) || 0));
	game.roles[role] = parsed;
	const assignedPlayers = Object.keys(game.assignments).filter(name => game.assignments[name] === role);
	for (const name of assignedPlayers.slice(parsed)) delete game.assignments[name];
	save(); render();
}
function stepRole(button, delta) {
	const role = button.closest('.stepper').dataset.role;
	setRoleCount(role, (data.game.roles[role] || 0) + delta);
}
function roleSetup() {
	const game = data.game;
	const roleRows = renderRoleCategories(role => {
		const otherRoleCount = Object.entries(game.roles).reduce((sum, [name, count]) => sum + (name === role ? 0 : count), 0);
		const max = Math.max(game.roles[role] || 0, game.playerLimit - otherRoleCount);
		const count = game.roles[role] || 0;
		return `<div class="role-count ${count ? 'has-count' : ''}"><label>${esc(role)}<small>${esc(ROLE_INFO[role])}</small></label>
			<div class="stepper" data-role="${esc(role)}"><button type="button" class="btn" aria-label="Retirer un ${esc(role)}" onclick="stepRole(this, -1)" ${count <= 0 ? 'disabled' : ''}>−</button><span class="stepper-value" aria-label="Nombre de ${esc(role)}">${count}</span><button type="button" class="btn" aria-label="Ajouter un ${esc(role)}" onclick="stepRole(this, 1)" ${count >= max ? 'disabled' : ''}>+</button></div></div>`;
	}, 'role-setup');
	const rows = game.players.map(name => `<div class="player-row"><div><div class="player-name">${esc(name)}</div><div class="player-meta">${name === game.gameMaster ? 'Maître du jeu' : 'Joueur'}</div></div>${roleSelect(name, game.assignments[name])}</div>`).join('');
	const requested = Object.values(game.roles).reduce((sum, count) => sum + count, 0);
	const assigned = Object.keys(game.assignments).length;
	const assignmentsMatchRoles = roleCountsMatchAssignments(game);
	const loversConflict = game.roles.Cupidon > 0 && game.roles.Tripidon > 0;
	return `<details class="accordion" open><summary>Rôles du village <span class="player-meta">${requested} rôle(s)</span></summary>
		<div class="accordion-body"><p class="muted">Ajuste les rôles, puis attribue-en un à chaque joueur.</p>${roleRows}
			${loversConflict ? '<p class="notice">Cupidon et Tripidon ne peuvent pas être configurés ensemble.</p>' : ''}
			<div class="divider"></div><h3>Attribution</h3>${rows || '<p class="empty">En attente de joueurs.</p>'}
			<p class="notice">${assigned} joueur(s) attribué(s) sur ${game.players.length}. Le total des rôles doit correspondre au nombre de joueurs.</p>
			<button class="btn btn-primary full" onclick="startFirstNight()" ${game.players.length !== game.playerLimit || requested !== game.players.length || assigned !== game.players.length || !assignmentsMatchRoles || loversConflict ? 'disabled' : ''}>Lancer la partie</button>
			${game.players.length < game.playerLimit ? `<p class="player-meta">Il faut ${game.playerLimit} joueurs pour commencer.</p>` : ''}
		</div></details>`;
}
function startFirstNight() {
	const game = data.game;
	if (!canManage() || game.players.includes(game.gameMaster) || Object.hasOwn(game.assignments, game.gameMaster) || game.players.length < 6 || game.players.length > 22 || game.players.length !== game.playerLimit || Object.values(game.roles).reduce((sum, count) => sum + count, 0) !== game.players.length || Object.keys(game.assignments).length !== game.players.length || !roleCountsMatchAssignments(game)) return toast('Vérifie la capacité, les rôles et les joueurs.');
	if (game.roles.Cupidon && game.roles.Tripidon) return toast('Cupidon et Tripidon ne peuvent pas être dans la même partie.');
	game.phase = 'night'; game.status = 'playing'; game.round = 1; game.stage = 0; game.votes = {}; game.actions = {};
	game.nightStages = getNightStages(game).map(stage => stage.role);
	game.history.unshift('La première nuit tombe.'); save(); render();
}
function candidateButtons(kind) {
	const game = data.game;
	const selected = game.votes[data.currentUser];
	return `<div class="vote-grid">${game.players.filter(isAlive).map(name => `<button class="btn vote-card ${selected === name ? 'selected' : ''}" onclick="castVote(${jsArg(kind)}, ${jsArg(name)})">${esc(name)}${name === game.mayor ? '<small>Maire</small>' : ''}</button>`).join('')}</div>`;
}
function castVote(kind, name) {
	const game = data.game;
	if (!game.players.includes(data.currentUser) || !isAlive(data.currentUser) || !isAlive(name)) return toast('Tu ne peux pas voter pour ce joueur.');
	if (kind === 'mayor' && game.phase !== 'election' || kind === 'day' && game.phase !== 'vote') return;
	game.votes[data.currentUser] = name;
	recordAudit(`Vote pour ${name} (${kind === 'mayor' ? 'élection du maire' : 'vote du village'}).`);
	save(); render();
}
function voteTally() {
	const counts = {};
	Object.values(data.game.votes).forEach(name => counts[name] = (counts[name] || 0) + 1);
	return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}
function resolveElection() {
	if (!canManage()) return;
	const tally = voteTally();
	if (!tally.length) return toast('Aucun vote enregistré.');
	data.game.mayor = tally[0][0]; data.game.phase = 'day'; data.game.stage = 0; data.game.votes = {};
	data.game.history.unshift(`${data.game.mayor} est élu(e) maire. Le village se réunit.`); save(); render();
}
function stageIsPresent(game, stage) {
	if (stage.when && !stage.when(game)) return false;
	if (stage.role === 'Amoureux') return true;
	const assignedRoles = stage.roles || [stage.role];
	return game.players.some(player => isAlive(player) && assignedRoles.includes(game.assignments[player]));
}
function getNightStages(game) {
	return NIGHT_ORDER.filter(stage => (!stage.firstNight || game.round === 1) && (!stage.everyOtherNight || game.round % 2 === 0) && stageIsPresent(game, stage));
}
function currentStages() {
	const game = data.game;
	if (Array.isArray(game.nightStages)) return game.nightStages.map(role => NIGHT_ORDER.find(stage => stage.role === role)).filter(Boolean);
	return getNightStages(game);
}
function stagePanel() {
	const game = data.game;
	const stages = currentStages();
	const stage = stages[game.stage];
	if (!stage) return isGM()
		? `<div class="notice">Tous les rôles nocturnes ont agi.</div><button class="btn btn-primary full" onclick="finishNight()">Annoncer le matin</button>`
		: '<p class="notice">En attente du maître du jeu.</p>';
	const order = stages.map((item, index) => `<div class="phase-step ${index === game.stage ? 'active' : ''}">${index + 1}. ${esc(item.role)}</div>`).join('');
	const targets = game.players.filter(isAlive).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
	const selectTarget = (id, label, options = targets) => `<label>${label}<select id="${id}">${options}</select></label>`;
	const multiTargets = (role, count) => Array.from({ length: count }, (_, index) => selectTarget(`${role}-target-${index + 1}`, `Personne ${index + 1}`)).join('');
	let action = '';
	if (stage.role === 'Cupidon') {
		const choices = game.players.filter(isAlive).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid"><label>Premier amoureux<select id="lover-one">${choices}</select></label><label>Second amoureux<select id="lover-two">${choices}</select></label><button class="btn" onclick="nightAction('Cupidon')">Désigner les amoureux</button></div>`;
	} else if (stage.role === 'Tripidon') {
		action = `<div class="form-grid">${multiTargets('Tripidon', 3)}<button class="btn" onclick="nightAction('Tripidon')">Former le trouple</button></div>`;
	} else if (stage.role === 'Chien-loup') {
		action = `<div class="form-grid"><label>Camp choisi<select id="dogwolf-camp"><option value="Villageois">Village</option><option value="Loup-garou">Loups-garous</option></select></label><button class="btn" onclick="nightAction('Chien-loup')">Confirmer le camp</button></div>`;
	} else if (stage.role === 'Enfant sauvage' || stage.role === 'Salvateur' || stage.role === 'Dormeur' || stage.role === 'Voyeur' || stage.role === 'Goblin' || stage.role === 'Usurpateur') {
		const labels = { 'Enfant sauvage': 'Choisir le modèle', Salvateur: 'Protéger', Dormeur: 'Rendre silencieux', Voyeur: 'Observer', Goblin: 'Cible en présentiel', Usurpateur: 'Copier le rôle de' };
		const prior = stage.role === 'Salvateur' ? game.protectedLastRound : null;
		const options = game.players.filter(name => isAlive(name) && name !== prior).map(name => `<option value="${esc(name)}">${esc(name)}${stage.role === 'Usurpateur' ? ` · ${esc(game.assignments[name] || 'Sans rôle')}` : ''}</option>`).join('');
		action = `<div class="form-grid">${selectTarget('night-target', labels[stage.role], options)}<button class="btn" onclick="nightAction(${jsArg(stage.role)})">Confirmer</button></div>${stage.role === 'Goblin' ? '<p class="player-meta">À réaliser hors du site, en présentiel.</p>' : ''}`;
	} else if (stage.role === 'Amoureux') {
		const lovers = (game.lovers || []).filter(name => game.players.includes(name));
		action = `<p class="notice">${lovers.length > 1 ? `Les amoureux (${lovers.map(esc).join(', ')}) se reconnaissent.` : 'Aucun couple n’a été formé cette nuit.'}</p><button class="btn btn-primary" onclick="nightAction('Amoureux')">Les amoureux se sont reconnus</button>`;
	} else if (stage.role === 'Chaise longue') {
		const player = game.players.find(name => game.assignments[name] === 'Chaise longue' && isAlive(name));
		const others = game.players.filter(name => isAlive(name) && name !== player).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid"><p class="notice">${player ? `${esc(player)} doit changer de place avec quelqu’un, en présentiel.` : 'La Chaise longue est absente.'}</p>${selectTarget('night-target', 'Avec qui (facultatif)', `<option value="">Non précisé</option>${others}`)}<button class="btn btn-primary" onclick="nightAction('Chaise longue')">Confirmer le changement de place</button></div>`;
	} else if (stage.role === "L'infect père des loups") {
		const victim = game.actions.Loups?.target;
		action = `<p class="notice">${victim ? `Victime de la meute : <strong>${esc(victim)}</strong>.` : 'La meute n’a pas choisi de victime.'}</p><div class="top-actions">${victim ? `<button class="btn btn-primary" onclick="nightAction(INFECT_ROLE,'infect')">Infecter ${esc(victim)}</button>` : ''}<button class="btn" onclick="nightAction(INFECT_ROLE,'no')">Ne pas infecter</button></div>`;
	} else if (stage.role === 'Grand méchant loup') {
		const packTarget = game.actions.Loups?.target;
		const options = game.players.filter(name => isAlive(name) && name !== packTarget && !WOLF_CAMP.includes(game.assignments[name])).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid">${selectTarget('night-target', 'Victime supplémentaire', `<option value="">Ne pas en choisir</option>${options}`)}<button class="btn" onclick="nightAction('Grand méchant loup')">Valider</button></div>`;
	} else if (stage.role === 'Montreur d’ours') {
		action = `<div class="form-grid">${multiTargets('Bear', 3)}<button class="btn" onclick="nightAction('Montreur d’ours')">Vérifier le grondement</button></div>`;
	} else if (stage.role === 'Doduick') {
		const player = game.players.find(name => game.assignments[name] === 'Doduick' && isAlive(name));
		action = `<p class="notice">${player ? `${esc(player)} doit énoncer sa notion à l’oral.` : 'Le joueur Doduick est absent.'} Le MJ confirme son choix avant l’aube.</p><div class="top-actions"><button class="btn btn-primary" onclick="nightAction('Doduick','alive')">Il survit</button><button class="btn btn-danger" onclick="nightAction('Doduick','dead')">Il meurt</button></div>`;
	} else if (stage.role === 'Voyante') {
		const seerTargets = game.players.filter(name => isAlive(name) && name !== data.currentUser).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid"><label>Joueur à observer<select id="night-target">${seerTargets}</select></label><button class="btn" onclick="nightAction('Voyante')">Observer le rôle</button></div>`;
	} else if (stage.role === WOLF_SEER) {
		const seerTargets = game.players.filter(name => isAlive(name) && name !== data.currentUser).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid"><label>Joueur à observer<select id="night-target">${seerTargets}</select></label><button class="btn" onclick="nightAction(WOLF_SEER,'see')">Observer le rôle</button><div class="divider"></div><p class="player-meta">Abandonner ton pouvoir est définitif : tu deviens un Loup-garou simple et tu votes avec la meute dès cette nuit.</p><button class="btn btn-danger" onclick="if (confirm('Abandonner définitivement ton pouvoir de voyante pour dévorer avec la meute ?')) nightAction(WOLF_SEER,'renounce')">Abandonner mon pouvoir et dévorer</button></div>`;
	} else if (stage.role === 'Loups-garous') {
		const packTargets = game.players.filter(name => isAlive(name) && !WOLF_CAMP.includes(game.assignments[name])).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid">${selectTarget('night-target', 'Victime choisie', packTargets)}<button class="btn" onclick="nightAction('Loups-garous')">Valider le choix des loups</button></div>`;
	} else if (stage.role === 'Loup-garou blanc') {
		const wolves = game.players.filter(name => isAlive(name) && WOLF_CAMP.includes(game.assignments[name])).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid">${selectTarget('night-target', 'Loup à éliminer', wolves)}<button class="btn" onclick="nightAction('Loup-garou blanc')">Valider le choix</button></div>`;
	} else if (stage.role === 'Pyromane') {
		action = `<div class="form-grid">${selectTarget('night-target', 'Personne à marquer', `<option value="">Ne pas en marquer</option>${targets}`)}${selectTarget('pyro-ignite', 'Enflammer les marqués', '<option value="">Ne pas enflammer</option><option value="ignite">Enflammer</option>')}<button class="btn" onclick="nightAction('Pyromane')">Confirmer</button></div>`;
	} else if (stage.role === 'Sorcière') {
		const victim = game.actions.Loups?.target;
		const witchTargets = game.players.filter(name => isAlive(name) && name !== data.currentUser).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid"><p class="muted">${victim ? `Victime des loups : <strong>${esc(victim)}</strong>` : 'Les loups n’ont pas choisi de victime.'}</p>
			<div class="top-actions"><button class="btn btn-small" onclick="usePotion('save')" ${!game.potions.save || !victim ? 'disabled' : ''}>${game.potions.save ? 'Sauver la victime' : 'Potion de vie utilisée'}</button></div>
			<label>Potion de mort<select id="witch-target"><option value="">Ne pas utiliser</option>${witchTargets}</select></label>
			<button class="btn" onclick="nightAction('Sorcière')">Terminer le tour de la sorcière</button></div>`;
	}
	const canAct = canSubmitRoleAction(stage.role);
	const submitted = nightActionSubmitted(game, stage.role);
	if (stage.role === 'Loups-garous' && !canManage() && game.assignments[data.currentUser] === 'Petite fille' && isAlive(data.currentUser)) {
		action = '<p class="notice">Les loups sont réveillés : tu peux les espionner discrètement en entrouvrant les yeux. Attention à ne pas te faire repérer !</p>';
	} else if (stage.role === 'Amoureux' && !canManage() && (game.lovers || []).includes(data.currentUser)) {
		action = `<p class="notice">Tu es amoureux(se) de <strong>${game.lovers.filter(name => name !== data.currentUser).map(esc).join(' et ')}</strong>. Si l’un de vous meurt, l’autre meurt de chagrin.</p>`;
	} else if (!canAct) {
		action = submitted ? '<p class="notice">Action enregistrée.</p>' : '';
	} else if (submitted) {
		action = '<p class="notice">Ton action est enregistrée. Le maître du jeu peut poursuivre.</p>';
	}
	const skipButton = canManage() && !submitted && !(stage.role === 'Doduick' && !submitted) ? '<button class="btn btn-quiet full" onclick="advanceStage()">Passer ce rôle</button>' : '';
	return `<div class="phase-order">${order}</div><h3>${esc(stage.role)} se réveille</h3><p class="muted">${esc(stage.prompt)}</p>${action}${canManage() && submitted ? '<button class="btn btn-primary full" onclick="advanceStage()">Continuer</button>' : ''}<div class="divider"></div>${skipButton}`;
}
function nightAction(role, decision = null) {
	const game = data.game;
	if (!canSubmitRoleAction(role)) return toast('Seule la personne qui possède ce rôle peut choisir cette action.');
	if (role === 'Cupidon') {
		const one = document.getElementById('lover-one').value; const two = document.getElementById('lover-two').value;
		if (one === two) return toast('Choisis deux joueurs différents.');
		game.lovers = [one, two]; game.actions.Cupidon = { players: game.lovers };
	} else if (role === 'Tripidon') {
		if (game.assignments && Object.values(game.assignments).includes('Cupidon')) return toast('Tripidon ne peut pas jouer avec Cupidon.');
		const players = [1, 2, 3].map(index => document.getElementById(`Tripidon-target-${index}`).value);
		if (new Set(players).size !== 3) return toast('Choisis trois personnes différentes.');
		game.lovers = players; game.actions.Tripidon = { players };
	} else if (role === 'Chien-loup') {
		const player = game.players.find(name => game.assignments[name] === role && isAlive(name));
		if (!player) return toast('Aucun Chien-loup vivant.');
		const camp = document.getElementById('dogwolf-camp').value;
		game.assignments[player] = camp; game.actions[role] = { player, camp };
	} else if (role === 'Enfant sauvage') {
		const player = game.players.find(name => game.assignments[name] === role && isAlive(name));
		game.actions[role] = { player, model: document.getElementById('night-target').value };
	} else if (role === 'Salvateur') {
		const target = document.getElementById('night-target').value;
		if (target === game.protectedLastRound) return toast('Le Salvateur ne peut pas protéger deux nuits de suite la même personne.');
		game.actions[role] = { target };
	} else if (role === 'Montreur d’ours') {
		const targets = [1, 2, 3].map(index => document.getElementById(`Bear-target-${index}`).value);
		if (new Set(targets).size !== 3) return toast('Choisis trois personnes différentes.');
		const wolfRoles = [...WOLF_CAMP, 'Loup-garou blanc'];
		const growls = targets.some(target => wolfRoles.includes(game.assignments[target]));
		game.actions[role] = { targets, growls };
		if (growls) game.history.unshift('L’ours gronde cette nuit.');
		toast(growls ? 'L’ours gronde : un loup se trouve parmi les personnes choisies.' : 'L’ours ne gronde pas.');
	} else if (role === 'Dormeur') {
		const target = document.getElementById('night-target').value;
		game.silenced = target; game.actions[role] = { target };
	} else if (role === 'Voyeur') {
		const target = document.getElementById('night-target').value;
		const wolfTarget = game.actions.Loups?.target;
		const usedPower = playerUsedNightPower(game, target);
		const result = { target, usedPower, targetedByWolves: wolfTarget === target };
		game.actions[role] = result;
		toast(`${target} : ${usedPower ? 'a utilisé un pouvoir' : 'aucun pouvoir repéré'}; ${result.targetedByWolves ? 'ciblé(e) par les loups' : 'pas ciblé(e) par les loups'}.`);
	} else if (role === 'Goblin') {
		const target = document.getElementById('night-target').value;
		game.actions[role] = { target };
		game.history.unshift(`Le Goblin prévoit de manger la nourriture de ${target} (action en présentiel).`);
	} else if (role === 'Usurpateur') {
		const target = document.getElementById('night-target').value;
		game.actions[role] = { target, copiedRole: game.assignments[target], expiresAfterRound: game.round };
		game.history.unshift(`L’Usurpateur prend la veste de ${target}; le MJ applique temporairement les effets de son rôle.`);
	} else if (role === 'Doduick') {
		const player = game.players.find(name => game.assignments[name] === role && isAlive(name));
		if (!player || !decision) return toast('Le MJ doit décider si Doduick survit.');
		game.actions[role] = { player, survives: decision === 'alive' };
		if (!game.actions[role].survives) game.history.unshift('Le MJ décide que Doduick ne survit pas à la nuit.');
	} else if (role === WOLF_SEER) {
		if (decision === 'renounce') {
			const player = data.currentUser;
			game.actions[role] = { player, renounced: true };
			game.assignments[player] = 'Loup-garou';
			if (Array.isArray(game.nightStages) && !game.nightStages.includes('Loups-garous')) game.nightStages.splice(game.stage + 1, 0, 'Loups-garous');
			toast('Tu as abandonné ton pouvoir : tu votes avec la meute.');
		} else {
			const target = document.getElementById('night-target').value;
			if (!target || target === data.currentUser) return toast('Choisis un autre joueur.');
			game.actions[role] = { target, role: game.assignments[target] };
			toast(`${target} est ${game.assignments[target]}.`);
		}
	} else if (role === 'Voyante') {
		const target = document.getElementById('night-target').value;
		if (target === data.currentUser) return toast('La Voyante ne peut pas observer son propre rôle.');
		game.actions.Voyante = { target, role: game.assignments[target] };
		toast(`${target} est ${game.assignments[target]}.`);
	} else if (role === 'Loups-garous') {
		const target = document.getElementById('night-target').value;
		if (!target) return toast('Choisis une victime.');
		if (WOLF_CAMP.includes(game.assignments[target])) return toast('La meute ne peut pas choisir un membre de sa propre meute.');
		game.actions.Loups = { target };
	} else if (role === INFECT_ROLE) {
		const target = game.actions.Loups?.target || null;
		game.actions[role] = { target, infect: decision === 'infect' && Boolean(target) };
	} else if (role === 'Grand méchant loup') {
		const target = document.getElementById('night-target').value || null;
		if (target && target === game.actions.Loups?.target) return toast('Choisis une autre personne que la victime de la meute.');
		game.actions[role] = { target };
	} else if (role === 'Amoureux') {
		game.actions[role] = { players: (game.lovers || []).slice() };
	} else if (role === 'Chaise longue') {
		const player = game.players.find(name => game.assignments[name] === role && isAlive(name));
		game.actions[role] = { player: player || null, target: document.getElementById('night-target')?.value || null };
	} else if (role === 'Loup-garou blanc') {
		game.actions[role] = { target: document.getElementById('night-target').value };
	} else if (role === 'Pyromane') {
		const target = document.getElementById('night-target').value || null;
		const doused = new Set(game.doused || []);
		if (target) doused.add(target);
		const ignite = document.getElementById('pyro-ignite').value === 'ignite';
		game.actions[role] = { target, ignite, targets: ignite ? [...doused] : [] };
		game.doused = ignite ? [] : [...doused];
	} else if (role === 'Sorcière') {
		const target = document.getElementById('witch-target').value;
		if (target && target === data.currentUser) return toast('La Sorcière ne peut pas utiliser sa potion de mort sur elle-même.');
		game.actions.Sorcière = { target: target || null };
		if (target) game.history.unshift(`La sorcière a utilisé sa potion de mort contre ${target}.`);
	}
	recordAudit(`${role} : ${describeNightAction(role, game.actions[nightActionKey(role)] || {})}`);
	game.stage++;
	save(); render();
}
function playerUsedNightPower(game, player) {
	const role = game.assignments[player];
	const actionKey = {
		Cupidon: 'Cupidon', Tripidon: 'Tripidon', 'Chien-loup': 'Chien-loup', 'Enfant sauvage': 'Enfant sauvage',
		Salvateur: 'Salvateur', 'Montreur d’ours': 'Montreur d’ours', Dormeur: 'Dormeur', Voyeur: 'Voyeur',
		Goblin: 'Goblin', Usurpateur: 'Usurpateur', Doduick: 'Doduick', Voyante: 'Voyante', 'Chaise longue': 'Chaise longue', 'Loup-garou voyante': 'Loup-garou voyante',
		'Loup-garou': 'Loups', "L'infect père des loups": 'Loups', 'Grand méchant loup': 'Loups',
		'Loup-garou blanc': 'Loup-garou blanc', Pyromane: 'Pyromane', Sorcière: 'Sorcière'
	}[role];
	return Boolean(actionKey && game.actions[actionKey]);
}
function usePotion(type) {
	const game = data.game;
	if (game.assignments[data.currentUser] !== 'Sorcière' || !game.players.includes(data.currentUser) || !isAlive(data.currentUser) || !game.potions[type]) return;
	if (type === 'save') {
		const victim = game.actions.Loups?.target;
		if (!victim) return;
		game.potions.save = false; game.actions.Loups.saved = true; recordAudit(`Utilise la potion de vie sur ${victim}.`); save(); render(); toast('La victime est sauvée.');
	}
}
function advanceStage() {
	if (!canManage()) return;
	const stage = currentStages()[data.game.stage];
	if (stage?.role === 'Doduick' && !nightActionSubmitted(data.game, 'Doduick')) return toast('Le MJ doit confirmer si Doduick survit avant de poursuivre.');
	recordAudit(`Passe le tour de ${stage?.role || 'rôle'}.`);
	data.game.stage++; save(); render();
}
function finishNight() {
	if (!isGM()) return;
	const game = data.game;
	const killed = new Set();
	const wolfAction = game.actions.Loups || game.actions['Loup-garou'];
	const witchAction = game.actions.Sorcière;
	const protectedTarget = game.actions.Salvateur?.target;
	const wolfTarget = wolfAction?.target;
	const infectAction = game.actions[INFECT_ROLE];
	const infectChosen = infectAction ? infectAction.infect && infectAction.target === wolfTarget : wolfAction?.infect;
	const extraTarget = game.actions['Grand méchant loup'] ? game.actions['Grand méchant loup'].target : wolfAction?.extraTarget;
	const infected = Boolean(infectChosen && wolfTarget && !game.infectionUsed && !wolfAction.saved && wolfTarget !== protectedTarget);
	const addWolfVictim = target => {
		if (game.assignments[target] === 'Ancien' && !game.ancientSaved) game.ancientSaved = true;
		else killed.add(target);
	};
	if (wolfTarget && !wolfAction.saved && wolfTarget !== protectedTarget && !infected) {
		addWolfVictim(wolfTarget);
	}
	if (infected) {
		game.assignments[wolfTarget] = 'Loup-garou'; game.infectionUsed = true;
		game.history.unshift('Une victime des loups a été infectée et rejoint la meute.');
	}
	if (extraTarget && extraTarget !== wolfTarget && game.players.some(name => isAlive(name) && game.assignments[name] === 'Grand méchant loup')) addWolfVictim(extraTarget);
	const whiteWolfTarget = game.actions['Loup-garou blanc']?.target;
	if (whiteWolfTarget) addWolfVictim(whiteWolfTarget);
	if (witchAction?.target && game.potions.kill) { killed.add(witchAction.target); game.potions.kill = false; }
	const pyromancer = game.actions.Pyromane;
	if (pyromancer?.ignite) pyromancer.targets.forEach(name => killed.add(name));
	if (game.actions.Doduick && !game.actions.Doduick.survives) killed.add(game.actions.Doduick.player);
	if (protectedTarget) killed.delete(protectedTarget);
	game.protectedLastRound = protectedTarget || null;
	const deaths = [...killed].filter(name => !game.dead.includes(name));
	game.dead = [...new Set([...game.dead, ...deaths])];
	game.history.unshift(deaths.length ? `À l’aube, ${deaths.join(' et ')} ${deaths.length > 1 ? 'sont retrouvés morts' : 'est retrouvé(e) mort(e)'}.` : 'À l’aube, le village découvre que personne n’est mort cette nuit.');
	deaths.forEach(name => applyRoleDeathEffects(game, name));
	game.pendingHunter = deaths.find(name => game.assignments[name] === 'Chasseur') || game.pendingHunter || null;
	if (game.pendingHunter) { save(); render(); return; }
	if (checkWinner()) return;
	game.phase = game.round === 1 && !game.mayor ? 'election' : 'day'; game.stage = 0; save(); render();
}
function applyRoleDeathEffects(game, name) {
	for (const [player, role] of Object.entries(game.assignments)) {
		if (role === 'Enfant sauvage' && game.actions['Enfant sauvage']?.model === name && isAlive(player)) {
			game.assignments[player] = 'Loup-garou';
			game.history.unshift(`${player}, dont le modèle est mort, rejoint la meute.`);
		}
	}
	if ((game.lovers || []).includes(name)) {
		const heartbroken = game.lovers.filter(player => player !== name && game.players.includes(player) && isAlive(player));
		heartbroken.forEach(player => {
			game.dead.push(player);
			game.history.unshift(`${player} meurt de chagrin après la mort de ${name}.`);
			if (game.assignments[player] === 'Chasseur' && !game.pendingHunter) game.pendingHunter = player;
			applyRoleDeathEffects(game, player);
		});
	}
}
function openVote() {
	if (!canManage()) return;
	data.game.phase = 'vote'; data.game.votes = {}; data.game.history.unshift('Le vote du village est ouvert.'); save(); render();
}
function resolveDayVote() {
	if (!canManage()) return;
	const tally = voteTally();
	if (!tally.length) return toast('Aucun vote enregistré.');
	const tied = tally.length > 1 && tally[0][1] === tally[1][1];
	if (tied) {
		data.game.history.unshift('Le vote est à égalité. Le village débat encore.');
	} else {
		const victim = tally[0][0]; data.game.dead.push(victim);
		data.game.history.unshift(`${victim} est éliminé(e) par le village. Son rôle était ${data.game.assignments[victim]}.`);
		applyRoleDeathEffects(data.game, victim);
		if (data.game.assignments[victim] === 'Ange' && data.game.round === 1) {
			data.game.phase = 'ended'; data.game.status = 'ended';
			data.game.history.unshift(`${victim}, l’Ange, remporte la partie après son élimination au premier vote.`);
			save(); render(); return;
		}
		if (data.game.assignments[victim] === 'Chasseur') data.game.pendingHunter = victim;
		if (data.game.pendingHunter) { save(); render(); return; }
	}
	if (checkWinner()) return;
	data.game.phase = 'night'; data.game.round++; data.game.stage = 0; data.game.votes = {}; data.game.actions = {}; data.game.silenced = null; data.game.nightStages = getNightStages(data.game).map(stage => stage.role); save(); render();
}
function hunterShot(target) {
	if (!data.game.pendingHunter || (data.currentUser !== data.game.pendingHunter && !canManage())) return;
	data.game.pendingHunter = null;
	if (target && isAlive(target)) {
		data.game.dead.push(target); data.game.history.unshift(`Le dernier tir du chasseur élimine ${target}.`); applyRoleDeathEffects(data.game, target);
		if (data.game.assignments[target] === 'Chasseur' && !data.game.pendingHunter) data.game.pendingHunter = target;
		if (data.game.pendingHunter) { save(); render(); return; }
	}
	if (checkWinner()) return;
	const game = data.game;
	if (game.phase === 'night') {
		// Le Chasseur est mort pendant la nuit : le village se réveille ensuite (élection du maire au premier tour).
		game.phase = game.round === 1 && !game.mayor ? 'election' : 'day'; game.stage = 0; game.votes = {};
	} else {
		// Le Chasseur est mort pendant le vote : la nuit suivante commence.
		game.phase = 'night'; game.round++; game.stage = 0; game.votes = {}; game.actions = {}; game.silenced = null;
		game.nightStages = getNightStages(game).map(stage => stage.role);
	}
	save(); render();
}
function checkWinner() {
	const game = data.game;
	const alive = game.players.filter(isAlive);
	const wolfRoles = WOLF_CAMP;
	const wolves = alive.filter(name => wolfRoles.includes(game.assignments[name])).length;
	const lovers = game.lovers || [];
	if (alive.length && lovers.length > 1 && alive.every(name => lovers.includes(name))) {
		game.phase = 'ended'; game.status = 'ended';
		game.history.unshift(lovers.length > 2 ? 'Le trouple a gagné : ils sont les derniers survivants !' : 'Les amoureux ont gagné : ils sont les derniers survivants !');
		save(); render(); return true;
	}
	if (wolves === 0 || wolves >= alive.length - wolves) {
		game.phase = 'ended'; game.status = 'ended';
		game.history.unshift(wolves === 0 ? 'Les villageois ont gagné !' : 'Les loups-garous ont gagné !');
		save(); render(); return true;
	}
	return false;
}
function resetGame() {
	if (sandbox) return exitSandbox();
	if (!isAdmin()) return;
	if (!confirm('Fermer la partie en cours ? Le salon sera supprimé pour tout le monde.')) return;
	data.game = null; save(); render();
}
function restartGame() {
	const game = data.game;
	if (!canManage() || game?.status !== 'ended') return;
	game.status = 'lobby'; game.phase = 'lobby'; game.round = 0; game.stage = 0;
	game.roles = Object.fromEntries(Object.keys(ROLE_INFO).map(role => [role, 0]));
	game.assignments = {}; game.dead = []; game.votes = {}; game.mayor = null;
	game.actions = {}; game.history = ['La partie a été relancée. Configure les rôles pour recommencer.']; game.auditHistory = [];
	game.lovers = []; game.potions = { save: true, kill: true }; game.nightStages = [];
	game.pendingHunter = null; game.silenced = null; game.doused = []; game.protectedLastRound = null;
	game.ancientSaved = false; game.infectionUsed = false;
	save(); render(); toast('La partie est prête à être relancée.');
}
function showGameHistory() {
	if (!canManage() || !data.game) return;
	const dialog = document.createElement('dialog');
	dialog.className = 'player-dialog';
	const events = villageHistory(data.game).slice().reverse().map((entry, index) => `<div class="feed-item"><strong>${index + 1}.</strong> ${esc(entry)}</div>`).join('') || '<p class="empty">Aucun événement enregistré.</p>';
	const audit = (data.game.auditHistory || []).slice().reverse().map(entry => `<div class="feed-item"><strong>${esc(entry.actor || 'Système')}</strong> · ${esc(auditPhaseLabel(entry))}<br>${esc(formatAuditMessage(entry))}</div>`).join('') || '<p class="empty">Aucune action enregistrée.</p>';
	dialog.innerHTML = `<form method="dialog"><button class="btn btn-quiet btn-small dialog-close" aria-label="Fermer">✕</button></form><div class="eyebrow">Journal complet · MJ</div><h2>Historique de la partie</h2><h3>Événements</h3><div class="feed">${events}</div><div class="divider"></div><h3>Actions et votes</h3><div class="feed">${audit}</div>`;
	dialog.addEventListener('close', () => dialog.remove(), { once: true });
	document.body.append(dialog);
	dialog.showModal();
}
function topbar() {
	const area = document.getElementById('top-actions');
	const theme = themeLabel(document.documentElement.dataset.theme);
	area.innerHTML = `<button id="theme-toggle" class="btn btn-quiet btn-small theme-toggle" onclick="toggleTheme()" aria-label="${document.documentElement.dataset.theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}">${theme}</button>${uid && connectionLost && !booting ? '<span class="identity sync-off" title="Nouvelle tentative automatique">Connexion perdue…</span>' : ''}${user() ? `<span class="identity">${isAdmin() ? 'Administrateur · ' : ''}${esc(data.currentUser)}</span><button class="btn btn-quiet btn-small" onclick="logout()">Déconnexion</button>` : ''}`;
}
function renderBoot() {
	const actions = bootError ? `<div class="top-actions"><button class="btn btn-primary" onclick="location.reload()">Recharger</button>${uid ? '<button class="btn btn-quiet" onclick="fb.signOut(fb.auth)">Revenir à l’écran de connexion</button>' : ''}</div>` : '';
	document.getElementById('app').innerHTML = `<div class="layout layout-single auth-layout"><section class="panel"><div class="eyebrow">Connexion</div><h2>${bootError ? 'Problème de connexion' : 'Retour au village…'}</h2><p class="muted">${bootError ? esc(bootError) : 'Récupération de la partie en cours.'}</p>${actions}</section></div>`;
}
function renderAuth() {
	document.getElementById('app').innerHTML = `
		<div class="layout layout-single auth-layout"><section class="panel">
			<div class="auth-tabs"><button class="auth-tab ${authMode === 'login' ? 'active' : ''}" onclick="authMode='login';render()">Connexion</button><button class="auth-tab ${authMode === 'register' ? 'active' : ''}" onclick="authMode='register';render()">Créer un compte</button></div>
			<form class="form-grid" onsubmit="${authMode === 'login' ? 'login' : 'register'}(event)">
				<div><label for="username">Identifiant</label><input id="username" name="username" autocomplete="username" required minlength="3" maxlength="18"></div>
				<div><label for="password">Mot de passe</label><input id="password" name="password" type="password" autocomplete="${authMode === 'login' ? 'current-password' : 'new-password'}" required minlength="6"></div>
				<p class="error" id="form-error"></p><button class="btn btn-primary full" type="submit">${authMode === 'login' ? 'Entrer dans le village' : 'Créer mon compte'}</button>
			</form>
		</section></div>`;
}
function renderLobby() {
	const game = data.game;
	const connected = onlineUsers();
	const gmOptions = data.users.filter(item => connected.includes(item.username)).map(item => `<option value="${esc(item.username)}" ${game?.gameMaster === item.username ? 'selected' : ''}>${esc(item.username)}</option>`).join('');
	let content = '';
	if (!game) {
		content = isAdmin() ? `<section class="panel"><div class="eyebrow">Administration</div><h2>Ouvrir un salon</h2><p class="muted">Une seule partie peut être active à la fois.</p><form class="form-grid" onsubmit="createGame(event)"><div><label for="player-limit">Nombre de joueurs</label><select id="player-limit" name="playerLimit" required>${Array.from({ length: 17 }, (_, index) => index + 6).map(count => `<option value="${count}" ${count === 6 ? 'selected' : ''}>${count} joueurs</option>`).join('')}</select></div><div><label for="game-master">Maître du jeu</label><select id="game-master" name="gameMaster" required><option value="">Choisir un joueur connecté</option>${gmOptions}</select></div><div><label for="title">Nom de la partie</label><input id="title" name="title" placeholder="La partie du village"></div><p class="error" id="form-error"></p><button class="btn btn-primary" type="submit" ${gmOptions ? '' : 'disabled'}>Créer le salon</button></form>${gmOptions ? '' : '<p class="notice">Aucun compte joueur n’est connecté. Demande au maître du jeu de se connecter : la liste se met à jour toute seule.</p>'}</section>` : `<section class="panel"><div class="eyebrow">Le village est calme</div><h2>Aucune partie en cours</h2><p class="muted">Dès que l’administrateur ouvrira un salon, tu pourras le rejoindre ici.</p></section>`;
	} else if (game.status === 'lobby' && !canManage()) {
		const joined = game.players.includes(data.currentUser);
		const full = game.players.length >= game.playerLimit;
		content = `<section class="panel"><div class="eyebrow">Le village est calme</div><h2>Aucune partie n’est lancée</h2><p class="muted">${joined ? 'Tu as rejoint la préparation. Le maître du jeu lancera la partie dès que tout sera prêt.' : `L’administrateur prépare une partie. ${game.players.length} joueur(s) inscrit(s) sur ${game.playerLimit}.`}</p>${joined ? '' : `<button class="btn btn-primary" onclick="joinGame()" ${full ? 'disabled' : ''}>${full ? 'Salon complet' : 'Rejoindre la partie'}</button>`}</section>`;
	} else {
		const masterSelect = isAdmin() && game.status === 'lobby' ? `<div class="divider"></div><label for="change-master">Maître du jeu</label><div class="top-actions"><select id="change-master">${gmOptions}</select><button class="btn btn-small" onclick="setMaster(document.getElementById('change-master').value)">Désigner</button></div>` : '';
		const playerRows = game.players.map(name => {
			const online = connected.includes(name);
			const alive = isAlive(name);
			const playerStatus = game.status === 'lobby' ? 'Joueur en attente' : alive ? 'En vie' : 'Mort';
			const role = isGM() && game.status !== 'lobby' ? ` · ${esc(game.assignments[name] || 'Sans rôle attribué')}` : '';
			const ejectButton = canManage() ? `<button class="btn btn-danger btn-small" aria-label="Éjecter ${esc(name)}" title="Éjecter ${esc(name)}" onclick="ejectPlayer(${jsArg(name)})">Éjecter</button>` : '';
			return `<div class="player-row ${alive ? '' : 'is-dead'}"><div class="player-row-main"><div>${isGM() ? `<button class="player-name-button" onclick="showPlayerInfo(${jsArg(name)})">${esc(name)}</button>` : `<span class="player-name">${esc(name)}</span>`}</div>${ejectButton}</div><div class="player-meta"><span class="presence-status ${online ? '' : 'offline'}">${online ? 'En ligne' : 'Hors ligne'}</span> · ${playerStatus}${role}</div></div>`;
		}).join('');
		const aliveCount = game.players.filter(isAlive).length;
		const deadCount = game.players.length - aliveCount;
		const lifeStats = game.status === 'lobby' ? '' : `<span class="stat">${aliveCount} en vie</span><span class="stat">${deadCount} morts</span>`;
		content = `<section class="panel"><div class="eyebrow">${game.status === 'lobby' ? 'En attente' : 'Partie en cours'}</div><h2>${esc(game.title)}</h2><p class="muted">${game.status === 'lobby' ? 'Les joueurs peuvent rejoindre la préparation depuis leur compte.' : 'La partie est en cours.'}</p><div class="statline"><span class="stat">${game.players.length} / ${game.playerLimit} joueurs</span><span class="stat">MJ : ${esc(game.gameMaster)}</span>${lifeStats}</div>${masterSelect}<div class="divider"></div><h3>Joueurs présents</h3><div class="player-list">${playerRows || '<p class="empty">En attente de joueurs.</p>'}</div></section>
			<section class="stack ${game.status !== 'lobby' ? 'game-first' : ''}">${game.status === 'lobby' && canManage() ? roleSetup() : ''}${game.status !== 'lobby' ? renderGame() : ''}${isAdmin() ? `<button class="btn btn-danger btn-small" onclick="resetGame()">${sandbox ? 'Quitter le mode test' : 'Fermer la partie'}</button>` : ''}</section>`;
	}
	const gameOnly = Boolean(game && !isAdmin());
	const intro = gameOnly ? '' : `<section class="intro"><div class="eyebrow">${isAdmin() ? 'Table de contrôle' : 'Bienvenue au village'}</div><h1>La partie commence.</h1></section>`;
	const connectedRows = connected.map(name => `<div class="presence-row"><span class="player-name">${esc(name)}</span><span class="presence-status">En ligne</span></div>`).join('') || '<p class="player-meta">Personne n’est connecté pour le moment.</p>';
	const presencePanel = isAdmin() ? `${sandbox ? '' : sandboxEntry()}<div class="eyebrow">Présence en direct</div><h3>Connectés au site</h3><p class="muted">${connected.length} en ligne</p><div class="presence-list">${connectedRows}</div>` : '';
	const helpPanel = `${presencePanel ? '<div class="divider"></div>' : ''}<div class="eyebrow">Rôles</div>${renderRoleCategories(role => `<div class="feed-item"><strong>${esc(role)}</strong><br>${esc(ROLE_INFO[role])}</div>`, 'role-help')}`;
	const rolesAside = `${presencePanel || helpPanel ? `<aside class="panel">${presencePanel}${helpPanel}</aside>` : ''}`;
	document.getElementById('app').innerHTML = `${sandboxPanel()}${intro}<div class="layout ${isAdmin() ? '' : 'layout-single'}">${content}${rolesAside}</div>`;
}
function renderGame() {
	const game = data.game;
	if (game.pendingHunter) {
		const options = game.players.filter(name => isAlive(name) && name !== game.pendingHunter).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		const hunterControls = data.currentUser === game.pendingHunter ? `<select id="hunter-target"><option value="">Ne tirer sur personne</option>${options}</select><button class="btn btn-primary full" style="margin-top:10px" onclick="hunterShot(document.getElementById('hunter-target').value)">Confirmer le tir</button>` : canManage() ? `<p class="notice">En attente du choix de ${esc(game.pendingHunter)}.</p><button class="btn btn-quiet full" onclick="hunterShot('')">Continuer sans tir</button>` : '<p class="notice">Le Chasseur choisit sa cible.</p>';
		return `<section class="panel"><h3>Dernier tir du chasseur</h3><p class="muted">${esc(game.pendingHunter)} peut entraîner un joueur avec lui.</p>${hunterControls}</section>`;
	}
	const ownRole = game.assignments[data.currentUser];
	const voyantResult = ownRole === 'Voyante' ? game.actions.Voyante : ownRole === WOLF_SEER && game.actions[WOLF_SEER]?.target ? game.actions[WOLF_SEER] : null;
	const voyeurResult = ownRole === 'Voyeur' ? game.actions.Voyeur : null;
	const usurpation = ownRole === 'Usurpateur' ? game.actions.Usurpateur : null;
	const roleCard = ownRole && game.status !== 'lobby' && isAlive(data.currentUser) ? `<div class="role-card"><div class="eyebrow">Ton rôle · garde-le secret</div><strong>${esc(ownRole)}</strong><p>${esc(ROLE_INFO[ownRole])}</p>${voyantResult ? `<p>Tu as observé ${esc(voyantResult.target)} : son rôle est <strong>${esc(voyantResult.role || 'non attribué')}</strong>.</p>` : ''}${voyeurResult ? `<p>Observation de ${esc(voyeurResult.target)} : ${voyeurResult.usedPower ? 'pouvoir utilisé' : 'aucun pouvoir repéré'}; ${voyeurResult.targetedByWolves ? 'ciblé(e) par les loups' : 'pas ciblé(e) par les loups'}.</p>` : ''}${usurpation ? `<p>Rôle copié pour ce tour : <strong>${esc(usurpation.copiedRole || 'Sans rôle')}</strong>. Le MJ applique ses effets.</p>` : ''}</div>` : '';
	const silenceNote = game.silenced && (canManage() || game.silenced === data.currentUser) ? `<p class="notice">${game.silenced === data.currentUser ? 'Le Dormeur t’a empêché de parler' : `${esc(game.silenced)} ne peut pas parler`} pendant ce tour. Le droit de vote est conservé.</p>` : '';
	const phaseLabels = { election: 'Élection du maire', night: `Nuit ${game.round}`, day: 'Le village se réunit', vote: 'Vote du village', ended: 'Fin de partie' };
	let body = '';
	if (game.phase === 'election') {
		body = `<p class="muted">Chaque joueur vivant vote pour le candidat de son choix.</p>${isAlive(data.currentUser) && game.players.includes(data.currentUser) ? candidateButtons('mayor') : '<p class="notice">Tu es spectateur de cette élection.</p>'}${canManage() ? `<div class="divider"></div><p class="player-meta">${Object.keys(game.votes).length} vote(s) reçu(s)</p><button class="btn btn-primary full" onclick="resolveElection()">Clore l’élection</button>` : ''}`;
	} else if (game.phase === 'night') {
		body = stagePanel();
	} else if (game.phase === 'day') {
		body = `<p class="muted">${esc(game.history[0] || 'Le village se réveille.')}</p>${canManage() ? '<button class="btn btn-primary full" onclick="openVote()">Ouvrir le vote du village</button>' : '<p class="notice">Discutez ensemble, puis le maître du jeu ouvrira le vote.</p>'}`;
	} else if (game.phase === 'vote') {
		body = `<p class="muted">Choisissez qui le village souhaite éliminer. Le maire vote comme les autres.</p>${isAlive(data.currentUser) && game.players.includes(data.currentUser) ? candidateButtons('day') : '<p class="notice">Tu ne peux pas participer à ce vote.</p>'}${canManage() ? `<div class="divider"></div><p class="player-meta">${Object.keys(game.votes).length} vote(s) reçu(s)</p><button class="btn btn-primary full" onclick="resolveDayVote()">Dépouiller les votes</button>` : ''}`;
	} else if (game.phase === 'ended') {
		const lovers = new Set(game.lovers || []);
		const relationshipLabel = game.lovers.length > 2 ? '· en trouple' : '· en couple';
		body = `<p class="muted">${esc(game.history[0])}</p><div class="feed">${game.players.map(name => `<div class="feed-item ${isAlive(name) ? '' : 'dead'}">${esc(name)}${isGM() ? ` · ${esc(game.assignments[name])}` : ''} ${isAlive(name) ? '· vivant(e)' : '· éliminé(e)'}${game.lovers.length > 1 && lovers.has(name) ? ` ${relationshipLabel}` : ''}</div>`).join('')}</div>${canManage() ? '<button class="btn btn-primary full" style="margin-top:14px" onclick="restartGame()">Relancer la partie</button>' : ''}`;
	}
	const living = game.players.filter(isAlive);
	return `<section class="panel"><div class="phase-banner"><div class="eyebrow">${game.phase === 'night' ? `Nuit ${game.round}` : game.round ? `Jour ${game.round}` : 'Début de partie'}</div><h2>${esc(phaseLabels[game.phase] || 'Partie')}</h2><p class="muted">${living.length} en vie · ${game.players.length - living.length} morts</p></div>${roleCard}${silenceNote}${body}<div class="divider"></div><h3>Journal du village</h3><div class="feed">${villageHistory(game).slice(0, 5).map(line => `<div class="feed-item">${esc(line)}</div>`).join('')}</div>${canManage() ? '<button class="btn btn-small" style="margin-top:12px" onclick="showGameHistory()">Historique complet</button>' : ''}</section>`;
}
// ===================== MODE TEST (ADMIN) =====================
// Partie fictive avec de faux joueurs, uniquement sur cet appareil. L'admin est le MJ et peut
// « prendre la place » de n'importe quel joueur pour jouer son rôle. Rien n'est envoyé à Firebase :
// la vraie partie continue de se synchroniser en arrière-plan et revient à la sortie du mode test.
const SANDBOX_NAMES = ['Alice', 'Bastien', 'Chloé', 'Dylan', 'Emma', 'Félix', 'Gabin', 'Hugo', 'Inès', 'Jade', 'Kylian', 'Léa', 'Manon', 'Noé', 'Océane', 'Paul', 'Quentin', 'Rose', 'Sacha', 'Tom', 'Ulysse', 'Victor'];
const SANDBOX_UNDO_LIMIT = 80;
function sandboxEntry() {
	return `<details class="accordion debug-entry"><summary>Mode test</summary><div class="accordion-body">
		<p class="muted">Crée une partie fictive avec de faux joueurs pour tester les rôles, les effets et les événements. Rien n’est envoyé aux autres joueurs, la vraie partie n’est pas touchée.</p>
		<form class="form-grid" onsubmit="startSandbox(event)"><label>Ta place dans le test<select name="seat"><option value="gm">Maître du jeu</option><option value="player">Joueur (tu reçois un rôle)</option></select></label><label>Nombre de joueurs<select name="count">${Array.from({ length: 17 }, (_, index) => index + 6).map(count => `<option value="${count}" ${count === 8 ? 'selected' : ''}>${count} joueurs</option>`).join('')}</select></label>
		<button class="btn btn-primary" type="submit">Lancer le mode test</button></form></div></details><div class="divider"></div>`;
}
function startSandbox(event) {
	event.preventDefault();
	if (!isAdmin() || sandbox) return;
	const form = new FormData(event.currentTarget);
	const count = Number(form.get('count'));
	const adminPlays = form.get('seat') === 'player';
	if (!Number.isInteger(count) || count < 6 || count > 22) return toast('Choisis entre 6 et 22 joueurs.');
	const admin = data.currentUser;
	const taken = new Set(data.users.map(item => item.username.toLowerCase()));
	const fakes = SANDBOX_NAMES.filter(name => !taken.has(name.toLowerCase()));
	for (let index = 1; fakes.length < count; index++) if (!taken.has(`test${index}`)) fakes.push(`Test${index}`);
	// Si l'admin joue, il prend une place de joueur et un faux joueur devient MJ.
	const players = adminPlays ? [admin, ...fakes.slice(0, count - 1)] : fakes.slice(0, count);
	const gm = adminPlays ? fakes[count - 1] : admin;
	const newcomers = adminPlays ? [...players.slice(1), gm] : players;
	sandbox = { admin, gm, adminPlays, realGame: clone(data.game), realUsers: data.users, realOnline: data.online, latestRaw: undefined, undo: [], last: null, toolsOpen: false };
	data.users = [...data.users, ...newcomers.map(username => ({ username, admin: false }))];
	data.online = [admin, ...newcomers];
	data.game = {
		title: 'Partie de test', gameMaster: gm, playerLimit: count, status: 'lobby', phase: 'lobby', round: 0,
		players, roles: { ...DEFAULT_ROLES }, assignments: {}, dead: [], votes: {}, mayor: null, stage: 0, actions: {},
		history: ['Partie de test : rien n’est envoyé aux autres joueurs.'], auditHistory: [], potions: { save: true, kill: true }, lovers: []
	};
	sandbox.last = clone(data.game);
	data.currentUser = gm;
	render(); window.scrollTo(0, 0); toast(adminPlays ? `Mode test lancé : ${gm} est le MJ, tu es joueur.` : 'Mode test lancé.');
}
function exitSandbox() {
	if (!sandbox) return;
	const previous = sandbox;
	sandbox = null;
	data.currentUser = previous.admin; data.users = previous.realUsers; data.online = previous.realOnline; data.game = previous.realGame;
	if (previous.latestRaw !== undefined) receiveGame(previous.latestRaw);
	render(); toast('Mode test terminé : retour à la vraie partie.');
}
function sandboxSave() {
	const snapshot = clone(data.game);
	if (same(snapshot, sandbox.last)) return;
	sandbox.undo.push(sandbox.last);
	if (sandbox.undo.length > SANDBOX_UNDO_LIMIT) sandbox.undo.shift();
	sandbox.last = snapshot;
}
function sandboxUndo() {
	if (!sandbox?.undo.length) return toast('Rien à annuler.');
	data.game = sandbox.undo.pop();
	sandbox.last = clone(data.game);
	render(); toast('Dernière action annulée.');
}
function sandboxEdit(change) {
	if (!sandbox || !data.game) return;
	change(data.game);
	save(); render();
}
function sandboxPeople() { return [...new Set([sandbox.gm, sandbox.admin, ...(data.game?.players || [])])]; }
function sandboxViewAs(name) {
	if (!sandbox) return;
	data.currentUser = sandboxPeople().includes(name) ? name : sandbox.gm;
	render();
}
function sandboxActor() {
	const game = data.game;
	if (!game || game.status !== 'playing') return null;
	if (game.pendingHunter) return { name: game.pendingHunter, label: 'Dernier tir du chasseur' };
	if (game.phase !== 'night') return { name: sandbox.gm, label: 'Le MJ fait avancer la partie' };
	const stage = currentStages()[game.stage];
	if (!stage) return { name: sandbox.gm, label: 'Le MJ annonce le matin' };
	if (stage.gmOnly) return { name: sandbox.gm, label: `${stage.role} (géré par le MJ)` };
	const roles = stage.roles || [stage.role];
	const name = game.players.find(player => isAlive(player) && roles.includes(game.assignments[player]));
	return { name: name || sandbox.gm, label: name ? `${stage.role} : ${name}` : `${stage.role} : personne en vie, le MJ peut passer` };
}
function sandboxGoActor() {
	const actor = sandboxActor();
	if (actor) sandboxViewAs(actor.name);
}
function shuffled(list) {
	const copy = list.slice();
	for (let index = copy.length - 1; index > 0; index--) { const other = Math.floor(Math.random() * (index + 1)); [copy[index], copy[other]] = [copy[other], copy[index]]; }
	return copy;
}
function sandboxClassicRoles() {
	sandboxEdit(game => {
		if (game.status !== 'lobby') return;
		const count = game.players.length;
		const roles = { ...DEFAULT_ROLES, 'Loup-garou': Math.max(1, Math.floor(count / 4)), Voyante: 1, Sorcière: 1, Chasseur: 1 };
		if (count >= 8) roles.Cupidon = 1;
		roles.Villageois = count - Object.values(roles).reduce((sum, value) => sum + value, 0);
		game.roles = roles; game.assignments = {};
	});
	sandboxDealRoles();
}
function sandboxDealRoles() {
	const game = data.game;
	if (!sandbox || game?.status !== 'lobby') return;
	const free = [];
	for (const [role, count] of Object.entries(game.roles)) {
		const used = Object.values(game.assignments).filter(assigned => assigned === role).length;
		for (let index = used; index < count; index++) free.push(role);
	}
	const waiting = game.players.filter(player => !game.assignments[player]);
	if (free.length < waiting.length) return toast(`Il manque ${waiting.length - free.length} rôle(s) pour tout le monde.`);
	sandboxEdit(current => shuffled(free).slice(0, waiting.length).forEach((role, index) => { current.assignments[waiting[index]] = role; }));
	toast('Rôles distribués au hasard.');
}
function sandboxLaunchProblem(game) {
	const requested = Object.values(game.roles).reduce((sum, count) => sum + count, 0);
	const assigned = Object.keys(game.assignments).length;
	if (game.players.length !== game.playerLimit) return `Il faut ${game.playerLimit} joueurs (${game.players.length} actuellement).`;
	if (requested !== game.players.length) return `${requested} rôle(s) choisi(s) pour ${game.players.length} joueurs.`;
	if (game.roles.Cupidon && game.roles.Tripidon) return 'Cupidon et Tripidon ne peuvent pas être ensemble.';
	if (assigned !== game.players.length || !roleCountsMatchAssignments(game)) return `${assigned} joueur(s) sur ${game.players.length} ont un rôle : distribue les rôles.`;
	return '';
}
function sandboxLaunch() {
	const game = data.game;
	if (!sandbox || game?.status !== 'lobby') return;
	const problem = sandboxLaunchProblem(game);
	if (problem) return toast(problem);
	const viewer = data.currentUser;
	data.currentUser = sandbox.gm;
	startFirstNight();
	data.currentUser = viewer;
	render();
}
function sandboxRandomVotes() {
	sandboxEdit(game => {
		if (!['election', 'vote'].includes(game.phase)) return;
		const alive = game.players.filter(isAlive);
		alive.forEach(voter => {
			const choices = game.phase === 'election' ? alive : alive.filter(name => name !== voter);
			game.votes[voter] = choices[Math.floor(Math.random() * choices.length)];
		});
	});
}
function sandboxAllVote(target) {
	if (!target) return;
	sandboxEdit(game => game.players.filter(isAlive).forEach(voter => { game.votes[voter] = target; }));
}
function sandboxToggleDead(name) {
	sandboxEdit(game => {
		if (game.dead.includes(name)) { game.dead = game.dead.filter(player => player !== name); game.history.unshift(`[Test] ${name} revient à la vie.`); }
		else { game.dead.push(name); game.history.unshift(`[Test] ${name} est tué(e) par le MJ.`); applyRoleDeathEffects(game, name); }
	});
}
function sandboxSetRole(name, role) {
	sandboxEdit(game => { game.assignments[name] = role; game.history.unshift(`[Test] ${name} devient ${role}.`); });
}
function sandboxPhase(phase) {
	sandboxEdit(game => {
		if (game.status === 'lobby') return;
		game.status = 'playing'; game.pendingHunter = null; game.stage = 0; game.votes = {};
		if (phase === 'night') {
			game.round = (game.round || 0) + 1; game.actions = {}; game.silenced = null;
			game.nightStages = getNightStages(game).map(stage => stage.role);
			game.history.unshift(`[Test] Saut à la nuit ${game.round}.`);
		} else {
			game.history.unshift(`[Test] Saut à : ${{ election: 'élection du maire', day: 'jour', vote: 'vote du village' }[phase]}.`);
		}
		game.phase = phase;
	});
}
function sandboxSet(key, value) {
	sandboxEdit(game => {
		if (key === 'potion-save') game.potions.save = value;
		if (key === 'potion-kill') game.potions.kill = value;
		if (key === 'infection') game.infectionUsed = !value;
		if (key === 'ancient') game.ancientSaved = !value;
	});
}
function sandboxPanel() {
	if (!sandbox) return '';
	const game = data.game;
	const who = name => `${name === sandbox.gm ? 'MJ · ' : ''}${esc(name)}${name === sandbox.admin ? ' (toi)' : ''}`;
	const viewing = who(data.currentUser);
	const roleOf = name => game?.assignments?.[name] || 'sans rôle';
	const viewOptions = sandboxPeople().map(name => `<option value="${esc(name)}" ${data.currentUser === name ? 'selected' : ''}>${who(name)}${name === sandbox.gm ? '' : ` · ${esc(roleOf(name))}${game && !isAlive(name) ? ' · mort' : ''}`}</option>`).join('');
	const actor = sandboxActor();
	const actorButton = actor ? `<p class="debug-turn">À jouer : <strong>${esc(actor.label)}</strong></p>${actor.name !== data.currentUser ? `<button class="btn btn-primary" onclick="sandboxGoActor()">Jouer en tant que ${actor.name === sandbox.gm ? 'MJ' : esc(actor.name)}</button>` : ''}` : '';
	let tools = '';
	if (game?.status === 'lobby') {
		tools = `<div class="top-actions"><button class="btn btn-small" onclick="sandboxClassicRoles()">Composition classique</button><button class="btn btn-small" onclick="sandboxDealRoles()">Distribuer les rôles au hasard</button></div><p class="player-meta">Choisis les rôles dans l’écran du MJ (ou la composition classique), distribue-les, puis lance la partie.</p>${sandboxLaunchProblem(game) ? `<p class="notice">${esc(sandboxLaunchProblem(game))}</p>` : ''}<button class="btn btn-primary full" onclick="sandboxLaunch()" ${sandboxLaunchProblem(game) ? 'disabled' : ''}>Lancer la partie</button>`;
	} else if (game) {
		const alive = game.players.filter(isAlive);
		const votes = ['election', 'vote'].includes(game.phase) ? `<h3>Votes</h3><div class="top-actions"><button class="btn btn-small" onclick="sandboxRandomVotes()">Votes au hasard</button><select aria-label="Tout le monde vote pour" onchange="sandboxAllVote(this.value)"><option value="">Tout le monde vote pour…</option>${alive.map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('')}</select></div><div class="divider"></div>` : '';
		const roleOptions = current => Object.keys(ROLE_INFO).map(role => `<option value="${esc(role)}" ${role === current ? 'selected' : ''}>${esc(role)}</option>`).join('');
		const rows = game.players.map(name => `<div class="debug-player ${isAlive(name) ? '' : 'is-dead'}"><span class="player-name">${esc(name)}${game.mayor === name ? ' · maire' : ''}${(game.lovers || []).includes(name) ? ' · ♥' : ''}${(game.doused || []).includes(name) ? ' · essence' : ''}</span><select aria-label="Rôle de ${esc(name)}" onchange="sandboxSetRole(${jsArg(name)}, this.value)">${roleOptions(game.assignments[name])}</select><button class="btn btn-small ${isAlive(name) ? 'btn-danger' : ''}" onclick="sandboxToggleDead(${jsArg(name)})">${isAlive(name) ? 'Tuer' : 'Ranimer'}</button></div>`).join('');
		const toggle = (key, label, on) => `<label class="debug-check"><input type="checkbox" ${on ? 'checked' : ''} onchange="sandboxSet('${key}', this.checked)"> ${label}</label>`;
		tools = `${votes}<h3>Aller à</h3><div class="top-actions"><button class="btn btn-small" onclick="sandboxPhase('night')">Nuit suivante</button><button class="btn btn-small" onclick="sandboxPhase('election')">Élection</button><button class="btn btn-small" onclick="sandboxPhase('day')">Jour</button><button class="btn btn-small" onclick="sandboxPhase('vote')">Vote</button></div>
			<div class="divider"></div><h3>Pouvoirs restants</h3><div class="debug-checks">${toggle('potion-save', 'Potion de vie', game.potions?.save)}${toggle('potion-kill', 'Potion de mort', game.potions?.kill)}${toggle('infection', 'Infection', !game.infectionUsed)}${toggle('ancient', 'Vie en plus de l’Ancien', !game.ancientSaved)}</div>
			<div class="divider"></div><h3>Joueurs</h3><div class="debug-players">${rows}</div>`;
	}
	return `<section class="panel debug-panel"><div class="debug-head"><div><div class="eyebrow">Mode test · rien n’est envoyé</div><strong>Vue : ${viewing}${data.currentUser !== sandbox.gm ? ` (${esc(roleOf(data.currentUser))})` : ''}</strong></div><button class="btn btn-danger btn-small" onclick="exitSandbox()">Quitter</button></div>
		<label>Voir le jeu en tant que<select aria-label="Voir le jeu en tant que" onchange="sandboxViewAs(this.value)">${viewOptions}</select></label>
		${actorButton}
		<div class="top-actions debug-row"><button class="btn btn-small" onclick="sandboxUndo()" ${sandbox.undo.length ? '' : 'disabled'}>Annuler la dernière action (${sandbox.undo.length})</button></div>
		${!tools ? '' : game?.status === 'lobby' ? `<div class="debug-lobby">${tools}</div>` : `<details class="accordion" ${sandbox.toolsOpen ? 'open' : ''} ontoggle="sandbox.toolsOpen = this.open"><summary>Outils du MJ de test</summary><div class="accordion-body">${tools}</div></details>`}
	</section>`;
}
function render() {
	if (sandbox && !user()) data.currentUser = sandbox.gm;
	roleCategoryOpenState = new Set([...document.querySelectorAll('details[data-role-category-key]')].filter(details => details.open).map(details => details.dataset.roleCategoryKey));
	topbar();
	if (booting) return renderBoot();
	if (!user()) return renderAuth();
	renderLobby();
}
document.documentElement.dataset.theme = localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
document.querySelector('meta[name="theme-color"]').content = document.documentElement.dataset.theme === 'dark' ? '#171717' : '#ffffff';
render();
startFirebase();
