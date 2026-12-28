const FIREBASE_CONFIG = {
	apiKey: "AIzaSyDEdV_qlV4kc4KeJakHaWLJcbVJWhdkwTg",
	authDomain: "romain-loup-garou.firebaseapp.com",
	databaseURL: "https://romain-loup-garou-default-rtdb.europe-west1.firebasedatabase.app",
	projectId: "romain-loup-garou",
	storageBucket: "romain-loup-garou.firebasestorage.app",
	messagingSenderId: "124234696098",
	appId: "1:124234696098:web:6a755cb077a7a27b159efb"
};
const FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/13.4.0/';
const EMAIL_DOMAIN = 'example.com';
const THEME_KEY = 'la-veillee-theme-v1';
const ADMIN_VIEW_KEY = 'la-veillee-admin-view-v1';
let adminView = localStorage.getItem(ADMIN_VIEW_KEY) === '1';
let adminForce = 0;
let playerPreview = false;
const SET_KEYS = new Set(['players', 'dead', 'lovers', 'doused', 'swallowed', 'candidates']);
const MAX_OPS_PER_SYNC = 250;
const ROLE_INFO = {
	'Loup-garou': 'Se réveille pendant le tour des loups et choisit une victime à dévorer.',
	'Villageois': 'Aucun pouvoir. Trouvez les loups et solotaire pendant le jour.',
	'Voyante': "À chaque nuit vous pouvez voir le rôle de quelqu'un.",
	'Sorcière': "Possède une potion qui ramène à la vie et une potion qui tue quelqu'u",
	'Chasseur': 'Après sa mort, il peut tirer sur un joueur et le tuer.',
	'Cupidon': 'Lors de la première nuit, il désigne deux amoureux.',
	'Petite fille': 'Peut discrètement espionner les loups pendant leur tour.',
	'Ancien': 'Résiste à une première attaque des loups-garous, mais s’il est éliminé par le vote du village, tous les villageois perdent leurs pouvoirs pour le reste de la partie.',
	'Salvateur': 'Protège un joueur contre les attaques des loups garous.',
	'Montreur d’ours': 'Choisit trois personnes pendant la nuit. Si au moins une est un loup, le maître du jeu annonce un grondement.',
	'Enfant sauvage': 'Choisit un modèle au début de la partie et rejoint les loups si ce modèle meurt.',
	'Chien-loup': 'Choisit au début de la partie de rejoindre le village ou les loups-garous.',
	"L'infect père des loups": 'Peut infecter une victime des loups une fois dans la partie au lieu de la tuer.',
	'Grand méchant loup': 'Peut choisir une victime supplémentaire tant qu’aucun loup-garou n’a été éliminé.',
	'Loup-garou blanc': 'Loup solitaire : il se réveille chaque nuit avec la meute et, une nuit sur deux, il peut en plus éliminer un loup-garou. Il gagne seul s’il est le dernier survivant.',
	'Ange': 'Remporte la partie s’il est éliminé lors du premier vote du village. S’il a rejoint les Phantom Thieves ou un couple, il perd ce pouvoir et gagne avec eux.',
	'Pyromane': "Peut mettre de l'essence sur des joueurs puis peut enflammer ces joueurs. Il gagne seul s'il est le dernier survivant.",
	'Dormeur': "Choisit une personne qui ne pourra pas parler pendant le prochain jour. La personne n'a pas accès au vote, y compris à celle du maire.",
	'Tripidon': 'Désigne trois amoureux pendant la première nuit.',
	'Voyeur': 'Villageois. Chaque nuit, bloque le pouvoir d’un rôle de nuit pour la nuit suivante. Pour la meute ou les Phantom Thieves, un seul membre (au hasard) est bloqué.',
	'Goblin': 'Désigne une personne dont il mangera la nourriture; cette action se déroule irl.',
	'Usurpateur': 'Il gagne seul. Chaque nuit, il vole un vêtement à une personne et copie son rôle pour un tour. Il voit le rôle de chacun dans sa liste, mais chaque rôle a une chance sur quatre d’être un faux.',
	'Loup-garou voyante': 'Loup-garou qui découvre chaque nuit le rôle d’un joueur, juste avant le réveil des loups. Elle ne vote pas pour dévorer, sauf si elle abandonne définitivement son pouvoir pendant son tour.',
	'Chaise longue': 'Chaque nuit, change de place irl avec une autre personne. Le maître du jeu confirme le déplacement.',
	'Joker': 'Il gagne avec les Phantom Thieves. La 2e nuit, il recrute une seule personne qui rejoint son camp. À partir de cette nuit-là, une seule fois dans la partie, les Phantom Thieves peuvent voter pour forcer quelqu’un à révéler son rôle au jour (en cas d’égalité, le pouvoir est gardé). Après la 2e nuit, chaque nuit, ils protègent un des leurs pour la nuit (jamais deux fois de suite le même).',
	'Rival': 'Villageois qui reçoit en secret un des amoureux comme cible, tiré au hasard. Si sa cible est éliminée par le vote du village et qu’il a voté contre elle, il prend sa place dans le couple (ou le trouple) : l’autre amoureux ne meurt pas de chagrin et le Rival devient solitaire avec son couple.',
	'Baba Yaga': 'Solitaire. Chaque nuit, elle avale une personne dans sa maison sur pattes de poulet, ou mange toutes les personnes déjà avalées. Une personne avalée ne peut ni parler ni voter ni utiliser son pouvoir de nuit : elle observe seulement. Les pouvoirs utilisés pendant la nuit où elle est avalée ou mangée sont annulés. Pendant le vote, le village peut accuser quelqu’un d’être Baba Yaga : si c’est elle, elle meurt, sinon rien ne se passe. Elle gagne seule si elle est la dernière survivante.',
	'Doduick': 'Doit énoncer à l’oral une notion de SES pendant la nuit. Le mj décide avant le début du jour s’il survit.',
	'Richard': 'Une seule fois dans la partie, pendant un vote du village et s’il n’est pas maire, il peut faire un coup d’état : il doit tuer quelqu’un. S’il tue un loup-garou ou un solitaire, il devient automatiquement maire.',
	'Juge': 'Chaque jour, il choisit une personne qui ne pourra pas voter, ni à l’élection du maire ni au vote du village.',
	'LIL BRO': 'Il ne peut parler qu’en disant « LIL BRO » à l’oral. S’il dit autre chose, le mj peut le tuer (action irl).'
};
const ROLE_CATEGORIES = {
	Vanilla: [
		{ name: 'Village', roles: ['Villageois', 'Voyante', 'Sorcière', 'Chasseur', 'Cupidon', 'Petite fille', 'Ancien', 'Salvateur', 'Montreur d’ours'] },
		{ name: 'Ambigus', roles: ['Enfant sauvage', 'Chien-loup'] },
		{ name: 'Loups-garous', roles: ['Loup-garou', "L'infect père des loups", 'Grand méchant loup'] },
		{ name: 'Solitaires', roles: ['Loup-garou blanc', 'Ange', 'Pyromane'] }
	],
	Custom: [
		{ name: 'Village', roles: ['Dormeur', 'Rival', 'Tripidon', 'Voyeur', 'Goblin', 'Doduick', 'Chaise longue', 'Richard', 'Juge', 'LIL BRO'] },
		{ name: 'Loups-garous', roles: ['Loup-garou voyante'] },
		{ name: 'Solitaires', roles: ['Usurpateur', 'Joker', 'Baba Yaga'] }
	]
};
const INFECT_ROLE = "L'infect père des loups";
const WOLF_SEER = 'Loup-garou voyante';
const PACK_ROLES = ['Loup-garou', "L'infect père des loups", 'Grand méchant loup'];
const WHITE_WOLF = 'Loup-garou blanc';
const WOLF_CAMP = [...PACK_ROLES, WOLF_SEER, WHITE_WOLF];
const RIVAL = 'Rival';
const JOKER = 'Joker';
const JOKER_CLAN = 'Phantom Thieves';
const BABA_YAGA = 'Baba Yaga';
function swallowedList(game) { return (game?.swallowed || []).filter(name => game.players.includes(name) && !game.dead.includes(name)); }
function isSwallowed(game, name) { return swallowedList(game).includes(name); }
const NIGHT_ORDER = [
	{ role: 'Usurpateur', prompt: 'Choisis la personne dont tu copieras le rôle pour un tour : la partie applique son pouvoir automatiquement. Attention : chaque rôle affiché a une chance sur quatre d’être faux.' },
	{ role: 'Cupidon', firstNight: true, prompt: 'Désigne deux joueurs qui seront amoureux.' },
	{ role: 'Tripidon', firstNight: true, prompt: 'Désigne trois joueurs qui formeront un trouple.' },
	{ role: 'Amoureux', firstNight: true, gmOnly: true, when: game => game.players.some(player => isAlive(player) && ['Cupidon', 'Tripidon'].includes(game.assignments[player])), prompt: 'Les amoureux se réveillent et se reconnaissent. Le MJ confirme quand c’est fait.' },
	{ role: JOKER, when: game => game.round === 2 && !(game.joker?.recruits || []).length, prompt: 'Choisis la personne qui rejoint ton camp. Tu ne recrutes qu’une seule fois.' },
	{ role: JOKER_CLAN, when: game => game.round >= 2, present: game => jokerClan(game).some(isAlive), prompt: 'Les Phantom Thieves se réveillent ensemble.' },
	{ role: 'Goblin', gmOnly: true, prompt: 'Choisis la personne dont tu mangeras la nourriture en présentiel.' },
	{ role: 'Chaise longue', gmOnly: true, prompt: 'La Chaise longue change de place en présentiel avec une autre personne. Le MJ confirme le déplacement.' },
	{ role: 'Voyante', prompt: 'Choisis un joueur dont tu veux voir le rôle.' },
	{ role: 'Montreur d’ours', prompt: 'Choisis trois personnes. Le maître du jeu annoncera un grondement si un loup est parmi elles.' },
	{ role: 'Enfant sauvage', firstNight: true, prompt: 'Choisis le joueur qui sera ton modèle.' },
	{ role: 'Chien-loup', firstNight: true, prompt: 'Choisis si tu rejoins le village ou les loups-garous.' },
	{ role: 'Salvateur', prompt: 'Choisis un joueur à protéger pour cette nuit.' },
	{ role: 'Dormeur', prompt: 'Choisis la personne qui ne pourra ni parler ni voter au prochain jour.' },
	{ role: WOLF_SEER, prompt: 'Choisis un joueur dont tu veux voir le rôle, ou abandonne définitivement ton pouvoir pour voter avec la meute dès cette nuit.' },
	{ role: 'Loups-garous', roles: [...PACK_ROLES, WHITE_WOLF], prompt: 'Les loups se réveillent ensemble et choisissent une victime. La Petite Fille peut les espionner en même temps.' },
	{ role: "L'infect père des loups", when: game => !game.infectionUsed, prompt: 'L’infect père des loups peut infecter la victime de la meute au lieu de la tuer (une seule fois par partie).' },
	{ role: 'Loup-garou blanc', everyOtherNight: true, prompt: 'Choisis un loup-garou à éliminer.' },
	{ role: 'Grand méchant loup', prompt: 'Le grand méchant loup peut choisir une victime supplémentaire.' },
	{ role: 'Sorcière', prompt: 'La sorcière peut utiliser une potion de vie ou de mort.' },
	{ role: 'Pyromane', prompt: 'Marque une personne avec de l’essence ou enflamme les personnes déjà marquées.' },
	{ role: BABA_YAGA, prompt: 'Baba Yaga avale une personne dans sa maison, ou mange toutes les personnes déjà avalées.' },
	{ role: 'Voyeur', prompt: 'Choisis un rôle : son pouvoir sera bloqué pendant la nuit suivante.' },
	{ role: 'Doduick', gmOnly: true, prompt: 'Le joueur doit énoncer à l’oral une notion de SES. Le MJ décide s’il survit.' }
];
const USURP_PREFIX = 'Usurpateur:';
const USURP_TURN_ROLES = ["L'infect père des loups", 'Grand méchant loup', 'Sorcière', 'Salvateur', 'Dormeur', 'Loup-garou blanc', 'Pyromane'];
const USURP_REVEAL_ROLES = ['Voyante', 'Loup-garou voyante', 'Voyeur', 'Montreur d’ours'];
// Rôles sans limite : tous les autres (rôles à pouvoir) sont limités à 1 exemplaire par partie.
const UNLIMITED_ROLES = ['Villageois', 'Loup-garou', 'LIL BRO'];
function roleLimit(role) { return UNLIMITED_ROLES.includes(role) ? Infinity : 1; }
function rolesOverLimit(roles) { return Object.entries(roles || {}).filter(([role, count]) => count > roleLimit(role)).map(([role]) => role); }
const DEFAULT_ROLES = Object.fromEntries(Object.keys(ROLE_INFO).map(role => [role, 0]));
let data = { users: [], currentUser: null, game: null, online: [] };
let authMode = 'login';
let roleCategoryOpenState = new Set();
let fb = null;
let uid = '';
let booting = true;
let bootError = '';
let pendingClaim = null;
let authFlash = '';
let bannedUids = {};
let adminUids = {};
let announcement = null;
let resetsByName = {};
let adminUndo = [];
const adminState = { open: false, tab: 'game', lastCode: null };
const ADMIN_UNDO_LIMIT = 60;
const RESET_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const RESET_DURATION = 24 * 60 * 60 * 1000;
const TEMP_PASSWORD_PATTERN = new RegExp(`^[${RESET_CODE_CHARS}]{8}$`);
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
let sandbox = null;
let gmUid = null;
let syncMode = null;
let modeListeners = [];
let viewParts = { public: undefined, view: undefined };
let lastFeedbackId = null;
let published = { public: undefined, views: {} };
let intentRun = null;
let clanProtectDraft = '';
let intentQueue = {};
const handledIntents = new Set();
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
	if (code.includes('email-already-in-use')) return 'Cet id est déjà pris.';
	if (/invalid-credential|wrong-password|user-not-found|invalid-login|invalid-email/.test(code)) return 'id ou mdp incorrect.';
	if (code.includes('weak-password')) return 'mdp au moins 6 caractères.';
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
function stopListening() { listeners.forEach(stop => stop()); listeners = []; modeListeners.forEach(stop => stop()); modeListeners = []; syncMode = null; }
function listenSoft(path, callback) {
	listeners.push(fb.onValue(dbRef(path), snapshot => callback(snapshot.val()), () => callback(null)));
}
async function readSoft(path) {
	try { return (await fb.get(dbRef(path))).val(); } catch (_) { return null; }
}
function isAdminUid(id) { return Boolean(id && adminUids[id]); }
async function claimProfile(account, claim) {
	const lower = claim.name.toLowerCase();
	let name = claim.name;
	const updates = { [`usernames/${lower}`]: account.uid };
	if (account.email !== usernameEmail(claim.name)) updates[`aliases/${lower}`] = account.email;
	if (claim.kind === 'reset') {
		const oldUid = await readSoft(`usernames/${lower}`);
		if (oldUid && oldUid !== account.uid) {
			const oldName = await readSoft(`users/${oldUid}/name`);
			if (oldName) { name = oldName; updates[`users/${oldUid}`] = null; }
		}
		updates[`resetClaims/${lower}`] = { code: claim.code, uid: account.uid };
		updates[`resets/${lower}`] = null;
	}
	updates[`users/${account.uid}`] = claim.kind === 'reset' ? { name, mustChange: true } : { name };
	await fb.update(fb.ref(fb.db), updates);
	return name;
}
async function openSession(account) {
	if (uid === account.uid) return;
	stopListening();
	uid = account.uid;
	booting = true; bootError = ''; gameLoaded = false; render();
	try {
		let name = (await fb.get(dbRef(`users/${uid}/name`))).val();
		const claim = pendingClaim;
		if (!name && claim && claim.email === account.email) {
			try { name = await claimProfile(account, claim); }
			catch (_) {
				pendingClaim = null;
				authFlash = claim.kind === 'reset' ? 'Identifiant ou mot de passe incorrect.' : 'Cet identifiant est déjà pris.';
				uid = '';
				await fb.deleteUser(account).catch(() => fb.signOut(fb.auth));
				return;
			}
			if (claim.kind === 'reset') toast('Mot de passe temporaire accepté : choisis ton nouveau mot de passe.');
		}
		if (!name) throw new Error('Profil introuvable pour ce compte. Il a peut-être été supprimé par l’administrateur.');
		data.currentUser = name;
		usersByUid[uid] = { name };
		const admins = await readSoft('admins');
		adminUids = isObj(admins) ? admins : {};
	} catch (error) {
		bootError = authMessage(error);
		return render();
	}
	pendingClaim = null;
	listen('users', value => {
		usersByUid = value || {};
		const mine = usersByUid[uid]?.name;
		if (!mine) { bootError = 'Ce compte a été supprimé par l’administrateur.'; booting = true; return render(); }
		if (sandbox && sandbox.admin !== mine) { if (data.currentUser === sandbox.admin) data.currentUser = mine; sandbox.admin = mine; }
		else if (!sandbox && mine !== data.currentUser) { data.currentUser = mine; toast(`Ton identifiant est maintenant ${mine}.`); }
		refreshPeople();
		if (isAuthority() && data.game && !sandbox) publishProjections(data.game);
	});
	listen('presence', value => { presenceUids = Object.keys(value || {}); refreshPeople(); });
	listenSoft('match/gm', value => { gmUid = typeof value === 'string' ? value : null; updateSyncMode(); });
	listenSoft('banned', value => { bannedUids = isObj(value) ? value : {}; if (gameLoaded) renderRemote(); });
	listenSoft('announcement', value => { announcement = isObj(value) && typeof value.text === 'string' ? { text: cleanText(value.text), at: Number(value.at) || 0 } : null; if (gameLoaded) renderRemote(); });
	listenSoft('admins', value => { adminUids = isObj(value) ? value : {}; refreshPeople(); updateSyncMode(); if (gameLoaded) renderRemote(); });
	if (isAdminUid(uid)) listenSoft('resets', value => { resetsByName = isObj(value) ? value : {}; if (gameLoaded) renderAdminDialog(); });
	markPresence();
}
function closeSession() {
	stopListening();
	uid = '';
	data = { users: [], currentUser: null, game: null, online: [] };
	usersByUid = {}; presenceUids = []; base = null; pending = []; deferredGame = undefined;
	bannedUids = {}; adminUids = {}; gmUid = null; viewParts = { public: undefined, view: undefined }; lastFeedbackId = null; published = { public: undefined, views: {} }; intentQueue = {}; announcement = null; resetsByName = {}; adminUndo = []; adminState.open = false; adminState.lastCode = null;
	document.getElementById('admin-dialog')?.close();
	booting = false; bootError = ''; gameLoaded = false;
	render();
}
function markPresence() {
	const presence = dbRef(`presence/${uid}`);
	fb.onDisconnect(presence).remove().then(() => fb.set(presence, true)).catch(() => {});
}
function refreshPeople() {
	const users = Object.entries(usersByUid).filter(([, item]) => typeof item?.name === 'string')
		.map(([id, item]) => ({ username: item.name, admin: isAdminUid(id) }))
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
	publishProjections(game);
	processIntents();
	finishReceive(changed);
}
function finishReceive(changed) {
	const first = !gameLoaded;
	gameLoaded = true;
	if (first) { booting = false; render(); } else if (changed) renderRemote();
}
function save() {
	if (playerPreview) return;
	if (sandbox) return sandboxSave();
	if (!uid) return;
	if (!isAuthority()) { data.game = clone(base); return; }
	syncGmUid(data.game);
	const ops = diffGame(base, clone(data.game));
	base = clone(data.game);
	if (!ops.length) return;
	pending.push(...ops);
	publishProjections(data.game);
	sync();
}
function sync() {
	if (!uid || !fb) return Promise.resolve();
	if (inflight) return inflight;
	inflight = (async () => {
		while (uid && pending.length) {
			const sent = pending.splice(0, MAX_OPS_PER_SYNC);
			try {
				const result = await fb.runTransaction(dbRef('match/full'), current => {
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
function uidOf(name) { return Object.entries(usersByUid).find(([, item]) => item?.name === name)?.[0] || null; }
function isAuthority() { return Boolean(uid) && (isAdminUid(uid) || (Boolean(gmUid) && gmUid === uid)); }
function isProcessor() { return Boolean(uid) && Boolean(gmUid) && gmUid === uid; }
function updateSyncMode() {
	if (!uid || !fb) return;
	const next = isProcessor() ? 'gm' : isAuthority() ? 'authority' : 'player';
	if (next === syncMode) return;
	syncMode = next;
	modeListeners.forEach(stop => stop()); modeListeners = [];
	base = null; pending = []; deferredGame = undefined;
	viewParts = { public: undefined, view: undefined };
	published = { public: undefined, views: {} };
	const on = (path, callback) => modeListeners.push(fb.onValue(dbRef(path), snapshot => callback(snapshot.val()), () => {}));
	if (next === 'player') {
		on('match/public', raw => receivePart('public', raw));
		on(`match/views/${uid}`, raw => receivePart('view', raw));
	} else {
		on('match/full', raw => receiveGame(raw));
		if (next === 'gm') on('match/intents', value => { intentQueue = isObj(value) ? value : {}; processIntents(); });
	}
}
function syncGmUid(game) {
	if (sandbox || !fb || !isAdminUid(uid) || intentRun) return;
	const wanted = game?.gameMaster ? uidOf(game.gameMaster) : null;
	if (wanted === gmUid) return;
	gmUid = wanted;
	fb.set(dbRef('match/gm'), wanted).catch(() => {});
}
const VIEW_DEFAULTS = { players: [], dead: [], votes: {}, history: [], roles: {}, assignments: {}, actions: {}, lovers: [], doused: [], swallowed: [], potions: { save: false, kill: false } };
function receivePart(key, raw) {
	viewParts[key] = raw;
	if (viewParts.public === undefined) return;
	const pub = parseGame(viewParts.public);
	const view = parseGame(viewParts.view);
	const game = pub ? { ...clone(VIEW_DEFAULTS), ...pub, ...(view || {}) } : null;
	if (game) game.assignments = { ...(pub.assignments || {}), ...(view?.assignments || {}) };
	const feedback = view?.feedback;
	if (feedback?.id && feedback.id !== lastFeedbackId) {
		if (lastFeedbackId !== null && Array.isArray(feedback.messages) && feedback.messages.length) toast(feedback.messages.join(' '));
		lastFeedbackId = feedback.id;
	} else if (lastFeedbackId === null) lastFeedbackId = '';
	const changed = !same(game, data.game);
	data.game = game;
	base = clone(game);
	finishReceive(changed);
}
const PUBLIC_KEYS = ['title', 'gameMaster', 'playerLimit', 'status', 'phase', 'round', 'stage', 'players', 'dead', 'votes', 'mayor', 'roles', 'paused', 'tieBreak', 'pendingHunter', 'pendingMayor', 'nightStages', 'villagePowersLost', 'swallowed', 'babaAccused', 'candidates', 'electionOpen', 'electionEndsAt', 'richardUsed', 'judged'];
function projectPublic(game) {
	const pub = {};
	for (const key of PUBLIC_KEYS) if (game[key] !== undefined) pub[key] = clone(game[key]);
	pub.history = villageHistory(game);
	if (game.status === 'ended') { pub.assignments = clone(game.assignments); pub.lovers = clone(game.lovers || []); }
	return pub;
}
const OWN_ACTION_ROLES = ['Voyante', 'Voyeur', 'Salvateur', 'Dormeur', 'Montreur d’ours', 'Cupidon', 'Tripidon', 'Enfant sauvage', 'Chien-loup', 'Goblin', 'Pyromane', 'Loup-garou blanc', 'Chaise longue', 'Doduick', 'Sorcière', WOLF_SEER, JOKER, 'Usurpateur', BABA_YAGA];
function projectView(game, name) {
	const role = game.assignments?.[name];
	const actions = game.actions || {};
	const view = { assignments: role ? { [name]: role } : {}, actions: {} };
	const share = key => { if (actions[key] !== undefined) view.actions[key] = clone(actions[key]); };
	const maskWolves = () => game.players.forEach(other => { if (other !== name && WOLF_CAMP.includes(game.assignments[other])) view.assignments[other] = 'Loup-garou'; });
	const shareRole = key => roleActionKeys(game, key).forEach(share);
	const mySlots = Object.entries(game.stagePlayers || {}).filter(([, player]) => player === name);
	if (mySlots.length) view.stagePlayers = Object.fromEntries(mySlots);
	if (OWN_ACTION_ROLES.includes(role)) { share(role); mySlots.forEach(([key]) => share(key)); }
	if (WOLF_CAMP.includes(role)) { maskWolves(); share('Loups'); shareRole(INFECT_ROLE); shareRole('Grand méchant loup'); view.infectionUsed = Boolean(game.infectionUsed); }
	if (role === 'Sorcière') { share('Loups'); view.potions = clone(witchPotions(game, name)); }
	if (role === 'Salvateur') { view.protectedLastRound = game.protectedLastRound || null; if (isObj(game.protectedLastBy) && Object.hasOwn(game.protectedLastBy, name)) view.protectedLastBy = { [name]: game.protectedLastBy[name] }; }
	if (role === 'Pyromane') view.doused = clone(game.doused || []);
	if (role === 'Usurpateur') {
		Object.keys(actions).filter(key => key.startsWith(USURP_PREFIX)).forEach(share);
		const copy = actions.Usurpateur?.player === name ? actions.Usurpateur.copiedRole : null;
		if (copy) { shareRole(copy); share('Loups'); view.potions = clone(witchPotions(game, actions.Usurpateur.target)); view.infectionUsed = Boolean(game.infectionUsed); view.doused = clone(game.doused || []); }
		if (PACK_ROLES.includes(copy) || copy === WOLF_SEER || copy === WHITE_WOLF) maskWolves();
		view.usurperShown = Object.fromEntries(game.players.map(player => [player, usurperShownRole(game, player)]));
	}
	const lovers = game.lovers || [];
	if (lovers.includes(name) || ['Cupidon', 'Tripidon'].includes(role)) view.lovers = clone(lovers);
	if (silencedList(game).includes(name)) view.silenced = name;
	if (game.rivals?.[name]) view.rivals = { [name]: clone(game.rivals[name]) };
	const clan = jokerClan(game);
	const copier = jokerCopier(game);
	if (clan.includes(name) || copier === name) {
		view.joker = clone(game.joker || {});
		view.joker.voters = clanVoters(game);
		game.players.filter(player => game.assignments[player] === JOKER).forEach(leader => { view.assignments[leader] = JOKER; });
		share(JOKER); share(JOKER_CLAN);
		if (copier && copier !== name) { view.actions.Usurpateur = clone(actions.Usurpateur); view.assignments[copier] = 'Usurpateur'; }
	}
	const myBlocks = (game.voyeurBlocks || []).filter(block => block && (block.by === name || (block.round === game.round && (block.player ? block.player === name : block.role === role))));
	if (myBlocks.length) view.voyeurBlocks = myBlocks.map(block => { const copy = clone(block); if (copy.player && copy.player !== name) delete copy.player; return copy; });
	Object.keys(view.actions).filter(key => key === 'Voyeur' || key.startsWith('Voyeur' + SLOT_SEP)).forEach(key => { if (isObj(view.actions[key])) delete view.actions[key].blockedPlayer; });
	if (role === 'Juge' && game.judgeUsed?.[name]) view.judgeUsed = { [name]: game.judgeUsed[name] };
	if (game.feedback?.[name]) view.feedback = clone(game.feedback[name]);
	if (game.observations?.[name]) view.observations = { [name]: clone(game.observations[name]) };
	return view;
}
function publishProjections(game) {
	if (sandbox || !fb || !uid || !isAuthority() || intentRun) return;
	const updates = {};
	if (!game) {
		if (published.public === null) return;
		updates['match/public'] = null; updates['match/views'] = null;
		if (isAdminUid(uid)) updates['match/intents'] = null;
		published = { public: null, views: {} };
	} else {
		const pub = JSON.stringify(projectPublic(game));
		if (pub !== published.public) updates['match/public'] = pub;
		const views = {};
		for (const name of game.players || []) { const id = uidOf(name); if (id) views[id] = JSON.stringify(projectView(game, name)); }
		for (const id of Object.keys(published.views)) if (!Object.hasOwn(views, id)) updates[`match/views/${id}`] = null;
		for (const [id, json] of Object.entries(views)) if (json !== published.views[id]) updates[`match/views/${id}`] = json;
		published = { public: pub, views };
	}
	if (Object.keys(updates).length) fb.update(fb.ref(fb.db), updates).catch(() => { published = { public: undefined, views: {} }; });
}
function shouldSendIntent() { return !intentRun && !sandbox && Boolean(uid) && !isAuthority(); }
function sendIntent(fn, args = []) {
	if (!uid || !fb) return Promise.resolve();
	const fields = {};
	document.querySelectorAll('#app select[id], #app input[id]').forEach(field => { fields[field.id] = field.type === 'checkbox' ? field.checked : field.value; });
	const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
	const payload = JSON.stringify({ fn, args: args.map(arg => arg === null || arg === undefined ? null : String(arg)), fields });
	return fb.set(dbRef(`match/intents/${uid}/${id}`), payload).then(() => toast('Action envoyée au MJ…'), () => toast('Envoi impossible : vérifie ta connexion.'));
}
const INTENT_ACTIONS = ['joinGame', 'leaveGame', 'castVote', 'castClanVote', 'cancelVote', 'richardCoup', 'judgeBlock', 'nightAction', 'usurperEchoAction', 'usePotion', 'hunterShot', 'mayorBreakTie', 'chooseMayorSuccessor', 'toggleCandidacy'];
function processIntents() {
	if (!isProcessor() || sandbox || inflight || !fb) return;
	const items = [];
	for (const [playerUid, list] of Object.entries(intentQueue)) {
		if (!isObj(list)) continue;
		for (const [id, raw] of Object.entries(list)) items.push({ playerUid, id, raw });
	}
	if (!items.length) return;
	items.sort((left, right) => left.id.localeCompare(right.id));
	const removals = {};
	let ran = false;
	for (const item of items) {
		removals[`match/intents/${item.playerUid}/${item.id}`] = null;
		const key = `${item.playerUid}/${item.id}`;
		if (handledIntents.has(key)) continue;
		handledIntents.add(key);
		const name = usersByUid[item.playerUid]?.name;
		if (!name || bannedUids[item.playerUid] || !data.game) continue;
		let intent = null;
		try { intent = JSON.parse(String(item.raw)); } catch (_) {}
		if (isObj(intent)) { runIntent(name, intent, item.id); ran = true; }
	}
	fb.update(fb.ref(fb.db), removals).catch(() => {});
	if (ran) renderRemote();
}
function runIntent(name, intent, id) {
	if (!INTENT_ACTIONS.includes(intent.fn) || typeof window[intent.fn] !== 'function') return;
	const fields = isObj(intent.fields) ? intent.fields : {};
	const args = (Array.isArray(intent.args) ? intent.args : []).slice(0, 3).map(arg => arg === null ? null : String(arg));
	const viewer = data.currentUser;
	const getById = document.getElementById;
	intentRun = { name, messages: [] };
	data.currentUser = name;
	document.getElementById = fieldId => (Object.hasOwn(fields, fieldId) ? { value: String(fields[fieldId] ?? ''), checked: Boolean(fields[fieldId]) } : null);
	try { window[intent.fn](...args); }
	catch (_) { intentRun.messages.push('Action impossible.'); }
	finally {
		document.getElementById = getById;
		data.currentUser = viewer;
	}
	const messages = intentRun.messages.slice(-3);
	intentRun = null;
	if (data.game && messages.length) {
		if (!isObj(data.game.feedback)) data.game.feedback = {};
		data.game.feedback[name] = { id, messages };
	}
	save();
}
function leaveGame() {
	if (shouldSendIntent()) return sendIntent('leaveGame');
	if (!data.game?.players?.includes(data.currentUser)) return;
	leaveActiveGame(data.currentUser);
	save();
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
function isAdmin() { return !sandbox && Boolean(user()?.admin) && (adminView || adminForce > 0); }
function asAdmin(action) { adminForce++; try { return action(); } finally { adminForce--; } }
function setAdminView(on) { adminView = Boolean(on); localStorage.setItem(ADMIN_VIEW_KEY, adminView ? '1' : '0'); render(); toast(adminView ? 'Vue admin activée.' : 'Vue admin désactivée : tu vois le site comme un joueur.'); }
function realAdmin() { return !intentRun && isAdminUid(uid); }
function isBanned() { return Boolean(uid && bannedUids[uid]) && !realAdmin(); }
function blockedByPause() { if (!data.game?.paused || realAdmin()) return false; toast('La partie est en pause.'); return true; }
function isGM() { return data.game?.gameMaster === data.currentUser; }
function canManage() { return isAdmin() || isGM(); }
function isAlive(name) { return !data.game?.dead.includes(name); }
function usurperCopy(game, name) {
	const usurp = game?.actions?.Usurpateur;
	if (!usurp || usurp.player !== name || game.assignments[name] !== 'Usurpateur' || usurp.expiresAfterRound !== game.round) return null;
	return usurp.copiedRole || null;
}
function jokerClan(game) {
	if (!game?.players) return [];
	const leaders = game.players.filter(name => game.assignments[name] === JOKER);
	const recruits = (game.joker?.recruits || []).filter(name => game.players.includes(name));
	return [...new Set([...leaders, ...recruits])];
}
function assignRivalTargets(game) {
	const lovers = (game.lovers || []).filter(name => game.players.includes(name) && !game.dead.includes(name));
	if (lovers.length < 2) return;
	if (!isObj(game.rivals)) game.rivals = {};
	for (const name of game.players) {
		if (game.assignments[name] !== RIVAL || game.rivals[name] || lovers.includes(name)) continue;
		game.rivals[name] = { target: lovers[Math.floor(Math.random() * lovers.length)], stolen: false };
	}
}
function rivalSteals(game, victim) {
	for (const [name, info] of Object.entries(game.rivals || {})) {
		if (info.stolen || info.target !== victim || game.assignments[name] !== RIVAL || game.dead.includes(name) || game.votes[name] !== victim || !(game.lovers || []).includes(victim)) continue;
		game.lovers = game.lovers.map(lover => lover === victim ? name : lover);
		info.stolen = true;
		recordAudit(`${name} (Rival) a fait éliminer ${victim} et prend sa place dans le couple.`);
		return;
	}
}
function rivalNote(game, name) {
	const info = game.rivals?.[name];
	if (!info) return 'Aucun couple ne t’a encore été attribué : tu n’as pas de cible pour l’instant.';
	if (info.stolen) return `Tu as pris la place de ${info.target} dans le couple : tu joues maintenant pour ton couple.`;
	if (!info.target || game.dead.includes(info.target) || !game.players.includes(info.target)) return 'Ta cible a disparu sans que ton vote ne l’élimine : tu restes villageois.';
	return `Ta cible : ${info.target}. Si le village l’élimine et que tu as voté contre elle, tu prends sa place dans le couple.`;
}
function baseTeam(game, name) {
	if (jokerClan(game).includes(name)) return 'thieves';
	if (game.assignments[name] === 'Usurpateur') return 'usurper';
	if (game.assignments[name] === 'Loup-garou blanc') return 'whitewolf';
	if (game.assignments[name] === 'Pyromane') return 'pyromaniac';
	if (game.assignments[name] === BABA_YAGA) return 'babayaga';
	if (WOLF_CAMP.includes(game.assignments[name])) return 'wolves';
	return 'village';
}
function playerTeam(game, name) {
	const lovers = (game.lovers || []).filter(player => game.players.includes(player));
	if (lovers.length > 1 && lovers.includes(name)) return 'couple';
	return baseTeam(game, name);
}
function jokerShield(game) {
	const shield = game?.joker?.shield;
	return shield && shield.round === game.round && game.phase === 'night' ? shield.target : null;
}
function jokerCopier(game) {
	const name = game?.actions?.Usurpateur?.player;
	return name && isAlive(name) && usurperCopy(game, name) === JOKER ? name : null;
}
function jokerNightTeam(game) {
	const copier = jokerCopier(game);
	return [...new Set([...jokerClan(game), ...(copier ? [copier] : [])])];
}
const VILLAGE_POWER_ROLES = ['Voyante', 'Sorcière', 'Chasseur', 'Cupidon', 'Tripidon', 'Petite fille', 'Salvateur', 'Montreur d’ours', 'Dormeur', 'Voyeur', 'Goblin', 'Chaise longue', 'Doduick', 'Enfant sauvage', 'Richard', 'Juge'];
function lostPower(game, role) { return Boolean(game?.villagePowersLost) && VILLAGE_POWER_ROLES.includes(role); }
function isHunter(game, name) { return (game.assignments[name] === 'Chasseur' && !lostPower(game, 'Chasseur')) || usurperCopy(game, name) === 'Chasseur'; }
// Votants des Phantom Thieves cette nuit. Un joueur ne sait pas qui le Voyeur a bloqué : sa vue reçoit la liste déjà calculée.
function clanVoters(game) {
	if (Array.isArray(game.joker?.voters)) return game.joker.voters;
	const blocked = voyeurBlockedPlayers(game, JOKER_CLAN);
	return jokerNightTeam(game).filter(name => isAlive(name) && !blocked.includes(name) && !isSwallowed(game, name));
}
function clanTargets(game) {
	const team = jokerNightTeam(game);
	return game.players.filter(name => isAlive(name) && !team.includes(name));
}
// Votes valables de la nuit en cours : { votant: cible }, cible vide = garder le pouvoir.
function clanVotes(game) {
	const votes = game.joker?.votes;
	if (!isObj(votes) || votes.round !== game.round) return {};
	const voters = clanVoters(game);
	const targets = clanTargets(game);
	return Object.fromEntries(Object.entries(votes.by || {}).filter(([voter, target]) => voters.includes(voter) && (target === '' || targets.includes(target))));
}
function clanTally(game) {
	const counts = new Map();
	Object.values(clanVotes(game)).forEach(target => counts.set(target, (counts.get(target) || 0) + 1));
	return [...counts].sort((left, right) => right[1] - left[1]);
}
function clanVoteResult(game) {
	const tally = clanTally(game);
	return tally.length && tally[0][1] !== tally[1]?.[1] ? tally[0][0] || null : null;
}
const TEAM_WINS = { village: 'les villageois gagnent, car ils étaient', wolves: 'les loups-garous gagnent, car ils étaient', couple: 'les amoureux gagnent, car ils étaient', thieves: 'les Phantom Thieves gagnent, car ils étaient', usurper: 'l’Usurpateur gagne, car il était', whitewolf: 'le Loup-garou blanc gagne, car il était', pyromaniac: 'le Pyromane gagne, car il était', babayaga: 'Baba Yaga gagne, car elle était' };
function markAliveBefore(game) { game.aliveBefore = game.players.filter(name => !game.dead.includes(name)); }
function hasNightRole(role) {
	const game = data.game;
	const stage = currentStages()[game.stage];
	if (!stage) return false;
	if (!game.players.includes(data.currentUser) || !isAlive(data.currentUser) || isSwallowed(game, data.currentUser)) return false;
	if (stage.echo) return role === stage.role && game.actions.Usurpateur?.player === data.currentUser;
	if (stage.role === JOKER_CLAN) return role === JOKER_CLAN && jokerNightTeam(game).includes(data.currentUser);
	if (stage.slot) return role === stage.role && stagePlayer(game, stage) === data.currentUser && game.assignments[data.currentUser] === stage.role;
	const roles = stage.roles || [stage.role];
	const copied = stage.role === 'Loups-garous' ? usurperCopy(game, data.currentUser) : null;
	return (roles.includes(game.assignments[data.currentUser]) || Boolean(copied && roles.includes(copied))) && (role === stage.role || roles.includes(role));
}
function canSubmitRoleAction(role) {
	const stage = currentStages()[data.game?.stage];
	if (!stage || stage.role !== role) return false;
	if (stage.gmOnly) return canManage() && !stageBlocked(data.game, stage);
	if (voyeurBlocked(data.game, stage) || voyeurBlockedPlayers(data.game, stage.role).includes(data.currentUser)) return false;
	return hasNightRole(role);
}
function nightActionKey(role, stage = null) { return stage?.slot && stage.role === role ? stage.id : role === 'Loups-garous' ? 'Loups' : role; }
function nightActionSubmitted(game, role, stage = currentStages()[game.stage]) {
	const action = game.actions[nightActionKey(role, stage)];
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
		case 'Dormeur': return `empêche ${action.target} de parler et de voter au prochain tour.`;
		case 'Voyeur': return VOYEUR_GROUPS[action.role] ? `bloque ${VOYEUR_GROUPS[action.role]} pour la nuit ${action.round} (tiré au hasard : ${action.blockedPlayer || 'personne'}).` : `bloque le pouvoir du rôle ${action.role} pour la nuit ${action.round}.`;
		case 'Goblin': return `prévoit de manger la nourriture de ${action.target} (en présentiel).`;
		case 'Usurpateur': return `copie le rôle de ${action.target} (${action.copiedRole || 'sans rôle'}) pour un tour.`;
		case 'Amoureux': return 'les amoureux se sont reconnus.';
		case JOKER: return `recrute ${action.target} dans son camp.`;
		case JOKER_CLAN: return `${[action.protect ? `protègent ${action.protect} pour la nuit` : '', action.reveal ? `forcent ${action.reveal} à révéler son rôle au jour` : ''].filter(Boolean).join(' et ') || 'n’utilisent pas leurs pouvoirs'}.`;
		case 'Chaise longue': return `a changé de place${action.target ? ` avec ${action.target}` : ''} (confirmé par le MJ).`;
		case "L'infect père des loups": return action.infect ? `infecte ${action.target}.` : 'n’infecte personne.';
		case 'Grand méchant loup': return action.target ? `choisit ${action.target} comme victime supplémentaire.` : 'ne choisit pas de victime supplémentaire.';
		case 'Doduick': return `le MJ décide que Doduick ${action.survives ? 'survit' : 'meurt'}.`;
		case 'Petite fille': return `espionne le réveil des loups${action.target ? ` et observe ${action.target}` : ''}.`;
		case 'Loup-garou blanc': return `choisit ${action.target} comme cible.`;
		case 'Pyromane': return action.ignite ? `enflamme ${names(action.targets)}.` : action.target ? `marque ${action.target} avec de l’essence.` : 'n’agit pas cette nuit.';
		case BABA_YAGA: return action.eat ? `mange ${names(action.targets)}.` : action.target ? `avale ${action.target} dans sa maison.` : 'n’agit pas cette nuit.';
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
	if (intentRun) { intentRun.messages.push(String(message)); return; }
	const el = document.getElementById('toast'); el.textContent = message; el.classList.add('show');
	clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2400);
}
const USERNAME_PATTERN = /^[\p{L}\p{N}_-]{3,18}$/u;
function randomEmail() {
	const bytes = crypto.getRandomValues(new Uint8Array(8));
	return `r.${[...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('')}@${EMAIL_DOMAIN}`;
}
async function loginEmail(username) {
	const alias = await readSoft(`aliases/${username.toLowerCase()}`);
	return typeof alias === 'string' && alias ? alias : usernameEmail(username);
}
async function authenticate(action, form, username, password) {
	const button = form.querySelector('button[type="submit"]');
	if (!fb) return setError(bootError || 'Connexion au serveur en cours, réessaie dans un instant.');
	button.disabled = true;
	setError(''); authFlash = '';
	try {
		if (action === 'login') {
			if (!USERNAME_PATTERN.test(username)) throw { code: 'invalid-credential' };
			try { await fb.signInWithEmailAndPassword(fb.auth, await loginEmail(username), password); }
			catch (error) {
				const temp = password.trim().toUpperCase();
				if (!/invalid-credential|wrong-password|user-not-found|invalid-login/.test(String(error?.code)) || !TEMP_PASSWORD_PATTERN.test(temp) || !await readSoft(`usernames/${username.toLowerCase()}`)) throw error;
				pendingClaim = { kind: 'reset', name: username, code: temp, email: randomEmail() };
				await fb.createUserWithEmailAndPassword(fb.auth, pendingClaim.email, temp);
			}
		} else if (action === 'register') {
			if (await readSoft(`usernames/${username.toLowerCase()}`)) throw { code: 'email-already-in-use' };
			pendingClaim = { kind: 'register', name: username, email: usernameEmail(username) };
			try { await fb.createUserWithEmailAndPassword(fb.auth, pendingClaim.email, password); }
			catch (error) {
				if (!String(error?.code).includes('email-already-in-use')) throw error;
				pendingClaim.email = randomEmail();
				await fb.createUserWithEmailAndPassword(fb.auth, pendingClaim.email, password);
			}
		}
	} catch (error) {
		pendingClaim = null;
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
	if (!USERNAME_PATTERN.test(username)) return setError('Choisis un identifiant de 3 à 18 caractères (lettres, chiffres, _ ou -).');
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
	if (Array.isArray(game.joker?.recruits)) game.joker.recruits = game.joker.recruits.filter(player => player !== name);
	if (isObj(game.rivals)) {
		delete game.rivals[name];
		for (const info of Object.values(game.rivals)) if (info?.target === name && !info.stolen) info.target = null;
	}
	if (game.mayor === name) game.mayor = null;
	if (game.pendingHunter === name) game.pendingHunter = null;
	if (game.pendingMayor === name) game.pendingMayor = null;
	if (game.silenced === name) game.silenced = null;
	game.silencedExtra = (game.silencedExtra || []).filter(player => player !== name); game.silencedExtra = [];
	game.doused = (game.doused || []).filter(player => player !== name);
	game.swallowed = (game.swallowed || []).filter(player => player !== name);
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
		const stage = stageFor(stageRole);
		if (stage?.echo) return game.players.includes(game.actions.Usurpateur?.player) && isAlive(game.actions.Usurpateur.player);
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
		await leaveGame();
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
	if (!onlineUsers().includes(master)) return setError('Le maître du jeu doit être connecté au site.');
	const title = String(form.get('title')).trim() || 'La partie du village';
	data.game = {
		title, gameMaster: master, status: 'lobby', phase: 'lobby', round: 0,
		players: data.currentUser === master ? [] : [data.currentUser], roles: { ...DEFAULT_ROLES }, assignments: {}, dead: [],
		votes: {}, mayor: null, stage: 0, actions: {}, history: ['Le village attend ses habitants.'], auditHistory: [],
		potions: { save: true, kill: true }, lovers: []
	};
	published = { public: undefined, views: {} };
	fb?.update(fb.ref(fb.db), { 'match/views': null, 'match/intents': null }).catch(() => {});
	save(); render(); toast('Le salon est ouvert.');
}
function joinGame() {
	if (shouldSendIntent()) return sendIntent('joinGame', []);
	if (!data.game || data.game.status !== 'lobby') return toast('Aucun salon ouvert pour le moment.');
	if (data.currentUser === data.game.gameMaster) return toast('Le maître du jeu ne peut pas rejoindre les joueurs.');
	if (!onlineUsers().includes(data.currentUser)) return toast('Connecte-toi au site pour rejoindre cette partie.');
	if (data.game.players.includes(data.currentUser)) return toast('Tu as déjà rejoint le village.');
	data.game.players.push(data.currentUser);
	save(); render(); toast('Tu as rejoint le village.');
}
function setMaster(name) {
	if (!isAdmin() || !data.game || data.game.status !== 'lobby' || !onlineUsers().includes(name)) return toast('Le maître du jeu doit être connecté au site avant le lancement.');
	const previous = data.game.gameMaster;
	if (previous === name) return toast(`${name} est déjà le maître du jeu.`);
	if (data.game.players.includes(name)) leaveActiveGame(name);
	data.game.gameMaster = name;
	const rejoins = previous && previous !== name && !data.game.players.includes(previous);
	if (rejoins) { data.game.players.push(previous); data.game.history.unshift(`${previous} n’est plus maître du jeu et rejoint les joueurs.`); }
	save(); render(); toast(rejoins ? `Maître du jeu désigné. ${previous} rejoint les joueurs.` : 'Maître du jeu désigné.');
}
function showPlayerInfo(name) {
	if (!isGM() || !data.game?.players.includes(name)) return;
	const game = data.game;
	const role = game.assignments[name] || 'Rôle non attribué';
	const facts = [`Rôle : ${role}`, `État : ${isAlive(name) ? 'En vie' : 'Éliminé(e)'}`];
	if (game.mayor === name) facts.push('Maire du village');
	if (game.votes[name]) facts.push(`Vote actuel : ${game.votes[name]}`);
	if (jokerClan(game).includes(name)) facts.push(role === JOKER ? 'Chef des Phantom Thieves' : 'Recruté(e) dans les Phantom Thieves');
	if (jokerShield(game) === name) facts.push('Protégé(e) par les Phantom Thieves cette nuit');
	if (role === RIVAL) facts.push(`Rival : ${rivalNote(game, name)}`);
	if (game.lovers.includes(name)) facts.push(`Amoureux(se) de : ${game.lovers.filter(player => player !== name).join(', ')}`);
	const actions = [];
	const wolfTarget = game.actions.Loups?.target || game.actions['Loup-garou']?.target;
	const witchTargets = roleActions(game, 'Sorcière').map(item => item.target).filter(Boolean);
	const witchTarget = role === 'Sorcière' ? ownAction(game, 'Sorcière', name)?.target : null;
	const seerAction = ownAction(game, 'Voyante', name);
	const seerTargets = roleActions(game, 'Voyante');
	if (role === 'Loup-garou' && wolfTarget) actions.push(`La meute a choisi ${wolfTarget}.`);
	const wolfSeerAction = ownAction(game, WOLF_SEER, name);
	if (role === WOLF_SEER && wolfSeerAction?.target) actions.push(`A observé ${wolfSeerAction.target} (${wolfSeerAction.role}).`);
	if (roleActions(game, WOLF_SEER).some(item => item.renounced && item.player === name)) actions.push('A abandonné son pouvoir de voyante cette nuit pour voter avec la meute.');
	if (role === 'Voyante' && seerAction) actions.push(`A observé ${seerAction.target} (${seerAction.role}).`);
	if (role === 'Sorcière') {
		actions.push(`Potion de vie : ${witchPotions(game, name).save ? 'disponible' : 'utilisée'}.`);
		actions.push(`Potion de mort : ${witchPotions(game, name).kill ? 'disponible' : 'utilisée'}.`);
		if (witchTarget) actions.push(`A ciblé ${witchTarget} avec la potion de mort.`);
	}
	if (role === 'Cupidon' && game.lovers.length) actions.push(`A lié ${game.lovers.join(' et ')}.`);
	if (wolfTarget === name) actions.push('Ciblé(e) par la meute cette nuit.');
	if (witchTargets.includes(name)) actions.push('Ciblé(e) par la potion de mort cette nuit.');
	if (seerTargets.some(item => item.target === name)) actions.push(`Rôle révélé à la voyante : ${seerTargets.find(item => item.target === name).role}.`);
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
	if (Number(value) > roleLimit(role)) toast(`${role} : ${roleLimit(role)} exemplaire maximum.`);
	const parsed = Math.max(0, Math.min(roleLimit(role), Math.max(game.roles[role] || 0, game.players.length - otherRoleCount), Number(value) || 0));
	game.roles[role] = parsed;
	const assignedPlayers = Object.keys(game.assignments).filter(name => game.assignments[name] === role);
	for (const name of assignedPlayers.slice(parsed)) delete game.assignments[name];
	save(); render();
}
function gmDealRoles() {
	const game = data.game;
	if (!canManage() || game?.status !== 'lobby') return;
	const free = [];
	for (const [role, count] of Object.entries(game.roles)) {
		const used = Object.values(game.assignments).filter(assigned => assigned === role).length;
		for (let index = used; index < count; index++) free.push(role);
	}
	const waiting = game.players.filter(player => player !== game.gameMaster && !game.assignments[player]);
	if (!waiting.length) return toast('Tous les joueurs ont déjà un rôle.');
	if (free.length < waiting.length) return toast(`Il manque ${waiting.length - free.length} rôle(s) pour tout le monde.`);
	shuffled(free).slice(0, waiting.length).forEach((role, index) => { game.assignments[waiting[index]] = role; });
	save(); render(); toast('Rôles distribués au hasard.');
}
function stepRole(button, delta) {
	const role = button.closest('.stepper').dataset.role;
	setRoleCount(role, (data.game.roles[role] || 0) + delta);
}
function roleSetup() {
	const game = data.game;
	const roleRows = renderRoleCategories(role => {
		const otherRoleCount = Object.entries(game.roles).reduce((sum, [name, count]) => sum + (name === role ? 0 : count), 0);
		const max = Math.min(roleLimit(role), Math.max(game.roles[role] || 0, game.players.length - otherRoleCount));
		const count = game.roles[role] || 0;
		return `<div class="role-count ${count ? 'has-count' : ''}"><label>${esc(role)}<small>${esc(ROLE_INFO[role])}</small></label>
			<div class="stepper" data-role="${esc(role)}"><button type="button" class="btn" aria-label="Retirer un ${esc(role)}" onclick="stepRole(this, -1)" ${count <= 0 ? 'disabled' : ''}>−</button><span class="stepper-value" aria-label="Nombre de ${esc(role)}">${count}</span><button type="button" class="btn" aria-label="Ajouter un ${esc(role)}" onclick="stepRole(this, 1)" ${count >= max ? 'disabled' : ''}>+</button></div></div>`;
	}, 'role-setup');
	const rows = game.players.map(name => `<div class="player-row"><div><div class="player-name">${esc(name)}</div><div class="player-meta">${name === game.gameMaster ? 'Maître du jeu' : 'Joueur'}</div></div>${roleSelect(name, game.assignments[name])}</div>`).join('');
	const requested = Object.values(game.roles).reduce((sum, count) => sum + count, 0);
	const assigned = Object.keys(game.assignments).length;
	const assignmentsMatchRoles = roleCountsMatchAssignments(game);
	const loversConflict = game.roles.Cupidon > 0 && game.roles.Tripidon > 0;
	const overLimit = rolesOverLimit(game.roles);
	return `<details class="accordion" open><summary>Rôles du village <span class="player-meta">${requested} rôle(s)</span></summary>
		<div class="accordion-body"><p class="muted">Ajuste les rôles, puis attribue-en un à chaque joueur.</p>${roleRows}
			${loversConflict ? '<p class="notice">Cupidon et Tripidon ne peuvent pas être configurés ensemble.</p>' : ''}
			${overLimit.length ? `<p class="notice">Un seul exemplaire autorisé : ${overLimit.map(esc).join(', ')}. Retire les doublons.</p>` : ''}
			<div class="divider"></div><h3>Attribution</h3>${rows ? `<div class="top-actions debug-row"><button class="btn btn-small" onclick="gmDealRoles()">Distribuer les rôles restants au hasard</button></div>${rows}` : '<p class="empty">En attente de joueurs.</p>'}
			<p class="notice">${assigned} joueur(s) attribué(s) sur ${game.players.length}. Le total des rôles doit correspondre au nombre de joueurs.</p>
			<button class="btn btn-primary full" onclick="startFirstNight()" ${game.players.length < MIN_PLAYERS || requested !== game.players.length || assigned !== game.players.length || !assignmentsMatchRoles || loversConflict || overLimit.length ? 'disabled' : ''}>Lancer la partie</button>
			${game.players.length < MIN_PLAYERS ? `<p class="player-meta">Il faut au moins ${MIN_PLAYERS} joueurs pour commencer (${game.players.length} actuellement).</p>` : requested > game.players.length ? `<p class="player-meta">Il y a plus de rôles (${requested}) que de joueurs (${game.players.length}) : retire des rôles.</p>` : ''}
		</div></details>`;
}
function startFirstNight() {
	const game = data.game;
	if (!canManage() || game.players.includes(game.gameMaster) || Object.hasOwn(game.assignments, game.gameMaster) || game.players.length < (sandbox ? SANDBOX_MIN_PLAYERS : MIN_PLAYERS) || (sandbox && game.players.length !== game.playerLimit) || Object.values(game.roles).reduce((sum, count) => sum + count, 0) !== game.players.length || Object.keys(game.assignments).length !== game.players.length || !roleCountsMatchAssignments(game)) return toast('Vérifie la capacité, les rôles et les joueurs.');
	if (game.roles.Cupidon && game.roles.Tripidon) return toast('Cupidon et Tripidon ne peuvent pas être dans la même partie.');
	const overLimit = rolesOverLimit(game.roles);
	if (overLimit.length) return toast(`Un seul exemplaire autorisé : ${overLimit.join(', ')}.`);
	game.phase = 'night'; game.status = 'playing'; game.round = 1; game.stage = 0; game.votes = {}; game.actions = {}; game.nightActors = {};
	game.nightStages = buildNightStages(game);
	game.history.unshift('La première nuit tombe.'); save(); render();
}
function candidateButtons(kind) {
	const game = data.game;
	const selected = game.votes[data.currentUser];
	const choices = kind === 'mayor' ? candidateList(game) : game.players.filter(isAlive);
	const tag = name => kind === 'mayor' ? `<small>Candidat(e)${name === data.currentUser ? ' · toi' : ''}</small>` : name === game.mayor ? '<small>Maire · vote ×2</small>' : '';
	const cls = name => [selected === name ? 'selected' : '', kind === 'mayor' ? 'is-candidate' : '', kind !== 'mayor' && name === game.mayor ? 'is-mayor' : ''].join(' ');
	const cancel = kind === 'day' && selected ? `<div class="top-actions vote-cancel"><span class="player-meta">Ton vote : <strong>${esc(selected)}</strong></span><button class="btn btn-small btn-quiet" onclick="cancelVote('day')">Retirer mon vote</button></div>` : '';
	return `<div class="vote-grid">${choices.map(name => `<button class="btn vote-card ${cls(name)}" onclick="castVote(${jsArg(kind)}, ${jsArg(name)})">${esc(name)}${tag(name)}</button>`).join('')}</div>${cancel}`;
}
function cancelVote(kind) {
	if (shouldSendIntent()) return sendIntent('cancelVote', [kind]);
	const game = data.game;
	if (blockedByPause()) return;
	if (kind !== 'day' || game.phase !== 'vote') return;
	if (game.tieBreak) return toast('Le vote est clos : le maire départage l’égalité.');
	const previous = game.votes[data.currentUser];
	if (!previous) return toast('Tu n’as pas encore voté.');
	delete game.votes[data.currentUser];
	recordAudit(`Retire son vote contre ${previous} (vote du village).`);
	save(); render();
}
function castVote(kind, name) {
	if (shouldSendIntent()) return sendIntent('castVote', [kind, name]);
	const game = data.game;
	if (blockedByPause()) return;
	if (!game.players.includes(data.currentUser) || !isAlive(data.currentUser) || !isAlive(name)) return toast('Tu ne peux pas voter pour ce joueur.');
	if (isSwallowed(game, data.currentUser)) return toast('Tu es avalé(e) par Baba Yaga : tu ne peux pas voter.');
	if (isSilenced(game, data.currentUser)) return toast('Le Dormeur t’a endormi(e) : tu ne peux pas voter.');
	if (isJudged(game, data.currentUser)) return toast('Le Juge t’a privé(e) de vote aujourd’hui.');
	if (kind === 'mayor' && game.phase !== 'election' || kind === 'day' && game.phase !== 'vote') return;
	if (kind === 'mayor' && !game.electionOpen) return toast('Les candidatures ne sont pas encore closes.');
	if (kind === 'mayor' && !candidateList(game).includes(name)) return toast('Cette personne ne se présente pas.');
	if (kind === 'day' && game.tieBreak) return toast('Le vote est clos : le maire départage l’égalité.');
	game.votes[data.currentUser] = name;
	recordAudit(`Vote pour ${name} (${kind === 'mayor' ? 'élection du maire' : 'vote du village'}).`);
	save(); render();
}
function tieBreakPanel() {
	const game = data.game;
	const tied = game.tieBreak.filter(isAlive);
	const buttons = `<div class="vote-grid">${tied.map(name => `<button class="btn vote-card" onclick="if (confirm(${jsArg(`Éliminer ${name} ?`)})) mayorBreakTie(${jsArg(name)})">${esc(name)}</button>`).join('')}</div>`;
	let action;
	if (data.currentUser === game.mayor) action = `<p class="notice">Tu es le maire : c’est à toi de choisir qui est éliminé.</p>${buttons}`;
	else if (canManage()) action = `<p class="notice">En attente du choix de ${esc(game.mayor)}. Si le maire annonce son choix à voix haute, tu peux le saisir à sa place :</p>${buttons}`;
	else action = `<p class="notice">Le maire ${esc(game.mayor)} choisit qui est éliminé.</p>`;
	return `<p class="muted">Égalité entre <strong>${tied.map(esc).join(', ')}</strong>. Le maire départage.</p>${action}${voteBoard()}`;
}
function castClanVote(name) {
	if (shouldSendIntent()) return sendIntent('castClanVote', [name]);
	const game = data.game;
	if (blockedByPause()) return;
	if (game?.status !== 'playing' || game.phase !== 'night' || !canSubmitRoleAction(JOKER_CLAN) || !clanVoters(game).includes(data.currentUser)) return toast('Tu ne peux pas voter avec les Phantom Thieves.');
	if (game.joker?.revealUsed) return toast('Le pouvoir de révélation a déjà été utilisé.');
	const target = name || '';
	if (target && !clanTargets(game).includes(target)) return toast('Choisis une personne hors des Phantom Thieves.');
	if (!isObj(game.joker)) game.joker = {};
	if (!isObj(game.joker.votes) || game.joker.votes.round !== game.round) game.joker.votes = { round: game.round, by: {} };
	game.joker.votes.by[data.currentUser] = target;
	recordAudit(`Vote des Phantom Thieves : ${target ? `révéler ${target}` : 'garder le pouvoir'}.`);
	save(); render();
}
function clanVotePanel() {
	const game = data.game;
	const votes = clanVotes(game);
	const mine = votes[data.currentUser];
	const card = (target, label) => `<button class="btn vote-card ${mine === target ? 'selected' : ''}" onclick="castClanVote(${jsArg(target)})">${label}</button>`;
	const tally = clanTally(game);
	const total = Object.keys(votes).length || 1;
	const lines = tally.map(([target, count]) => `<div class="vote-line ${count === tally[0][1] ? 'leading' : ''}"><div><strong>${target ? esc(target) : 'Garder ce pouvoir'}</strong> <span class="vote-count">${count} voix</span></div><div class="vote-bar"><span style="width:${Math.round(count / total * 100)}%"></span></div><div class="player-meta">${Object.keys(votes).filter(voter => votes[voter] === target).map(esc).join(', ')}</div></div>`).join('');
	const waiting = clanVoters(game).filter(name => !Object.hasOwn(votes, name));
	return `<div class="vote-grid">${clanTargets(game).map(name => card(name, esc(name))).join('')}${card('', 'Garder ce pouvoir<small>Ne révéler personne</small>')}</div><div class="vote-board"><h3>Votes des Phantom Thieves</h3>${lines || '<p class="player-meta">Personne n’a encore voté.</p>'}<p class="player-meta">${waiting.length ? `Pas encore voté : ${waiting.map(esc).join(', ')}` : 'Tout le monde a voté.'}</p></div>`;
}
function voteBoard() {
	const game = data.game;
	const voters = game.players.filter(name => canVote(game, name));
	const tally = voteTally();
	const top = tally[0]?.[1] || 0;
	const total = tally.reduce((sum, [, count]) => sum + count, 0) || 1;
	const groups = tally.map(([target, count]) => {
		const names = Object.entries(game.votes).filter(([, chosen]) => chosen === target).map(([voter]) => voter).sort((left, right) => left.localeCompare(right, 'fr'));
		const badges = `${target === game.mayor && game.phase === 'vote' ? ' <span class="badge badge-mayor">Maire</span>' : ''}${game.phase === 'election' ? ' <span class="badge badge-candidate">Candidat(e)</span>' : ''}`;
		return `<div class="vote-line ${count === top ? 'leading' : ''}"><div><strong>${esc(target)}</strong>${badges} <span class="vote-count">${count} voix</span></div><div class="vote-bar"><span style="width:${Math.round(count / total * 100)}%"></span></div><div class="player-meta">${names.map(name => voteWeight(game, name) > 1 ? `<span class="voter-mayor">${esc(name)} (maire, ×2)</span>` : esc(name)).join(', ')}</div></div>`;
	}).join('');
	const waiting = voters.filter(name => !game.votes[name]);
	const judged = judgedList(game).filter(isAlive);
	return `<div class="vote-board ${game.phase === 'election' ? 'election-board' : ''}"><h3>Votes de ce tour</h3>${judged.length ? `<p class="player-meta">Privé(e) de vote par le Juge aujourd’hui : ${judged.map(esc).join(', ')}</p>` : ''}${groups || '<p class="player-meta">Personne n’a encore voté.</p>'}${waiting.length ? `<p class="player-meta">Pas encore voté : ${waiting.map(esc).join(', ')}</p>` : '<p class="player-meta">Tout le monde a voté.</p>'}</div>`;
}
function voteWeight(game, voter) { return game.phase === 'vote' && voter === game.mayor ? 2 : 1; }
function voteTally() {
	const counts = {};
	Object.entries(data.game.votes).forEach(([voter, name]) => counts[name] = (counts[name] || 0) + voteWeight(data.game, voter));
	return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}
function candidateList(game) { return (game.candidates || []).filter(name => game.players.includes(name) && isAlive(name)); }
const ELECTION_DURATION = 45 * 1000;
function resetCandidacy(game) { game.candidates = []; game.electionOpen = false; game.electionEndsAt = null; }
function electionSecondsLeft(game) { return game?.electionEndsAt ? Math.max(0, Math.ceil((game.electionEndsAt - Date.now()) / 1000)) : null; }
function autoCloseElection() {
	const game = data.game;
	if (!game || game.phase !== 'election' || !game.electionOpen || !game.electionEndsAt || game.paused || Date.now() < game.electionEndsAt) return;
	if (!sandbox && !isAuthority()) return;
	asManager(() => {
		if (voteTally().length) return resolveElection(true);
		recordAudit('Fin du temps de l’élection : aucun vote.');
		resetCandidacy(game); game.phase = 'day'; game.stage = 0; game.votes = {};
		game.history.unshift('Le temps de l’élection est écoulé sans aucun vote : le village n’a pas de maire pour le moment.');
		save(); render();
	});
}
function tickElection() {
	document.querySelectorAll('[data-election-timer]').forEach(node => {
		const left = electionSecondsLeft(data.game);
		if (left === null) return;
		node.textContent = `${left} s`;
		node.closest('.election-timer')?.classList.toggle('urgent', left <= 10);
	});
	autoCloseElection();
}
setInterval(tickElection, 1000);
function toggleCandidacy() {
	if (shouldSendIntent()) return sendIntent('toggleCandidacy', []);
	const game = data.game;
	if (blockedByPause() || game?.phase !== 'election' || game.electionOpen) return;
	const me = data.currentUser;
	if (!game.players.includes(me) || !isAlive(me)) return toast('Tu ne peux pas te présenter.');
	if (isSwallowed(game, me)) return toast('Tu es avalé(e) par Baba Yaga : tu ne peux pas te présenter.');
	const list = candidateList(game);
	game.candidates = list.includes(me) ? list.filter(name => name !== me) : [...list, me];
	recordAudit(list.includes(me) ? 'Retire sa candidature à la mairie.' : 'Se présente à l’élection du maire.');
	save(); render();
}
function openMayorVote() {
	if (!canManage() || blockedByPause()) return;
	const game = data.game;
	if (game.phase !== 'election' || game.electionOpen) return;
	const list = candidateList(game);
	if (!list.length) return toast('Personne ne s’est présenté.');
	if (list.length === 1) return electMayor(game, list[0], `${list[0]} est le seul candidat et devient maire. Le village se réunit.`);
	game.candidates = list; game.electionOpen = true; game.votes = {}; game.electionEndsAt = Date.now() + ELECTION_DURATION;
	game.history.unshift(`Candidats à la mairie : ${list.join(', ')}. Le vote est ouvert pour ${ELECTION_DURATION / 1000} secondes.`);
	save(); render();
}
function skipElection() {
	if (!canManage() || blockedByPause() || data.game.phase !== 'election') return;
	const game = data.game;
	resetCandidacy(game); game.phase = 'day'; game.stage = 0; game.votes = {};
	game.history.unshift('Personne ne se présente : le village n’a pas de maire pour le moment.');
	save(); render();
}
function electMayor(game, name, message) {
	game.mayor = name; game.phase = 'day'; game.stage = 0; game.votes = {}; resetCandidacy(game);
	game.history.unshift(message); save(); render();
}
function electionPanel() {
	const game = data.game;
	const me = data.currentUser;
	const canTakePart = isAlive(me) && game.players.includes(me) && !isSwallowed(game, me);
	const canVoteNow = canVote(game, me);
	const list = candidateList(game);
	const steps = `<div class="election-steps"><div class="election-step ${game.electionOpen ? 'done' : 'active'}">1. Candidatures</div><div class="election-step ${game.electionOpen ? 'active' : ''}">2. Vote</div></div>`;
	const chips = list.length ? `<div class="candidate-list">${list.map(name => `<span class="candidate-chip ${name === me ? 'is-me' : ''}">${esc(name)}${name === me ? ' <span class="badge badge-me">toi</span>' : ''}</span>`).join('')}</div>` : '<p class="player-meta">Personne ne s’est encore présenté.</p>';
	if (!game.electionOpen) {
		const mine = list.includes(me);
		const listing = `<h3>Candidats (${list.length})</h3>${chips}`;
		const action = canTakePart ? `${mine ? '<p class="candidacy-status">Tu te présentes pour devenir maire.</p>' : ''}<button class="btn ${mine ? 'btn-danger' : 'btn-primary'} full" onclick="toggleCandidacy()">${mine ? 'Retirer ma candidature' : 'Me présenter'}</button>` : '<p class="notice">Tu ne peux pas te présenter à cette élection.</p>';
		const gm = canManage() ? `<div class="divider"></div>${list.length ? `<button class="btn btn-primary full" onclick="openMayorVote()">${list.length === 1 ? `Élire ${esc(list[0])} (seul candidat)` : 'Clore les candidatures et ouvrir le vote'}</button>` : '<button class="btn full" onclick="skipElection()">Personne ne se présente : passer l’élection</button>'}` : '';
		return `${steps}<p class="muted">Avant le vote, chacun décide s’il se présente pour devenir maire.</p><p class="mayor-rule">Le maire aura 2 voix au vote du village et départagera les égalités.</p>${listing}${action}${gm}`;
	}
	const left = electionSecondsLeft(game);
	const timer = left === null ? '' : `<div class="election-timer ${left <= 10 ? 'urgent' : ''}"><span>Temps restant pour voter</span><strong data-election-timer>${left} s</strong></div>`;
	return `${steps}${timer}<p class="muted">Chaque joueur vivant vote pour l’un des candidats. Le vote se clôt tout seul à la fin du temps.</p>${chips}${canVoteNow ? candidateButtons('mayor') : `<p class="notice">${isSilenced(game, me) ? 'Le Dormeur t’a endormi(e) : tu ne peux pas voter.' : isJudged(game, me) ? 'Le Juge t’a privé(e) de vote aujourd’hui.' : 'Tu es spectateur de cette élection.'}</p>`}${voteBoard()}${canManage() ? `<div class="divider"></div><p class="player-meta">${Object.keys(game.votes).length} vote(s) reçu(s)</p><button class="btn btn-primary full" onclick="resolveElection()">Clore l’élection</button>` : ''}`;
}
function resolveElection(timeUp = false) {
	if (!canManage() || blockedByPause()) return;
	if (!data.game.electionOpen) return toast('Ouvre d’abord le vote après les candidatures.');
	const tally = voteTally();
	if (!tally.length) return toast('Aucun vote enregistré.');
	resetCandidacy(data.game);
	data.game.mayor = tally[0][0]; data.game.phase = 'day'; data.game.stage = 0; data.game.votes = {};
	data.game.history.unshift(`${timeUp ? 'Le temps de l’élection est écoulé. ' : ''}${data.game.mayor} est élu(e) maire. Le village se réunit.`); save(); render();
}
function stageIsPresent(game, stage) {
	if (lostPower(game, stage.role)) return false;
	if (stage.when && !stage.when(game)) return false;
	if (stage.slot) { const holder = stagePlayer(game, stage); return Boolean(holder) && game.players.includes(holder) && isAlive(holder) && game.assignments[holder] === stage.role; }
	if (stage.present) return stage.present(game);
	if (stage.role === 'Amoureux') return true;
	const assignedRoles = stage.roles || [stage.role];
	return game.players.some(player => isAlive(player) && assignedRoles.includes(game.assignments[player]));
}
const SLOT_SEP = '#';
const SHARED_STAGES = ['Loups-garous', 'Amoureux', JOKER_CLAN, 'Usurpateur', JOKER, 'Cupidon', 'Tripidon'];
function stageHolders(game, stage) {
	const roles = stage.roles || [stage.role];
	return game.players.filter(player => isAlive(player) && roles.includes(game.assignments[player]));
}
function splitStage(game, stage) {
	if (SHARED_STAGES.includes(stage.role) || stage.roles || stage.present) return [{ ...stage, id: stage.role }];
	const holders = stageHolders(game, stage);
	if (holders.length < 2) return [{ ...stage, id: stage.role }];
	return holders.map((player, index) => ({ ...stage, id: `${stage.role}${SLOT_SEP}${index + 1}`, slot: index + 1, player }));
}
function getNightStages(game) {
	return NIGHT_ORDER.filter(stage => (!stage.firstNight || game.round === 1) && (!stage.everyOtherNight || game.round % 2 === 0) && stageIsPresent(game, stage)).flatMap(stage => splitStage(game, stage));
}
function buildNightStages(game) {
	const stages = getNightStages(game);
	game.stagePlayers = Object.fromEntries(stages.filter(stage => stage.slot).map(stage => [stage.id, stage.player]));
	return stages.map(stage => stage.id);
}
function stagePlayer(game, stage) {
	if (!stage?.slot) return null;
	return stage.player || game.stagePlayers?.[stage.id] || null;
}
function stageHolder(game, stage) {
	if (stage?.slot) return stagePlayer(game, stage);
	return stageHolders(game, stage)[0] || null;
}
function stageName(game, stage) {
	if (!stage) return '';
	if (!stage.slot) return stage.label || stage.role;
	const holder = canManage() ? stagePlayer(game, stage) : null;
	return `${stage.role} ${stage.slot}${holder ? ` (${holder})` : ''}`;
}
function roleActionKeys(game, role) { return Object.keys(game.actions || {}).filter(key => key === role || key.startsWith(role + SLOT_SEP)); }
function roleActions(game, role) { return roleActionKeys(game, role).map(key => game.actions[key]).filter(Boolean); }
function ownSlot(game, role, name) { return Object.entries(game.stagePlayers || {}).find(([key, player]) => player === name && key.startsWith(role + SLOT_SEP))?.[0] || null; }
function ownAction(game, role, name) {
	const slot = ownSlot(game, role, name);
	return slot ? game.actions[slot] : game.actions[role];
}
function witchPotions(game, name) { return game.potionsBy?.[name] || game.potions || { save: false, kill: false }; }
function takePotion(game, name, type) {
	if (!isObj(game.potionsBy)) game.potionsBy = {};
	game.potionsBy[name] = { ...witchPotions(game, name), [type]: false };
}
const VOYEUR_EXCLUDED = ['Voyeur', 'Amoureux'];
// Rôles de groupe : le Voyeur bloque un seul membre (tiré au hasard), pas tout le groupe.
const VOYEUR_GROUPS = { 'Loups-garous': '1 loup de la meute', [JOKER_CLAN]: '1 membre des Phantom Thieves' };
function voyeurGroupMembers(game, role) {
	if (role === JOKER_CLAN) return jokerNightTeam(game).filter(isAlive);
	const stage = NIGHT_ORDER.find(item => item.role === role);
	return game.players.filter(player => isAlive(player) && (stage?.roles || []).includes(game.assignments[player]));
}
function voyeurBlockableRoles(game) {
	const present = Object.entries(game.roles || {}).filter(([, count]) => count > 0).map(([role]) => role);
	const inGame = stage => stage.role === JOKER_CLAN ? present.includes(JOKER) : (stage.roles || [stage.role]).some(role => present.includes(role));
	return NIGHT_ORDER.filter(stage => !stage.firstNight && !stage.gmOnly && !VOYEUR_EXCLUDED.includes(stage.role) && inGame(stage)).map(stage => stage.role);
}
function voyeurBlocksNow(game) { return (game?.voyeurBlocks || []).filter(block => block && block.round === game.round && game.phase === 'night'); }
function voyeurBlockedPlayers(game, role) { return voyeurBlocksNow(game).filter(block => block.player && block.role === role).map(block => block.player); }
function voyeurBlocked(game, stage) {
	if (!stage || stage.echo) return false;
	if (VOYEUR_GROUPS[stage.role]) {
		const blocked = voyeurBlockedPlayers(game, stage.role);
		const members = voyeurGroupMembers(game, stage.role);
		return blocked.length > 0 && members.length > 0 && members.every(name => blocked.includes(name));
	}
	return voyeurBlocksNow(game).some(block => block.role === stage.role);
}
function stageBlocked(game, stage) {
	if (voyeurBlocked(game, stage)) return true;
	if (!stage || !swallowedList(game).length || stage.role === 'Amoureux' || stage.role === BABA_YAGA) return false;
	if (stage.echo) return isSwallowed(game, game.actions.Usurpateur?.player);
	if (stage.role === JOKER_CLAN) { const team = jokerNightTeam(game).filter(isAlive); return team.length > 0 && team.every(name => isSwallowed(game, name)); }
	if (stage.slot) return isSwallowed(game, stagePlayer(game, stage));
	const holders = stageHolders(game, stage);
	return holders.length > 0 && holders.every(name => isSwallowed(game, name));
}
function noteActor(game, key, actor) {
	if (!actor) return;
	if (!isObj(game.nightActors)) game.nightActors = {};
	game.nightActors[key] = actor;
}
function rememberObservation(game, seer, target) {
	if (!seer || !target) return;
	if (!isObj(game.observations)) game.observations = {};
	const list = (game.observations[seer] || []).filter(item => !(item.round === game.round && item.target === target));
	game.observations[seer] = [{ round: game.round, target, role: game.assignments[target] || null }, ...list];
}
function silencedList(game) { return [game.silenced, ...(game.silencedExtra || [])].filter(Boolean); }
function isSilenced(game, name) { return silencedList(game).includes(name); }
function judgedList(game) { return game?.judged && game.judged.round === game.round ? (game.judged.targets || []) : []; }
function isJudged(game, name) { return judgedList(game).includes(name); }
function canVote(game, name) { return game.players.includes(name) && isAlive(name) && !isSwallowed(game, name) && !isSilenced(game, name) && !isJudged(game, name); }
function stageFor(role) {
	if (typeof role === 'string' && role.startsWith(USURP_PREFIX)) {
		const copy = role.slice(USURP_PREFIX.length);
		return { role, id: role, copy, echo: true, label: `Usurpateur (${copy})`, prompt: `L’Usurpateur utilise le pouvoir volé : ${copy}.` };
	}
	if (typeof role === 'string' && role.includes(SLOT_SEP)) {
		const at = role.lastIndexOf(SLOT_SEP);
		const base = NIGHT_ORDER.find(stage => stage.role === role.slice(0, at));
		const slot = Number(role.slice(at + 1));
		return base && slot ? { ...base, id: role, slot } : null;
	}
	const base = NIGHT_ORDER.find(stage => stage.role === role);
	return base ? { ...base, id: role } : null;
}
function currentStages() {
	const game = data.game;
	if (Array.isArray(game.nightStages)) return game.nightStages.map(stageFor).filter(Boolean);
	return getNightStages(game);
}
function insertUsurperStage(game, copied) {
	if (!Array.isArray(game.nightStages)) game.nightStages = currentStages().map(stage => stage.id);
	const order = role => NIGHT_ORDER.findIndex(stage => stage.role === (role.startsWith(USURP_PREFIX) ? role.slice(USURP_PREFIX.length) : stageFor(role)?.role || role));
	const wanted = order(copied);
	let position = game.stage + 1;
	for (let index = game.stage + 1; index < game.nightStages.length; index++) if (order(game.nightStages[index]) <= wanted) position = index + 1;
	game.nightStages.splice(position, 0, USURP_PREFIX + copied);
}
function stagePanel() {
	const game = data.game;
	const stages = currentStages();
	const stage = stages[game.stage];
	if (!stage) return isGM()
		? `<div class="notice">Tous les rôles nocturnes ont agi.</div><button class="btn btn-primary full" onclick="finishNight()">Annoncer le matin</button>`
		: '<p class="notice">En attente du maître du jeu.</p>';
	const order = stages.map((item, index) => `<div class="phase-step ${index === game.stage ? 'active' : ''}">${index + 1}. ${esc(stageName(game, item))}</div>`).join('');
	const holder = stageHolder(game, stage);
	const targets = game.players.filter(isAlive).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
	const selectTarget = (id, label, options = targets) => `<label>${label}<select id="${id}">${options}</select></label>`;
	const multiTargets = (role, count) => Array.from({ length: count }, (_, index) => selectTarget(`${role}-target-${index + 1}`, `Personne ${index + 1}`)).join('');
	let action = '';
	if (stage.echo) {
		action = usurperEchoPanel(stage.copy);
	} else if (stage.role === 'Cupidon') {
		const choices = game.players.filter(isAlive).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid"><label>Premier amoureux<select id="lover-one">${choices}</select></label><label>Second amoureux<select id="lover-two">${choices}</select></label><button class="btn" onclick="nightAction('Cupidon')">Désigner les amoureux</button></div>`;
	} else if (stage.role === 'Tripidon') {
		action = `<div class="form-grid">${multiTargets('Tripidon', 3)}<button class="btn" onclick="nightAction('Tripidon')">Former le trouple</button></div>`;
	} else if (stage.role === 'Chien-loup') {
		action = `<div class="form-grid"><label>Camp choisi<select id="dogwolf-camp"><option value="Villageois">Village</option><option value="Loup-garou">Loups-garous</option></select></label><button class="btn" onclick="nightAction('Chien-loup')">Confirmer le camp</button></div>`;
	} else if (stage.role === 'Enfant sauvage' || stage.role === 'Salvateur' || stage.role === 'Dormeur' || stage.role === 'Goblin' || stage.role === 'Usurpateur') {
		const labels = { 'Enfant sauvage': 'Choisir le modèle', Salvateur: 'Protéger', Dormeur: 'Rendre silencieux', Goblin: 'Cible en présentiel', Usurpateur: 'Copier le rôle de' };
		const prior = stage.role === 'Salvateur' ? (holder && isObj(game.protectedLastBy) ? game.protectedLastBy[holder] || null : game.protectedLastRound) : null;
		const usurperLabel = name => {
			const truth = game.assignments[name] || 'Sans rôle';
			const shown = game.usurperShown?.[name] || usurperShownRole(game, name);
			return canManage() ? ` · ${truth}${shown !== truth ? ` (montré : ${shown})` : ''}` : ` · ${shown}`;
		};
		const options = game.players.filter(name => isAlive(name) && name !== prior && !(stage.role === 'Usurpateur' && game.assignments[name] === 'Usurpateur' && name === data.currentUser)).map(name => `<option value="${esc(name)}">${esc(name)}${stage.role === 'Usurpateur' ? esc(usurperLabel(name)) : ''}</option>`).join('');
		action = `<div class="form-grid">${selectTarget('night-target', labels[stage.role], options)}<button class="btn" onclick="nightAction(${jsArg(stage.role)})">Confirmer</button></div>${stage.role === 'Goblin' ? '<p class="player-meta">À réaliser hors du site, en présentiel.</p>' : ''}`;
	} else if (stage.role === 'Voyeur') {
		const roles = voyeurBlockableRoles(game);
		action = roles.length ? `<div class="form-grid">${selectTarget('voyeur-role', `Rôle bloqué pendant la nuit ${(game.round || 0) + 1}`, roles.map(role => `<option value="${esc(role)}">${esc(VOYEUR_GROUPS[role] ? `${role} (${VOYEUR_GROUPS[role]})` : role)}</option>`).join(''))}<button class="btn" onclick="nightAction('Voyeur')">Bloquer ce rôle</button></div>` : '<p class="notice">Aucun rôle de nuit à bloquer dans cette partie.</p>';
	} else if (stage.role === JOKER) {
		const clan = jokerClan(game);
		const options = game.players.filter(name => isAlive(name) && !clan.includes(name)).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid">${selectTarget('night-target', 'Personne qui rejoint ton camp', options)}<button class="btn" onclick="nightAction(JOKER)">Recruter</button></div>`;
	} else if (stage.role === JOKER_CLAN) {
		const clan = jokerClan(game);
		const copier = jokerCopier(game);
		const team = jokerNightTeam(game);
		const members = `<p class="muted">Phantom Thieves : <strong>${clan.map(name => `${esc(name)}${isAlive(name) ? '' : ' (mort)'}`).join(', ')}</strong>${copier && !clan.includes(copier) ? `, rejoints cette nuit par <strong>${esc(copier)}</strong> (Usurpateur)` : ''}.</p>`;
		let fields = '';
		if (game.round >= 3) {
			const last = game.joker?.protectedLast || null;
			const options = team.filter(name => isAlive(name) && name !== last).map(name => `<option value="${esc(name)}" ${clanProtectDraft === name ? 'selected' : ''}>${esc(name)}</option>`).join('');
			fields += `<p class="notice">Protégez un des vôtres pour cette nuit : il ne peut pas mourir (loups, sorcière, pyromane…).${last ? ` ${esc(last)} a été protégé(e) la nuit dernière et ne peut pas l’être de nouveau.` : ''}</p><label>Membre à protéger<select id="night-target" onchange="clanProtectDraft = this.value"><option value="">Ne protéger personne</option>${options}</select></label>`;
		}
		if (!game.joker?.revealUsed) {
			fields += `<p class="notice">Pouvoir à usage unique : votez pour forcer quelqu’un à révéler son rôle au village pendant le jour, ou pour garder ce pouvoir. En cas d’égalité, il est gardé.</p>${clanVotePanel()}`;
		} else {
			fields += '<p class="player-meta">Le pouvoir de révélation a déjà été utilisé.</p>';
		}
		action = `<div class="form-grid">${members}${fields}<button class="btn" onclick="nightAction(JOKER_CLAN)" ${!game.joker?.revealUsed && clanVoters(game).some(name => !Object.hasOwn(clanVotes(game), name)) ? 'disabled' : ''}>Confirmer</button></div>`;
	} else if (stage.role === 'Amoureux') {
		const lovers = (game.lovers || []).filter(name => game.players.includes(name));
		action = `<p class="notice">${lovers.length > 1 ? `Les amoureux (${lovers.map(esc).join(', ')}) se reconnaissent.` : 'Aucun couple n’a été formé cette nuit.'}</p><button class="btn btn-primary" onclick="nightAction('Amoureux')">Les amoureux se sont reconnus</button>`;
	} else if (stage.role === 'Chaise longue') {
		const player = holder;
		const others = game.players.filter(name => isAlive(name) && name !== player).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid"><p class="notice">${player ? `${esc(player)} doit changer de place avec quelqu’un, en présentiel.` : 'La Chaise longue est absente.'}</p>${selectTarget('night-target', 'Avec qui (facultatif)', `<option value="">Non précisé</option>${others}`)}<button class="btn btn-primary" onclick="nightAction('Chaise longue')">Confirmer le changement de place</button></div>`;
	} else if (stage.role === "L'infect père des loups") {
		const victim = game.actions.Loups?.target;
		action = `<p class="notice">${victim ? `Victime de la meute : <strong>${esc(victim)}</strong>.` : 'La meute n’a pas choisi de victime.'}</p><div class="top-actions">${victim ? `<button class="btn btn-primary" onclick="nightAction(INFECT_ROLE,'infect')">Infecter ${esc(victim)}</button>` : ''}<button class="btn" onclick="nightAction(INFECT_ROLE,'no')">Ne pas infecter</button></div>`;
	} else if (stage.role === 'Grand méchant loup') {
		const packTarget = game.actions.Loups?.target;
		const taken = roleActions(game, 'Grand méchant loup').map(item => item.target);
		const options = game.players.filter(name => isAlive(name) && name !== packTarget && !taken.includes(name) && !WOLF_CAMP.includes(game.assignments[name])).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid">${selectTarget('night-target', 'Victime supplémentaire', `<option value="">Ne pas en choisir</option>${options}`)}<button class="btn" onclick="nightAction('Grand méchant loup')">Valider</button></div>`;
	} else if (stage.role === 'Montreur d’ours') {
		action = `<div class="form-grid">${multiTargets('Bear', 3)}<button class="btn" onclick="nightAction('Montreur d’ours')">Vérifier le grondement</button></div>`;
	} else if (stage.role === 'Doduick') {
		const player = holder;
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
		const wolves = game.players.filter(name => isAlive(name) && name !== data.currentUser && WOLF_CAMP.includes(game.assignments[name])).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid">${selectTarget('night-target', 'Loup à éliminer', wolves)}<button class="btn" onclick="nightAction('Loup-garou blanc')">Valider le choix</button></div>`;
	} else if (stage.role === 'Pyromane') {
		action = `<div class="form-grid">${selectTarget('night-target', 'Personne à marquer', `<option value="">Ne pas en marquer</option>${targets}`)}${selectTarget('pyro-ignite', 'Enflammer les marqués', '<option value="">Ne pas enflammer</option><option value="ignite">Enflammer</option>')}<button class="btn" onclick="nightAction('Pyromane')">Confirmer</button></div>`;
	} else if (stage.role === BABA_YAGA) {
		const swallowed = swallowedList(game);
		const options = game.players.filter(name => isAlive(name) && !swallowed.includes(name) && game.assignments[name] !== BABA_YAGA).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		action = `<div class="form-grid">${swallowed.length ? `<p class="muted">Déjà dans ta maison : <strong>${swallowed.map(esc).join(', ')}</strong>.</p>` : '<p class="muted">Ta maison est vide.</p>'}${selectTarget('night-target', 'Personne à avaler', `<option value="">N’avaler personne</option>${options}`)}<button class="btn" onclick="nightAction(BABA_YAGA,'swallow')">Avaler</button>${swallowed.length ? `<div class="divider"></div><button class="btn btn-danger" onclick="if (confirm(${jsArg(`Manger ${swallowed.join(', ')} ?`)})) nightAction(BABA_YAGA,'eat')">Manger ${swallowed.length > 1 ? 'les personnes avalées' : esc(swallowed[0])}</button>` : ''}</div>`;
	} else if (stage.role === 'Sorcière') {
		const victim = game.actions.Loups?.target;
		const witchTargets = game.players.filter(name => isAlive(name) && name !== (holder || data.currentUser)).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		const potions = witchPotions(game, holder || data.currentUser);
		const saved = Boolean(game.actions.Loups?.saved);
		action = `<div class="form-grid"><p class="muted">${victim ? `Victime des loups : <strong>${esc(victim)}</strong>${saved ? ' (déjà sauvée)' : ''}` : 'Les loups n’ont pas choisi de victime.'}</p>
			<div class="top-actions"><button class="btn btn-small" onclick="usePotion('save')" ${!potions.save || !victim || saved ? 'disabled' : ''}>${potions.save ? 'Sauver la victime' : 'Potion de vie utilisée'}</button></div>
			${potions.kill ? '' : '<p class="player-meta">Potion de mort utilisée.</p>'}
			<label>Potion de mort<select id="witch-target"><option value="">Ne pas utiliser</option>${witchTargets}</select></label>
			<button class="btn" onclick="nightAction('Sorcière')">Terminer le tour de la sorcière</button></div>`;
	}
	const canAct = canSubmitRoleAction(stage.role);
	const submitted = nightActionSubmitted(game, stage.role, stage);
	const me = data.currentUser;
	const mine = stage.slot ? game.stagePlayers?.[stage.id] === me : stage.echo ? game.actions.Usurpateur?.player === me : stage.role === JOKER_CLAN ? jokerNightTeam(game).includes(me) : (stage.roles || [stage.role]).includes(game.assignments[me]) || (stage.role === 'Loups-garous' && game.assignments[me] === 'Petite fille');
	const groupBlocked = VOYEUR_GROUPS[stage.role] ? voyeurBlockedPlayers(game, stage.role) : [];
	if (voyeurBlocked(game, stage) && !submitted && (mine || canManage())) {
		action = canManage() ? `<p class="notice">Le Voyeur a bloqué ${VOYEUR_GROUPS[stage.role] ? `${groupBlocked.map(esc).join(', ')}, seul(s) membre(s) en état d’agir` : `le pouvoir du rôle ${esc(stage.role)}`} cette nuit. Passe ce rôle.</p>` : '<p class="notice">Le Voyeur a bloqué ton pouvoir : tu ne peux pas agir cette nuit.</p>';
	} else if (groupBlocked.includes(me) && !canManage() && !submitted) {
		action = `<p class="notice">Le Voyeur t’a bloqué(e) : tu ne participes pas au choix ${stage.role === JOKER_CLAN ? 'des Phantom Thieves' : 'de la meute'} cette nuit.</p>`;
	} else if (!canManage() && mine && isSwallowed(game, me)) {
		action = '<p class="notice">Tu es avalé(e) par la maison de Baba Yaga : tu ne peux pas utiliser ton pouvoir cette nuit.</p>';
	} else if (canManage() && !submitted && stageBlocked(game, stage)) {
		const who = stage.echo ? [game.actions.Usurpateur?.player] : stage.slot ? [stagePlayer(game, stage)] : stage.role === JOKER_CLAN ? jokerNightTeam(game).filter(isAlive) : stageHolders(game, stage);
		action = `<p class="notice">${who.filter(Boolean).map(esc).join(', ')} ${who.length > 1 ? 'sont avalés' : 'est avalé(e)'} par la maison de Baba Yaga : ce pouvoir est bloqué cette nuit. Passe ce rôle.</p>`;
	} else if (stage.role === 'Loups-garous' && !canManage() && game.assignments[data.currentUser] === 'Petite fille' && isAlive(data.currentUser) && !lostPower(game, 'Petite fille')) {
		action = '<p class="notice">Les loups sont réveillés : tu peux les espionner discrètement en entrouvrant les yeux. Attention à ne pas te faire repérer !</p>';
	} else if (stage.role === 'Amoureux' && !canManage() && (game.lovers || []).includes(data.currentUser)) {
		action = `<p class="notice">Tu es amoureux(se) de <strong>${game.lovers.filter(name => name !== data.currentUser).map(esc).join(' et ')}</strong>. Si l’un de vous meurt, l’autre meurt de chagrin.</p>`;
	} else if (!canAct) {
		action = submitted ? '<p class="notice">Action enregistrée.</p>' : '';
	} else if (submitted) {
		action = '<p class="notice">Ton action est enregistrée. Le maître du jeu peut poursuivre.</p>';
	}
	const skipButton = canManage() && !submitted && !(stage.role === 'Doduick' && !stageBlocked(game, stage)) ? '<button class="btn btn-quiet full" onclick="advanceStage()">Passer ce rôle</button>' : '';
	return `<div class="phase-order">${order}</div><h3>${esc(stageName(game, stage))} se réveille</h3><p class="muted">${esc(stage.prompt)}</p>${canManage() && groupBlocked.length && !voyeurBlocked(game, stage) ? `<p class="player-meta">Bloqué(e) par le Voyeur cette nuit : ${groupBlocked.map(esc).join(', ')}.</p>` : ''}${action}${canManage() && submitted ? '<button class="btn btn-primary full" onclick="advanceStage()">Continuer</button>' : ''}<div class="divider"></div>${skipButton}`;
}
function nightAction(role, decision = null) {
	if (shouldSendIntent()) return sendIntent('nightAction', [role, decision]);
	const game = data.game;
	if (blockedByPause()) return;
	if (!canSubmitRoleAction(role)) return toast('Seule la personne qui possède ce rôle peut choisir cette action.');
	const stage = currentStages()[game.stage];
	const holder = stageHolder(game, stage);
	const key = nightActionKey(role, stage);
	const shared = stage?.slot ? { had: Object.hasOwn(game.actions, role), value: game.actions[role] } : null;
	if (shared) delete game.actions[role];
	const result = nightActionApply(game, role, decision, holder);
	if (shared) {
		if (Object.hasOwn(game.actions, role)) { game.actions[key] = game.actions[role]; delete game.actions[role]; }
		if (shared.had) game.actions[role] = shared.value;
	}
	if (result === false) return;
	noteActor(game, key, stage?.gmOnly || stage?.slot ? holder : data.currentUser);
	recordAudit(`${stage?.slot ? stageName(game, stage) : role} : ${describeNightAction(role, game.actions[key] || {})}`);
	game.stage++;
	save(); render();
}
function nightActionApply(game, role, decision, holder) {
	const fail = message => { toast(message); return false; };
	if (role === 'Cupidon') {
		const one = document.getElementById('lover-one').value; const two = document.getElementById('lover-two').value;
		if (one === two) return fail('Choisis deux joueurs différents.');
		game.lovers = [one, two]; game.actions.Cupidon = { players: game.lovers };
		assignRivalTargets(game);
	} else if (role === 'Tripidon') {
		if (!sandbox && game.assignments && Object.values(game.assignments).includes('Cupidon')) return fail('Tripidon ne peut pas jouer avec Cupidon.');
		const players = [1, 2, 3].map(index => document.getElementById(`Tripidon-target-${index}`).value);
		if (new Set(players).size !== 3) return fail('Choisis trois personnes différentes.');
		game.lovers = players; game.actions.Tripidon = { players };
		assignRivalTargets(game);
	} else if (role === 'Chien-loup') {
		const player = holder;
		if (!player) return fail('Aucun Chien-loup vivant.');
		const camp = document.getElementById('dogwolf-camp').value;
		game.assignments[player] = camp; game.actions[role] = { player, camp };
	} else if (role === 'Enfant sauvage') {
		const player = holder;
		game.actions[role] = { player, model: document.getElementById('night-target').value };
	} else if (role === 'Salvateur') {
		const target = document.getElementById('night-target').value;
		const prior = holder && isObj(game.protectedLastBy) ? game.protectedLastBy[holder] || null : game.protectedLastRound;
		if (target === prior) return fail('Le Salvateur ne peut pas protéger deux nuits de suite la même personne.');
		game.actions[role] = { player: holder, target };
	} else if (role === 'Montreur d’ours') {
		const targets = [1, 2, 3].map(index => document.getElementById(`Bear-target-${index}`).value);
		if (new Set(targets).size !== 3) return fail('Choisis trois personnes différentes.');
		const wolfRoles = [...WOLF_CAMP, 'Loup-garou blanc'];
		const growls = targets.some(target => wolfRoles.includes(game.assignments[target]));
		game.actions[role] = { targets, growls };
		if (growls) game.history.unshift('L’ours gronde cette nuit.');
		toast(growls ? 'L’ours gronde : un loup se trouve parmi les personnes choisies.' : 'L’ours ne gronde pas.');
	} else if (role === 'Dormeur') {
		const target = document.getElementById('night-target').value;
		if (!game.silenced) game.silenced = target;
		else if (!silencedList(game).includes(target)) game.silencedExtra = [...(game.silencedExtra || []), target];
		game.actions[role] = { player: holder, target };
	} else if (role === 'Voyeur') {
		const blocked = document.getElementById('voyeur-role')?.value;
		if (!blocked || !voyeurBlockableRoles(game).includes(blocked)) return fail('Choisis un rôle à bloquer.');
		const round = (game.round || 0) + 1;
		const player = game.assignments[data.currentUser] === 'Voyeur' ? data.currentUser : holder;
		const members = VOYEUR_GROUPS[blocked] ? voyeurGroupMembers(game, blocked) : [];
		const victim = members.length ? members[Math.floor(Math.random() * members.length)] : null;
		game.actions[role] = { player, role: blocked, round, ...(VOYEUR_GROUPS[blocked] ? { blockedPlayer: victim } : {}) };
		game.voyeurBlocks = [...(game.voyeurBlocks || []).filter(block => block && block.round >= game.round && !(block.by === player && block.round === round)), { by: player, role: blocked, round, ...(VOYEUR_GROUPS[blocked] ? { player: victim } : {}) }];
		toast(VOYEUR_GROUPS[blocked] ? `${VOYEUR_GROUPS[blocked][0].toUpperCase()}${VOYEUR_GROUPS[blocked].slice(1)} sera bloqué pendant la nuit ${round}.` : `Le pouvoir du rôle ${blocked} sera bloqué pendant la nuit ${round}.`);
	} else if (role === 'Goblin') {
		const target = document.getElementById('night-target').value;
		game.actions[role] = { target };
		game.history.unshift(`Le Goblin prévoit de manger la nourriture de ${target} (action en présentiel).`);
	} else if (role === 'Usurpateur') {
		const target = document.getElementById('night-target').value;
		if (!target || target === data.currentUser) return fail('Choisis une autre personne.');
		const copiedRole = game.assignments[target] || null;
		game.actions[role] = { player: data.currentUser, target, copiedRole, expiresAfterRound: game.round };
		game.history.unshift('L’Usurpateur a volé un vêtement.');
		if (USURP_TURN_ROLES.includes(copiedRole)) insertUsurperStage(game, copiedRole);
	} else if (role === JOKER) {
		const target = document.getElementById('night-target').value;
		const clan = jokerClan(game);
		if (!target || !isAlive(target) || clan.includes(target)) return fail('Choisis une personne qui n’est pas déjà dans ton camp.');
		if (!isObj(game.joker)) game.joker = {};
		if (!Array.isArray(game.joker.recruits)) game.joker.recruits = [];
		if (game.round !== 2 || game.joker.recruits.length) return fail('Tu ne peux recruter qu’une personne, la 2e nuit.');
		game.joker.recruits.push(target);
		game.actions[role] = { target };
		toast(`${target} rejoint ton camp.`);
	} else if (role === JOKER_CLAN) {
		const target = game.round >= 3 ? document.getElementById('night-target')?.value || null : null;
		const votes = clanVotes(game);
		const waiting = game.joker?.revealUsed ? [] : clanVoters(game).filter(name => !Object.hasOwn(votes, name));
		if (waiting.length) return fail(`Il manque le vote de ${waiting.join(', ')}.`);
		const reveal = game.joker?.revealUsed ? null : clanVoteResult(game);
		const clan = jokerNightTeam(game);
		if (!isObj(game.joker)) game.joker = {};
		if (target && (!isAlive(target) || !clan.includes(target))) return fail('Les Phantom Thieves ne peuvent protéger que l’un des leurs.');
		if (target && target === game.joker.protectedLast) return fail('Les Phantom Thieves ne peuvent pas protéger deux nuits de suite la même personne.');
		game.actions[role] = { protect: target, reveal };
		game.joker.shield = target ? { target, round: game.round } : null;
		if (reveal) game.joker.revealUsed = true;
	} else if (role === 'Doduick') {
		const player = holder;
		if (!player || !decision) return fail('Le MJ doit décider si Doduick survit.');
		game.actions[role] = { player, survives: decision === 'alive' };
	} else if (role === WOLF_SEER) {
		if (decision === 'renounce') {
			const player = data.currentUser;
			game.actions[role] = { player, renounced: true };
			game.assignments[player] = 'Loup-garou';
			if (Array.isArray(game.nightStages) && !game.nightStages.includes('Loups-garous')) game.nightStages.splice(game.stage + 1, 0, 'Loups-garous');
			toast('Tu as abandonné ton pouvoir : tu votes avec la meute.');
		} else {
			const target = document.getElementById('night-target').value;
			if (!target || target === data.currentUser) return fail('Choisis un autre joueur.');
			game.actions[role] = { target, role: game.assignments[target] };
			rememberObservation(game, data.currentUser, target);
			toast(`${target} est ${game.assignments[target]}.`);
		}
	} else if (role === 'Voyante') {
		const target = document.getElementById('night-target').value;
		if (target === data.currentUser) return fail('La Voyante ne peut pas observer son propre rôle.');
		game.actions.Voyante = { target, role: game.assignments[target] };
		rememberObservation(game, data.currentUser, target);
		toast(`${target} est ${game.assignments[target]}.`);
	} else if (role === 'Loups-garous') {
		const target = document.getElementById('night-target').value;
		if (!target) return fail('Choisis une victime.');
		if (WOLF_CAMP.includes(game.assignments[target])) return fail('La meute ne peut pas choisir un membre de sa propre meute.');
		game.actions.Loups = { target };
	} else if (role === INFECT_ROLE) {
		const target = game.actions.Loups?.target || null;
		game.actions[role] = { target, infect: decision === 'infect' && Boolean(target) };
	} else if (role === 'Grand méchant loup') {
		const target = document.getElementById('night-target').value || null;
		if (target && target === game.actions.Loups?.target) return fail('Choisis une autre personne que la victime de la meute.');
		game.actions[role] = { target };
	} else if (role === 'Amoureux') {
		game.actions[role] = { players: (game.lovers || []).slice() };
	} else if (role === 'Chaise longue') {
		game.actions[role] = { player: holder || null, target: document.getElementById('night-target')?.value || null };
	} else if (role === 'Loup-garou blanc') {
		const target = document.getElementById('night-target')?.value || null;
		if (!target || target === data.currentUser || !WOLF_CAMP.includes(game.assignments[target])) return fail('Choisis un autre loup-garou.');
		game.actions[role] = { player: holder, target };
	} else if (role === 'Pyromane') {
		const target = document.getElementById('night-target').value || null;
		const doused = new Set(game.doused || []);
		const fresh = Boolean(target) && !doused.has(target);
		if (target) doused.add(target);
		const ignite = document.getElementById('pyro-ignite').value === 'ignite';
		game.actions[role] = { player: holder, target, fresh, ignite, targets: ignite ? [...doused] : [] };
		game.doused = ignite ? [] : [...doused];
	} else if (role === BABA_YAGA) {
		const swallowed = swallowedList(game);
		if (decision === 'eat') {
			if (!swallowed.length) return fail('Personne n’est avalé pour l’instant.');
			game.actions[role] = { eat: true, targets: swallowed };
			game.swallowed = [];
		} else {
			const target = document.getElementById('night-target')?.value || null;
			if (target && (!isAlive(target) || swallowed.includes(target) || game.assignments[target] === BABA_YAGA)) return fail('Choisis une autre personne.');
			game.actions[role] = { target };
			game.swallowed = target ? [...swallowed, target] : swallowed;
		}
	} else if (role === 'Sorcière') {
		const target = document.getElementById('witch-target').value;
		if (target && target === data.currentUser) return fail('La Sorcière ne peut pas utiliser sa potion de mort sur elle-même.');
		if (target && !witchPotions(game, holder || data.currentUser).kill) return fail('Ta potion de mort est déjà utilisée.');
		game.actions.Sorcière = { player: holder || data.currentUser, target: target || null };
	}
	return true;
}
function usurperCopyNote(copied) {
	if (USURP_TURN_ROLES.includes(copied)) return `Tu as un tour en plus cette nuit, juste après celui du rôle copié${PACK_ROLES.includes(copied) ? ', et tu votes aussi avec les loups garous' : ''}. S’il ne reste plus de pouvoir à utiliser, ton tour est vide.`;
	if (copied === JOKER) return 'Tu découvres les Phantom Thieves et, à partir de la 2e nuit, tu te réveilles avec eux : tu peux choisir leur action et même être protégé cette nuit. Tu ne gagnes pas avec eux.';
	if (USURP_REVEAL_ROLES.includes(copied)) return 'Ce rôle sera révélé à tout le village au lever du jour.';
	if (PACK_ROLES.includes(copied)) return 'Tu te réveilles avec la meute et tu peux choisir la victime.';
	if (copied === 'Chasseur') return 'Si tu meurs avant la prochaine nuit, tu pourras tirer sur quelqu’un.';
	if (copied === 'Ancien') return 'Tu résistes à une attaque des loups cette nuit.';
	return 'Ce rôle n’a pas de pouvoir utilisable : rien ne se passe.';
}
function usurperEchoPanel(copy) {
	const game = data.game;
	const me = game.actions.Usurpateur?.player;
	const victim = game.actions.Loups?.saved ? null : game.actions.Loups?.target;
	const options = list => list.map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
	const pick = (label, list, empty = '') => `<label>${label}<select id="usurp-target">${empty ? `<option value="">${empty}</option>` : ''}${options(list)}</select></label>`;
	const button = (label, decision, kind = 'btn') => `<button class="${kind}" onclick="usurperEchoAction(${jsArg(decision)})">${label}</button>`;
	const nothing = reason => `<p class="notice">${reason}</p>${button('Continuer', 'none', 'btn btn-primary')}`;
	const alive = game.players.filter(isAlive);
	if (copy === INFECT_ROLE) {
		if (game.infectionUsed || game.actions[INFECT_ROLE]?.infect) return nothing('L’infection a déjà été utilisée : il n’y a plus rien à voler.');
		if (!victim) return nothing('La meute n’a pas de victime à infecter cette nuit.');
		return `<p class="notice">Victime de la meute : <strong>${esc(victim)}</strong>.</p><div class="top-actions">${button(`Infecter ${esc(victim)}`, 'infect', 'btn btn-primary')}${button('Ne pas infecter', 'none')}</div>`;
	}
	if (copy === 'Grand méchant loup') {
		if (roleActions(game, 'Grand méchant loup').some(item => item.target)) return nothing('Le Grand méchant loup a déjà pris une victime supplémentaire cette nuit.');
		return `<div class="form-grid">${pick('Victime supplémentaire', alive.filter(name => name !== victim && name !== me && !WOLF_CAMP.includes(game.assignments[name])), 'Ne pas en choisir')}${button('Valider', 'pick')}</div>`;
	}
	if (copy === 'Sorcière') {
		const potions = witchPotions(game, game.actions.Usurpateur?.target);
		const canSave = potions.save && victim;
		const canKill = potions.kill && !roleActions(game, 'Sorcière').some(item => item.target && item.player === game.actions.Usurpateur?.target);
		if (!canSave && !canKill) return nothing('Les potions de la Sorcière sont déjà utilisées.');
		return `<div class="form-grid">${victim ? `<p class="muted">Victime des loups : <strong>${esc(victim)}</strong></p>` : '<p class="muted">Les loups n’ont pas de victime à sauver.</p>'}
			${canSave ? `<div class="top-actions">${button(`Sauver ${esc(victim)}`, 'save', 'btn btn-small')}</div>` : '<p class="player-meta">Potion de vie indisponible.</p>'}
			${canKill ? pick('Potion de mort', alive.filter(name => name !== me), 'Ne pas utiliser') : '<p class="player-meta">Potion de mort indisponible.</p>'}
			${button('Terminer', 'pick')}</div>`;
	}
	if (copy === 'Salvateur') return `<div class="form-grid">${pick('Protéger', alive)}${button('Protéger', 'pick')}</div>`;
	if (copy === 'Dormeur') {
		if (roleActions(game, 'Dormeur').some(item => item.target)) return nothing('Le Dormeur a déjà rendu quelqu’un muet cette nuit.');
		return `<div class="form-grid">${pick('Rendre silencieux', alive)}${button('Confirmer', 'pick')}</div>`;
	}
	if (copy === 'Loup-garou blanc') {
		const wolves = alive.filter(name => name !== me && WOLF_CAMP.includes(game.assignments[name]));
		if (!wolves.length) return nothing('Il n’y a aucun loup à éliminer.');
		return `<div class="form-grid">${pick('Loup à éliminer', wolves, 'Ne tuer personne')}${button('Valider', 'pick')}</div>`;
	}
	if (copy === 'Pyromane') {
		if (roleActions(game, 'Pyromane').some(item => item.ignite)) return nothing('Le Pyromane a déjà tout enflammé cette nuit.');
		return `<div class="form-grid">${pick('Personne à marquer', alive.filter(name => name !== me), 'Ne pas en marquer')}<label>Enflammer les marqués<select id="usurp-ignite"><option value="">Ne pas enflammer</option><option value="ignite">Enflammer</option></select></label>${button('Confirmer', 'pick')}</div>`;
	}
	return nothing('Ce pouvoir ne peut pas être utilisé.');
}
function usurperEchoAction(decision) {
	if (shouldSendIntent()) return sendIntent('usurperEchoAction', [decision]);
	const game = data.game;
	if (blockedByPause()) return;
	const stage = currentStages()[game.stage];
	if (!stage?.echo || !canSubmitRoleAction(stage.role)) return toast('Seul l’Usurpateur peut utiliser ce pouvoir.');
	const copy = stage.copy;
	const chosen = decision === 'pick' ? document.getElementById('usurp-target')?.value || null : null;
	const victim = game.actions.Loups?.saved ? null : game.actions.Loups?.target;
	let action;
	if (copy === INFECT_ROLE) {
		action = { target: victim || null, infect: decision === 'infect' && Boolean(victim) && !game.infectionUsed && !game.actions[INFECT_ROLE]?.infect };
	} else if (copy === 'Sorcière') {
		if (decision === 'save') {
			const witch = game.actions.Usurpateur?.target;
			if (!witchPotions(game, witch).save || !victim) return;
			takePotion(game, witch, 'save'); game.actions.Loups.saved = true; noteActor(game, 'Loups:saved', game.actions.Usurpateur?.player);
			recordAudit(`Usurpateur (Sorcière) : utilise la potion de vie sur ${victim}.`);
			save(); render(); return toast('La victime est sauvée.');
		}
		const witch = game.actions.Usurpateur?.target;
		action = { witch, target: witchPotions(game, witch).kill && !roleActions(game, 'Sorcière').some(item => item.target && item.player === witch) ? chosen : null };
	} else if (copy === 'Dormeur') {
		action = { target: roleActions(game, 'Dormeur').some(item => item.target) ? null : chosen };
		if (action.target) game.silenced = action.target;
	} else if (copy === 'Pyromane') {
		const doused = new Set(game.doused || []);
		const burnt = roleActions(game, 'Pyromane').some(item => item.ignite);
		const fresh = Boolean(chosen) && !burnt && !doused.has(chosen);
		if (chosen && !burnt) doused.add(chosen);
		const ignite = !burnt && document.getElementById('usurp-ignite')?.value === 'ignite';
		action = { target: chosen, fresh, ignite, targets: ignite ? [...doused] : [] };
		game.doused = ignite ? [] : [...doused];
	} else if (copy === 'Grand méchant loup') {
		action = { target: roleActions(game, 'Grand méchant loup').some(item => item.target) ? null : chosen };
	} else {
		action = { target: chosen };
	}
	game.actions[stage.role] = action;
	noteActor(game, stage.role, game.actions.Usurpateur?.player);
	recordAudit(`Usurpateur (${copy}) : ${action.target || action.infect || action.ignite ? describeNightAction(copy, action) : 'n’utilise pas le pouvoir.'}`);
	game.stage++;
	save(); render();
}
function usePotion(type) {
	if (shouldSendIntent()) return sendIntent('usePotion', [type]);
	const game = data.game;
	const stage = currentStages()[game.stage];
	if (blockedByPause() || stage?.role !== 'Sorcière' || !canSubmitRoleAction('Sorcière') || game.assignments[data.currentUser] !== 'Sorcière' || !game.players.includes(data.currentUser) || !isAlive(data.currentUser) || !witchPotions(game, data.currentUser)[type]) return;
	if (type === 'save') {
		const victim = game.actions.Loups?.target;
		if (!victim || game.actions.Loups.saved) return;
		takePotion(game, data.currentUser, 'save'); game.actions.Loups.saved = true; noteActor(game, 'Loups:saved', data.currentUser); recordAudit(`Utilise la potion de vie sur ${victim}.`); save(); render(); toast('La victime est sauvée.');
	}
}
function advanceStage() {
	if (!canManage() || blockedByPause()) return;
	const stage = currentStages()[data.game.stage];
	if (stage?.role === 'Doduick' && !nightActionSubmitted(data.game, 'Doduick', stage) && !stageBlocked(data.game, stage)) return toast('Le MJ doit confirmer si Doduick survit avant de poursuivre.');
	recordAudit(`Passe le tour de ${stage ? stageName(data.game, stage) : 'rôle'}.`);
	data.game.stage++; save(); render();
}
function finishNight() {
	if (!isGM() && !realAdmin() || blockedByPause()) return;
	const game = data.game;
	assignRivalTargets(game);
	const babaActions = roleActions(game, BABA_YAGA);
	cancelSwallowedPowers(game, babaActions);
	const killed = new Set();
	const usurp = game.actions.Usurpateur;
	const stolen = role => game.actions[USURP_PREFIX + role];
	const wolfAction = game.actions.Loups || game.actions['Loup-garou'];
	const salvateurs = roleActions(game, 'Salvateur');
	const protectedTargets = new Set([...salvateurs.map(item => item.target), stolen('Salvateur')?.target, jokerShield(game)].filter(Boolean));
	const protectedTarget = game.actions.Salvateur?.target;
	const wolfTarget = wolfAction?.target;
	const infectActions = roleActions(game, INFECT_ROLE);
	const infectChosen = (infectActions.length ? infectActions.some(item => item.infect && item.target === wolfTarget) : wolfAction?.infect) || Boolean(stolen(INFECT_ROLE)?.infect && stolen(INFECT_ROLE).target === wolfTarget);
	const bigWolves = roleActions(game, 'Grand méchant loup');
	const extraTargets = bigWolves.length ? bigWolves.map(item => item.target).filter(Boolean) : [wolfAction?.extraTarget].filter(Boolean);
	const infected = Boolean(infectChosen && wolfTarget && !game.infectionUsed && !wolfAction.saved && !protectedTargets.has(wolfTarget));
	const addWolfVictim = target => {
		if (usurperCopy(game, target) === 'Ancien') return;
		if (game.assignments[target] === 'Ancien' && !game.ancientSaved) game.ancientSaved = true;
		else killed.add(target);
	};
	if (wolfTarget && !wolfAction.saved && !protectedTargets.has(wolfTarget) && !infected) {
		addWolfVictim(wolfTarget);
	}
	if (infected) {
		game.assignments[wolfTarget] = 'Loup-garou'; game.infectionUsed = true;
		game.history.unshift('Une victime des loups a été infectée et rejoint la meute.');
	}
	if (game.players.some(name => isAlive(name) && game.assignments[name] === 'Grand méchant loup')) extraTargets.filter(target => target !== wolfTarget).forEach(addWolfVictim);
	const stolenExtra = stolen('Grand méchant loup')?.target;
	if (stolenExtra && stolenExtra !== wolfTarget) addWolfVictim(stolenExtra);
	roleActions(game, 'Loup-garou blanc').forEach(item => { if (item.target) addWolfVictim(item.target); });
	if (stolen('Loup-garou blanc')?.target) addWolfVictim(stolen('Loup-garou blanc').target);
	const witchKill = (witch, target) => { if (target && witchPotions(game, witch).kill) { killed.add(target); takePotion(game, witch, 'kill'); } };
	roleActions(game, 'Sorcière').forEach(item => witchKill(item.player, item.target));
	if (stolen('Sorcière')?.target) witchKill(stolen('Sorcière').witch || usurp?.target, stolen('Sorcière').target);
	for (const pyromancer of [...roleActions(game, 'Pyromane'), stolen('Pyromane')]) if (pyromancer?.ignite) (pyromancer.targets || []).forEach(name => killed.add(name));
	roleActions(game, 'Doduick').forEach(item => { if (typeof item.survives === 'boolean' && !item.survives && item.player) killed.add(item.player); });
	babaActions.forEach(item => { if (item.eat) (item.targets || []).forEach(name => killed.add(name)); });
	protectedTargets.forEach(name => killed.delete(name));
	game.protectedLastRound = protectedTarget || null;
	game.protectedLastBy = Object.fromEntries(salvateurs.filter(item => item.player).map(item => [item.player, item.target || null]));
	if (isObj(game.joker)) game.joker.protectedLast = game.actions[JOKER_CLAN]?.protect || null;
	markAliveBefore(game);
	const deaths = [...killed].filter(name => !game.dead.includes(name));
	game.dead = [...new Set([...game.dead, ...deaths])];
	game.history.unshift(deaths.length ? `À l’aube, ${deaths.join(' et ')} ${deaths.length > 1 ? 'sont retrouvés morts' : 'est retrouvé(e) mort(e)'}.` : 'À l’aube, le village découvre que personne n’est mort cette nuit.');
	if (usurp?.target && USURP_REVEAL_ROLES.includes(usurp.copiedRole)) {
		game.history.unshift(`L’Usurpateur a volé le pouvoir de ${usurp.target} : tout le village apprend que ${usurp.target} est ${usurp.copiedRole}.`);
	}
	const forced = game.actions[JOKER_CLAN]?.reveal;
	if (forced && game.players.includes(forced)) {
		game.history.unshift(`Les Phantom Thieves forcent ${forced} à révéler son rôle : ${forced} est ${game.assignments[forced] || 'sans rôle'}.`);
	}
	babaActions.forEach(babaAction => { if (babaAction.target && isAlive(babaAction.target)) game.history.unshift(`${babaAction.target} a été avalé(e) par la maison de Baba Yaga : ${babaAction.target} ne peut plus ni parler ni voter.`); });
	deaths.forEach(name => applyRoleDeathEffects(game, name));
	game.pendingHunter = deaths.find(name => isHunter(game, name)) || game.pendingHunter || null;
	resumeAfterDeath();
}
const UNCANCELLABLE_KEYS = ['Loups', 'Amoureux', JOKER_CLAN, BABA_YAGA];
function cancelSwallowedPowers(game, babaActions) {
	const caught = new Set(babaActions.flatMap(item => item.eat ? item.targets || [] : item.target ? [item.target] : []));
	if (!caught.size) return;
	const actors = game.nightActors || {};
	const unsilence = target => {
		if (game.silenced === target) game.silenced = null;
		game.silencedExtra = (game.silencedExtra || []).filter(name => name !== target);
	};
	const cancelled = [];
	for (const key of Object.keys(game.actions)) {
		if (UNCANCELLABLE_KEYS.includes(key) || !caught.has(actors[key])) continue;
		const action = game.actions[key] || {};
		const role = key.startsWith(USURP_PREFIX) ? key.slice(USURP_PREFIX.length) : stageFor(key)?.role || key;
		if (role === 'Dormeur' && action.target) unsilence(action.target);
		if (role === 'Voyeur' && action.role) game.voyeurBlocks = (game.voyeurBlocks || []).filter(block => !(block.by === actors[key] && block.round === action.round));
		if (role === 'Pyromane') {
			if (action.ignite) game.doused = [...new Set([...(game.doused || []), ...(action.targets || [])])].filter(name => !(action.fresh && name === action.target));
			else if (action.fresh) game.doused = (game.doused || []).filter(name => name !== action.target);
		}
		if (role === JOKER && action.target && isObj(game.joker)) game.joker.recruits = (game.joker.recruits || []).filter(name => name !== action.target);
		if (role === 'Usurpateur') Object.keys(game.actions).filter(other => other.startsWith(USURP_PREFIX)).forEach(other => {
			if (other.slice(USURP_PREFIX.length) === 'Dormeur' && game.actions[other]?.target) unsilence(game.actions[other].target);
			delete game.actions[other];
		});
		delete game.actions[key];
		cancelled.push(`${actors[key]} (${role})`);
	}
	if (game.actions.Loups?.saved && caught.has(actors['Loups:saved'])) { game.actions.Loups.saved = false; cancelled.push(`${actors['Loups:saved']} (potion de vie)`); }
	if (cancelled.length) recordAudit(`Baba Yaga annule les pouvoirs de cette nuit : ${[...new Set(cancelled)].join(', ')}.`);
}
function applyRoleDeathEffects(game, name) {
	if (game.mayor === name && !game.pendingMayor) game.pendingMayor = name;
	game.swallowed = (game.swallowed || []).filter(player => player !== name);
	if (game.assignments[name] === BABA_YAGA && !game.players.some(player => player !== name && isAlive(player) && game.assignments[player] === BABA_YAGA)) {
		const freed = swallowedList(game);
		game.swallowed = [];
		if (freed.length) game.history.unshift(`La maison de Baba Yaga s’effondre : ${freed.join(' et ')} ${freed.length > 1 ? 'sont libérés' : 'est libéré(e)'}.`);
	}
	for (const [player, role] of Object.entries(game.assignments)) {
		if (role === 'Enfant sauvage' && roleActions(game, 'Enfant sauvage').some(item => item.model === name && (!item.player || item.player === player)) && isAlive(player)) {
			game.assignments[player] = 'Loup-garou';
			game.history.unshift(`${player}, dont le modèle est mort, rejoint la meute.`);
		}
	}
	if ((game.lovers || []).includes(name)) {
		const heartbroken = game.lovers.filter(player => player !== name && game.players.includes(player) && isAlive(player));
		heartbroken.forEach(player => {
			game.dead.push(player);
			game.history.unshift(`${player} est mort(e).`);
			if (isHunter(game, player) && !game.pendingHunter) game.pendingHunter = player;
			applyRoleDeathEffects(game, player);
		});
	}
}
function openVote() {
	if (!canManage() || blockedByPause()) return;
	data.game.phase = 'vote'; data.game.votes = {}; data.game.tieBreak = null; data.game.history.unshift('Le vote du village est ouvert.'); save(); render();
}
function resolveDayVote() {
	if (!canManage() || blockedByPause()) return;
	const game = data.game;
	if (game.tieBreak) return toast('Égalité : le maire doit d’abord départager.');
	const tally = voteTally();
	if (!tally.length) return toast('Aucun vote enregistré.');
	const tied = tally.filter(([, count]) => count === tally[0][1]).map(([name]) => name);
	if (tied.length > 1) {
		if (game.mayor && game.players.includes(game.mayor) && isAlive(game.mayor)) {
			game.tieBreak = tied;
			game.history.unshift(`Égalité entre ${tied.join(', ')}. Le maire ${game.mayor} doit départager.`);
			save(); render(); return;
		}
		game.history.unshift('Le vote est à égalité et le village n’a pas de maire pour départager : personne n’est éliminé.');
		return endDayVote();
	}
	villageEliminates(tally[0][0], `${tally[0][0]} est éliminé(e) par le village. Son rôle était ${game.assignments[tally[0][0]]}.`);
}
// --- Richard : coup d'état (une fois par partie, pendant le vote du village, s'il n'est pas maire) ---
const SOLO_ROLES = ['Loup-garou blanc', 'Ange', 'Pyromane', 'Usurpateur', JOKER, BABA_YAGA];
function killMidPhase(game, victim, message) {
	markAliveBefore(game);
	game.dead.push(victim);
	for (const [voter, chosen] of Object.entries(game.votes || {})) if (voter === victim || chosen === victim) delete game.votes[voter];
	if (Array.isArray(game.tieBreak)) game.tieBreak = game.tieBreak.filter(name => name !== victim);
	game.history.unshift(message);
	applyRoleDeathEffects(game, victim);
	if (isHunter(game, victim) && !game.pendingHunter) game.pendingHunter = victim;
	game.resumePhase = true;
}
function richardCanCoup(game, name) {
	return game?.status === 'playing' && game.phase === 'vote' && !game.tieBreak && game.assignments[name] === 'Richard' && game.players.includes(name) && isAlive(name)
		&& !isSwallowed(game, name) && !isSilenced(game, name) && game.mayor !== name && !game.richardUsed?.[name] && !lostPower(game, 'Richard');
}
function richardCoup(target) {
	if (shouldSendIntent()) return sendIntent('richardCoup', [target]);
	const game = data.game;
	const me = data.currentUser;
	if (blockedByPause() || !richardCanCoup(game, me)) return toast('Tu ne peux pas faire de coup d’état maintenant.');
	if (!target || target === me || !game.players.includes(target) || !isAlive(target)) return toast('Choisis une autre personne en vie.');
	const role = game.assignments[target] || 'sans rôle';
	const success = WOLF_CAMP.includes(role) || SOLO_ROLES.includes(role);
	game.richardUsed = { ...(game.richardUsed || {}), [me]: game.round };
	recordAudit(`Richard fait un coup d’état et exécute ${target} (${role})${success ? ' : il devient maire' : ''}.`);
	killMidPhase(game, target, `Coup d’état ! ${me} prend les armes et exécute ${target}. Son rôle était ${role}.`);
	if (success) {
		if (game.pendingMayor === target) game.pendingMayor = null;
		game.mayor = me;
		game.history.unshift(`${target} était ${WOLF_CAMP.includes(role) ? 'un loup-garou' : 'un solitaire'} : le coup d’état réussit et ${me} devient maire du village.`);
	} else {
		game.history.unshift(`${target} n’était ni loup-garou ni solitaire : ${me} ne devient pas maire. Le vote continue.`);
	}
	resumeAfterDeath();
}
function richardPanel() {
	const game = data.game;
	const me = data.currentUser;
	if (!richardCanCoup(game, me)) return '';
	const options = game.players.filter(name => isAlive(name) && name !== me).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
	return `<div class="divider"></div><h3>Coup d’état</h3><p class="player-meta">Une seule fois dans la partie : tu tues immédiatement la personne choisie. Si c’est un loup-garou ou un solitaire, tu deviens maire.</p><div class="top-actions"><select id="richard-target" aria-label="Personne à exécuter">${options}</select><button class="btn btn-danger btn-small" onclick="const t = document.getElementById('richard-target').value; if (confirm('Faire un coup d’état et exécuter ' + t + ' ? Ce pouvoir ne sert qu’une fois.')) richardCoup(t)">Faire un coup d’état</button></div>`;
}
// --- Juge : chaque jour, prive une personne de vote (élection + vote du village) ---
function judgeCanAct(game, name) {
	return game?.status === 'playing' && ['election', 'day', 'vote'].includes(game.phase) && !game.tieBreak && game.assignments[name] === 'Juge' && game.players.includes(name) && isAlive(name)
		&& !isSwallowed(game, name) && game.judgeUsed?.[name] !== game.round && !lostPower(game, 'Juge');
}
function judgeBlock(target) {
	if (shouldSendIntent()) return sendIntent('judgeBlock', [target]);
	const game = data.game;
	const me = data.currentUser;
	if (blockedByPause() || !judgeCanAct(game, me)) return toast('Tu as déjà rendu ton jugement aujourd’hui.');
	if (!target || target === me || !game.players.includes(target) || !isAlive(target)) return toast('Choisis une autre personne en vie.');
	game.judgeUsed = { ...(game.judgeUsed || {}), [me]: game.round };
	game.judged = { round: game.round, targets: [...new Set([...judgedList(game), target])] };
	delete game.votes[target];
	game.history.unshift(`Le Juge prive ${target} de vote pour aujourd’hui.`);
	recordAudit(`Le Juge prive ${target} de vote (jour ${game.round}).`);
	save(); render();
}
function judgePanel() {
	const game = data.game;
	const me = data.currentUser;
	if (game.assignments[me] !== 'Juge' || !isAlive(me)) return '';
	if (!judgeCanAct(game, me)) return game.judgeUsed?.[me] === game.round ? '<p class="player-meta">Ton jugement du jour est rendu.</p>' : '';
	const options = game.players.filter(name => isAlive(name) && name !== me).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
	return `<div class="divider"></div><h3>Jugement du jour</h3><p class="player-meta">Choisis une personne qui ne pourra pas voter aujourd’hui (élection du maire et vote du village).</p><div class="top-actions"><select id="judge-target" aria-label="Personne privée de vote">${options}</select><button class="btn btn-small" onclick="judgeBlock(document.getElementById('judge-target').value)">Priver de vote</button></div>`;
}
// --- LIL BRO : le MJ le tue s'il dit autre chose que « LIL BRO » ---
function lilBroKill(name) {
	const game = data.game;
	if (!canManage() || blockedByPause() || game?.status !== 'playing') return;
	if (game.assignments[name] !== 'LIL BRO' || !isAlive(name)) return;
	recordAudit(`${name} (LIL BRO) a dit autre chose que « LIL BRO » : le MJ le tue.`);
	killMidPhase(game, name, `${name} a dit autre chose que « LIL BRO » : il meurt. Son rôle était LIL BRO.`);
	resumeAfterDeath();
}
function lilBroPanel() {
	const game = data.game;
	if (!canManage() || game.status !== 'playing' || game.pendingHunter || game.pendingMayor) return '';
	const bros = game.players.filter(name => isAlive(name) && game.assignments[name] === 'LIL BRO');
	if (!bros.length) return '';
	return `<div class="divider"></div><h3>LIL BRO</h3><p class="player-meta">S’il dit autre chose que « LIL BRO » à l’oral, tu peux le tuer.</p><div class="top-actions">${bros.map(name => `<button class="btn btn-danger btn-small" onclick="if (confirm(${jsArg(`${name} a parlé : le tuer ?`)})) lilBroKill(${jsArg(name)})">${esc(name)} a parlé : le tuer</button>`).join('')}</div>`;
}
function babaAccusationOpen(game) {
	return game?.phase === 'vote' && !game.tieBreak && (game.roles?.[BABA_YAGA] || 0) > 0 && game.babaAccused !== game.round;
}
function accuseBabaYaga(target) {
	const game = data.game;
	if (!canManage() || blockedByPause() || !babaAccusationOpen(game)) return;
	if (!target || !game.players.includes(target) || !isAlive(target)) return toast('Choisis une personne en vie.');
	game.babaAccused = game.round;
	recordAudit(`Le village accuse ${target} d’être Baba Yaga.`);
	if (game.assignments[target] !== BABA_YAGA) {
		game.history.unshift(`Le village accuse ${target} d’être Baba Yaga… rien ne se passe. Le vote continue.`);
		save(); render(); return;
	}
	markAliveBefore(game);
	game.dead.push(target);
	for (const [voter, chosen] of Object.entries(game.votes)) if (voter === target || chosen === target) delete game.votes[voter];
	game.history.unshift(`Le village accuse ${target} d’être Baba Yaga : c’était bien elle ! Baba Yaga meurt et le vote reprend.`);
	applyRoleDeathEffects(game, target);
	game.resumeVote = true;
	resumeAfterDeath();
}
function babaAccusationPanel() {
	const game = data.game;
	if (!canManage() || !babaAccusationOpen(game)) return '';
	const options = game.players.filter(isAlive).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
	return `<div class="divider"></div><h3>Accuser Baba Yaga</h3><p class="player-meta">Si le village désigne quelqu’un en disant « Baba Yaga » à voix haute, saisis-le ici. Une seule accusation par vote : si c’est elle, elle meurt et le vote continue ; sinon, rien ne se passe.</p><div class="top-actions"><select id="baba-accused" aria-label="Personne accusée">${options}</select><button class="btn btn-small" onclick="accuseBabaYaga(document.getElementById('baba-accused').value)">Accuser</button></div>`;
}
function mayorBreakTie(target) {
	if (shouldSendIntent()) return sendIntent('mayorBreakTie', [target]);
	const game = data.game;
	if (blockedByPause() || game.phase !== 'vote' || !Array.isArray(game.tieBreak)) return;
	if (data.currentUser !== game.mayor && !canManage()) return toast('Seul le maire peut départager.');
	if (!game.tieBreak.includes(target) || !isAlive(target)) return toast('Choisis l’une des personnes à égalité.');
	const byMayor = data.currentUser === game.mayor;
	recordAudit(`${byMayor ? 'Le maire' : 'Le MJ, pour le maire,'} départage l’égalité : ${target}.`);
	villageEliminates(target, `Le maire ${game.mayor} tranche l’égalité : ${target} est éliminé(e). Son rôle était ${game.assignments[target]}.`);
}
function villageEliminates(victim, message) {
	const game = data.game;
	game.tieBreak = null;
	markAliveBefore(game);
	game.dead.push(victim);
	rivalSteals(game, victim);
	game.history.unshift(message);
	applyRoleDeathEffects(game, victim);
	if (game.assignments[victim] === 'Ancien' && !game.villagePowersLost) {
		game.villagePowersLost = true;
		game.history.unshift('Le village a éliminé l’Ancien : tous les villageois perdent leurs pouvoirs.');
	}
	if (game.assignments[victim] === 'Ange' && game.round === 1 && playerTeam(game, victim) === 'village') {
		game.phase = 'ended'; game.status = 'ended';
		game.history.unshift(`${victim}, l’Ange, remporte la partie après son élimination au premier vote.`);
		save(); render(); return;
	}
	if (isHunter(game, victim)) game.pendingHunter = victim;
	resumeAfterDeath();
}
function endDayVote() {
	const game = data.game;
	game.tieBreak = null;
	if (checkWinner()) return;
	game.phase = 'night'; game.round++; game.stage = 0; game.votes = {}; game.actions = {}; game.nightActors = {}; game.silenced = null; game.silencedExtra = []; game.nightStages = buildNightStages(game); save(); render();
}
function hunterShot(target) {
	if (shouldSendIntent()) return sendIntent('hunterShot', [target]);
	if (!data.game.pendingHunter || (data.currentUser !== data.game.pendingHunter && !canManage()) || blockedByPause()) return;
	data.game.pendingHunter = null;
	if (target && isAlive(target)) {
		markAliveBefore(data.game); data.game.dead.push(target); data.game.history.unshift(`${target} est mort(e).`); applyRoleDeathEffects(data.game, target);
		if (isHunter(data.game, target) && !data.game.pendingHunter) data.game.pendingHunter = target;
	}
	resumeAfterDeath();
}
function resumeAfterDeath() {
	const game = data.game;
	if (game.pendingHunter) { save(); render(); return; }
	if (checkWinner()) { game.pendingMayor = null; save(); render(); return; }
	if (game.pendingMayor) {
		const successors = game.players.filter(name => isAlive(name));
		if (successors.length) { save(); render(); return; }
		game.pendingMayor = null; game.mayor = null;
	}
	if (game.resumePhase) { game.resumePhase = null; save(); render(); return; }
	if (game.phase === 'night') {
		game.phase = game.round === 1 && !game.mayor ? 'election' : 'day'; game.stage = 0; game.votes = {};
		if (game.phase === 'election') resetCandidacy(game);
	} else if (game.phase === 'vote') {
		if (game.resumeVote) game.resumeVote = null;
		else startNextNight(game);
	}
	save(); render();
}
function chooseMayorSuccessor(target) {
	if (shouldSendIntent()) return sendIntent('chooseMayorSuccessor', [target]);
	const game = data.game;
	if (!game?.pendingMayor || blockedByPause()) return;
	if (data.currentUser !== game.pendingMayor && !canManage()) return toast('Seul le maire qui vient de mourir choisit son successeur.');
	if (!game.players.includes(target) || !isAlive(target)) return toast('Choisis un joueur encore en vie.');
	const previous = game.pendingMayor;
	game.mayor = target; game.pendingMayor = null;
	game.history.unshift(`Avant de mourir, ${previous} désigne ${target} comme nouveau maire.`);
	recordAudit(`${data.currentUser === previous ? 'Le maire mort' : 'Le MJ, pour le maire mort,'} désigne ${target} comme successeur.`);
	resumeAfterDeath();
}
function usurperShownRole(game, name) {
	const truth = game.assignments[name] || 'Sans rôle';
	let hash = 2166136261;
	for (const char of `${game.title}|${game.gameMaster}|${game.round}|${name}|${game.players.join(',')}`) { hash ^= char.codePointAt(0); hash = Math.imul(hash, 16777619); }
	hash >>>= 0;
	if (hash % 4 !== 0) return truth;
	const inGame = Object.entries(game.roles || {}).filter(([role, count]) => count > 0 && role !== truth).map(([role]) => role);
	const pool = inGame.length ? inGame : Object.keys(ROLE_INFO).filter(role => role !== truth);
	return pool[(hash >>> 2) % pool.length];
}
function checkWinner() {
	const game = data.game;
	const alive = game.players.filter(isAlive);
	const lovers = game.lovers || [];
	const end = message => { game.phase = 'ended'; game.status = 'ended'; game.history.unshift(message); save(); render(); return true; };
	if (!alive.length) {
		const counts = {};
		(game.aliveBefore || []).forEach(name => { const team = playerTeam(game, name); counts[team] = (counts[team] || 0) + 1; });
		const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
		if (!ranked.length || (ranked[1] && ranked[1][1] === ranked[0][1])) return end('Tout le monde est mort en même temps et aucun camp n’était plus nombreux : personne ne gagne.');
		return end(`Tout le monde est mort en même temps : ${TEAM_WINS[ranked[0][0]] || ranked[0][0]} les plus nombreux juste avant.`);
	}
	if (lovers.length > 1 && alive.every(name => lovers.includes(name))) {
		return end(lovers.length > 2 ? 'Le trouple a gagné : ils sont les derniers survivants !' : 'Les amoureux ont gagné : ils sont les derniers survivants !');
	}
	const teams = alive.map(name => playerTeam(game, name));
	const only = team => teams.every(item => item === team);
	if (only('thieves')) return end(`Les Phantom Thieves (${alive.join(', ')}) ont gagné : ils sont les derniers survivants !`);
	if (only('usurper')) return end(`L’Usurpateur ${alive.join(', ')} a gagné : il est le dernier survivant !`);
	if (only('whitewolf')) return end(`Le Loup-garou blanc ${alive.join(', ')} a gagné : il est le dernier survivant !`);
	if (only('pyromaniac')) return end(`Le Pyromane ${alive.join(', ')} a gagné : il est le dernier survivant !`);
	if (only('babayaga')) return end(`Baba Yaga (${alive.join(', ')}) a gagné : elle est la dernière survivante !`);
	const wolves = teams.filter(team => team === 'wolves').length;
	if (wolves === 0) return only('village') ? end('Les villageois ont gagné !') : false;
	if (wolves >= alive.length - wolves) return end('Les loups-garous ont gagné !');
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
	game.actions = {}; game.nightActors = {}; game.history = ['La partie a été relancée. Configure les rôles pour recommencer.']; game.auditHistory = [];
	game.lovers = []; game.potions = { save: true, kill: true }; game.potionsBy = {}; game.observations = {}; game.stagePlayers = {}; game.protectedLastBy = {}; game.nightStages = [];
	game.pendingHunter = null; game.pendingMayor = null; game.silenced = null; game.silencedExtra = []; game.doused = []; game.swallowed = []; game.voyeurBlocks = []; game.richardUsed = {}; game.judged = null; game.judgeUsed = {}; game.resumePhase = null; game.babaAccused = null; game.resumeVote = null; game.protectedLastRound = null;
	game.ancientSaved = false; game.infectionUsed = false; game.joker = null; game.rivals = null; game.villagePowersLost = false; game.aliveBefore = null;
	save(); render(); toast('La partie est prête à être relancée.');
}
function showGameHistory() {
	if (!canManage() || !data.game) return;
	const dialog = document.createElement('dialog');
	dialog.className = 'player-dialog';
	const history = villageHistory(data.game);
	const events = history.map((entry, index) => `<div class="feed-item"><strong>${history.length - index}.</strong> ${esc(entry)}</div>`).join('') || '<p class="empty">Aucun événement enregistré.</p>';
	const audit = (data.game.auditHistory || []).map(entry => `<div class="feed-item"><strong>${esc(entry.actor || 'Système')}</strong> · ${esc(auditPhaseLabel(entry))}<br>${esc(formatAuditMessage(entry))}</div>`).join('') || '<p class="empty">Aucune action enregistrée.</p>';
	dialog.innerHTML = `<form method="dialog"><button class="btn btn-quiet btn-small dialog-close" aria-label="Fermer">✕</button></form><div class="eyebrow">Journal complet · MJ</div><h2>Historique de la partie</h2><h3>Événements</h3><div class="feed">${events}</div><div class="divider"></div><h3>Actions et votes</h3><div class="feed">${audit}</div>`;
	dialog.addEventListener('close', () => dialog.remove(), { once: true });
	document.body.append(dialog);
	dialog.showModal();
}
function topbar() {
	const area = document.getElementById('top-actions');
	const theme = themeLabel(document.documentElement.dataset.theme);
	area.innerHTML = `<button id="theme-toggle" class="btn btn-quiet btn-small theme-toggle" onclick="toggleTheme()" aria-label="${document.documentElement.dataset.theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}">${theme}</button>${uid && connectionLost && !booting ? '<span class="identity sync-off" title="Nouvelle tentative automatique">Connexion perdue…</span>' : ''}${user() && realAdmin() && !booting ? `<button class="btn btn-small admin-toggle ${adminView ? 'is-on' : ''}" onclick="openAdmin()" aria-haspopup="dialog">Admin</button>` : ''}${user() ? `<span class="identity">${isAdmin() ? 'Administrateur · ' : ''}${esc(data.currentUser)}</span><button class="btn btn-quiet btn-small" onclick="logout()">Déconnexion</button>` : ''}`;
}
function renderBoot() {
	const actions = bootError ? `<div class="top-actions"><button class="btn btn-primary" onclick="location.reload()">Recharger</button>${uid ? '<button class="btn btn-quiet" onclick="fb.signOut(fb.auth)">Revenir à l’écran de connexion</button>' : ''}</div>` : '';
	document.getElementById('app').innerHTML = `<div class="layout layout-single auth-layout"><section class="panel"><div class="eyebrow">Connexion</div><h2>${bootError ? 'Problème de connexion' : 'Retour au village…'}</h2><p class="muted">${bootError ? esc(bootError) : 'Récupération de la partie en cours.'}</p>${actions}</section></div>`;
}
function renderAuth() {
	const tabs = `<div class="auth-tabs"><button class="auth-tab ${authMode === 'login' ? 'active' : ''}" onclick="authMode='login';render()">Connexion</button><button class="auth-tab ${authMode === 'register' ? 'active' : ''}" onclick="authMode='register';render()">Créer un compte</button></div>`;
	const flash = esc(authFlash);
	const form = `${tabs}<form class="form-grid" onsubmit="${authMode === 'login' ? 'login' : 'register'}(event)">
				<div><label for="username">Identifiant</label><input id="username" name="username" autocomplete="username" required minlength="3" maxlength="18"></div>
				<div><label for="password">Mot de passe</label><input id="password" name="password" type="password" autocomplete="${authMode === 'login' ? 'current-password' : 'new-password'}" required minlength="6"></div>
				<p class="error" id="form-error">${flash}</p><button class="btn btn-primary full" type="submit">${authMode === 'login' ? 'Entrer dans le village' : 'Créer mon compte'}</button>
			</form>`;
	document.getElementById('app').innerHTML = `<div class="layout layout-single auth-layout"><section class="panel">${form}</section></div>`;
}
function renderLobby() {
	const game = data.game;
	const connected = onlineUsers();
	const gmOptions = data.users.filter(item => connected.includes(item.username)).map(item => `<option value="${esc(item.username)}" ${game?.gameMaster === item.username ? 'selected' : ''}>${esc(item.username)}</option>`).join('');
	let content = '';
	if (!game) {
		content = isAdmin() ? `<section class="panel"><div class="eyebrow">Administration</div><h2>Ouvrir un salon</h2><p class="muted">Une seule partie peut être active à la fois.</p><form class="form-grid" onsubmit="createGame(event)"><div><label for="game-master">Maître du jeu</label><select id="game-master" name="gameMaster" required><option value="">Choisir un joueur connecté</option>${gmOptions}</select></div><div><label for="title">Nom de la partie</label><input id="title" name="title" placeholder="La partie du village"></div><p class="error" id="form-error"></p><button class="btn btn-primary" type="submit" ${gmOptions ? '' : 'disabled'}>Créer le salon</button></form>${gmOptions ? '' : '<p class="notice">Aucun compte joueur n’est connecté. Demande au maître du jeu de se connecter : la liste se met à jour toute seule.</p>'}</section>` : `<section class="panel"><div class="eyebrow">Le village est calme</div><h2>Aucune partie en cours</h2><p class="muted">Dès que l’administrateur ouvrira un salon, tu pourras le rejoindre ici.</p></section>`;
	} else if (game.status === 'lobby' && !canManage()) {
		const joined = game.players.includes(data.currentUser);
		content = `<section class="panel"><div class="eyebrow">Le village est calme</div><h2>Aucune partie n’est lancée</h2><p class="muted">${joined ? 'Tu as rejoint la préparation. Le maître du jeu lancera la partie dès que tout sera prêt.' : `L’administrateur prépare une partie. ${game.players.length} joueur(s) inscrit(s).`}</p>${joined ? '' : `<button class="btn btn-primary" onclick="joinGame()">Rejoindre la partie</button>`}</section>`;
	} else {
		const masterSelect = isAdmin() && game.status === 'lobby' ? `<div class="divider"></div><label for="change-master">Maître du jeu</label><div class="top-actions"><select id="change-master">${gmOptions}</select><button class="btn btn-small" onclick="setMaster(document.getElementById('change-master').value)">Désigner</button></div>` : '';
		const playerRows = game.players.map(name => {
			const online = connected.includes(name);
			const alive = isAlive(name);
			const playerStatus = game.status === 'lobby' ? 'Joueur en attente' : alive ? 'En vie' : 'Mort';
			const role = isGM() && game.status !== 'lobby' ? ` · ${esc(game.assignments[name] || 'Sans rôle attribué')}` : '';
			const ejectButton = canManage() ? `<button class="btn btn-danger btn-small" aria-label="Éjecter ${esc(name)}" title="Éjecter ${esc(name)}" onclick="ejectPlayer(${jsArg(name)})">Éjecter</button>` : '';
			return `<div class="player-row ${alive ? '' : 'is-dead'}"><div class="player-row-main"><div>${isGM() ? `<button class="player-name-button" onclick="showPlayerInfo(${jsArg(name)})">${esc(name)}</button>` : `<span class="player-name">${esc(name)}</span>`}${name === game.mayor && game.status !== 'lobby' ? ' <span class="badge badge-mayor">Maire</span>' : ''}${game.phase === 'election' && candidateList(game).includes(name) ? ' <span class="badge badge-candidate">Candidat(e)</span>' : ''}</div>${ejectButton}</div><div class="player-meta"><span class="presence-status ${online ? '' : 'offline'}">${online ? 'En ligne' : 'Hors ligne'}</span> · ${playerStatus}${role}</div></div>`;
		}).join('');
		const aliveCount = game.players.filter(isAlive).length;
		const deadCount = game.players.length - aliveCount;
		const lifeStats = game.status === 'lobby' ? '' : `<span class="stat">${aliveCount} en vie</span><span class="stat">${deadCount} morts</span>`;
		content = `<section class="panel"><div class="eyebrow">${game.status === 'lobby' ? 'En attente' : 'Partie en cours'}</div><h2>${esc(game.title)}</h2><p class="muted">${game.status === 'lobby' ? 'Les joueurs peuvent rejoindre la préparation depuis leur compte.' : 'La partie est en cours.'}</p><div class="statline"><span class="stat">${game.players.length} joueur(s)</span><span class="stat">MJ : ${esc(game.gameMaster)}</span>${lifeStats}</div>${masterSelect}<div class="divider"></div><h3>Joueurs présents</h3><div class="player-list">${playerRows || '<p class="empty">En attente de joueurs.</p>'}</div></section>
			<section class="stack ${game.status !== 'lobby' ? 'game-first' : ''}">${game.status === 'lobby' && canManage() && !sandbox ? roleSetup() : ''}${game.status !== 'lobby' ? renderGame() : ''}${isAdmin() ? `<button class="btn btn-danger btn-small" onclick="resetGame()">${sandbox ? 'Quitter le mode test' : 'Fermer la partie'}</button>` : ''}</section>`;
	}
	const gameOnly = Boolean(game && !isAdmin());
	const intro = gameOnly ? '' : `<section class="intro"><div class="eyebrow">${isAdmin() ? 'Table de contrôle' : 'Bienvenue au village'}</div><h1>La partie commence.</h1></section>`;
	const connectedRows = connected.map(name => `<div class="presence-row"><span class="player-name">${esc(name)}</span><span class="presence-status">En ligne</span></div>`).join('') || '<p class="player-meta">Personne n’est connecté pour le moment.</p>';
	const presencePanel = isAdmin() ? `${sandbox ? '' : sandboxEntry()}<div class="eyebrow">Présence en direct</div><h3>Connectés au site</h3><p class="muted">${connected.length} en ligne</p><div class="presence-list">${connectedRows}</div>` : '';
	const helpPanel = `${presencePanel ? '<div class="divider"></div>' : ''}<div class="eyebrow">Rôles</div>${renderRoleCategories(role => `<div class="feed-item"><strong>${esc(role)}</strong><br>${esc(ROLE_INFO[role])}</div>`, 'role-help')}`;
	const rolesAside = `${presencePanel || helpPanel ? `<aside class="panel">${presencePanel}${helpPanel}</aside>` : ''}`;
	document.getElementById('app').innerHTML = `${announcementBanner()}${sandboxPanel()}${intro}<div class="layout ${isAdmin() ? '' : 'layout-single'}">${content}${rolesAside}</div>`;
}
function renderGame() {
	const game = data.game;
	if (game.pendingHunter) {
		const options = game.players.filter(name => isAlive(name) && name !== game.pendingHunter).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		const hunterControls = data.currentUser === game.pendingHunter ? `<select id="hunter-target"><option value="">Ne tirer sur personne</option>${options}</select><button class="btn btn-primary full" style="margin-top:10px" onclick="hunterShot(document.getElementById('hunter-target').value)">Confirmer le tir</button>` : canManage() ? `<p class="notice">En attente du choix de ${esc(game.pendingHunter)}.</p><button class="btn btn-quiet full" onclick="hunterShot('')">Continuer sans tir</button>` : '<p class="notice">Le maître du jeu termine une action. Patiente un instant.</p>';
		if (data.currentUser !== game.pendingHunter && !canManage()) return `<section class="panel"><h3>Un instant…</h3>${hunterControls}</section>`;
		return `<section class="panel"><h3>Dernier tir du chasseur</h3><p class="muted">${esc(game.pendingHunter)} peut entraîner un joueur avec lui.</p>${hunterControls}</section>`;
	}
	if (game.pendingMayor && game.status === 'playing') {
		const options = game.players.filter(isAlive).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
		const choose = `<select id="mayor-successor" aria-label="Nouveau maire">${options}</select><button class="btn btn-primary full" style="margin-top:10px" onclick="chooseMayorSuccessor(document.getElementById('mayor-successor').value)">Désigner le nouveau maire</button>`;
		const controls = data.currentUser === game.pendingMayor ? `<p class="notice">Tu étais le maire : choisis qui te succède.</p>${choose}` : canManage() ? `<p class="notice">En attente du choix de ${esc(game.pendingMayor)}. Tu peux le saisir à sa place :</p>${choose}` : `<p class="notice">${esc(game.pendingMayor)} choisit le nouveau maire.</p>`;
		return `<section class="panel"><h3>Succession du maire</h3><p class="muted">Le maire ${esc(game.pendingMayor)} est mort. Il désigne son successeur parmi les vivants.</p>${controls}</section>`;
	}
	const ownRole = game.assignments[data.currentUser];
	const voyantResult = ownRole === 'Voyante' ? ownAction(game, 'Voyante', data.currentUser) : ownRole === WOLF_SEER && ownAction(game, WOLF_SEER, data.currentUser)?.target ? ownAction(game, WOLF_SEER, data.currentUser) : null;
	const voyeurResult = ownRole === 'Voyeur' ? ownAction(game, 'Voyeur', data.currentUser) : null;
	const observations = (game.observations?.[data.currentUser] || []).filter(item => item && item.target);
	const seerList = observations.length ? observations : voyantResult ? [{ round: game.round, target: voyantResult.target, role: voyantResult.role }] : [];
	const seerPanel = seerList.length && [WOLF_SEER, 'Voyante'].includes(ownRole) || observations.length ? `<div class="seer-results"><div class="eyebrow">Rôles que tu as observés</div>${seerList.map((item, index) => `<div class="seer-result ${index === 0 && item.round === game.round ? 'latest' : ''}"><span>${esc(item.target)}</span><b>${esc(item.role || 'non attribué')}</b><small>Nuit ${esc(item.round)}${game.players.includes(item.target) && !isAlive(item.target) ? ' · mort(e)' : ''}</small></div>`).join('')}</div>` : '';
	const usurpation = ownRole === 'Usurpateur' ? game.actions.Usurpateur : null;
	const clan = jokerClan(game);
	const shielded = jokerShield(game);
	const inClan = clan.includes(data.currentUser);
	const partners = (game.lovers || []).filter(name => name !== data.currentUser && game.players.includes(name));
	const coupleNote = (game.players.includes(data.currentUser) && playerTeam(game, data.currentUser) === 'couple' ? `<p>L’amour passe avant tout : tu quittes ton camp, tu joues pour ton couple et tu gagnes seulement avec lui. Tes amoureux : <strong>${partners.map(esc).join(', ')}</strong>.</p>` : '')
		+ (ownRole === RIVAL ? `<p>${esc(rivalNote(game, data.currentUser))}</p>` : '');
	const jokerNote = coupleNote + (inClan || jokerCopier(game) === data.currentUser ? `<p>${ownRole === JOKER ? 'Tes Phantom Thieves' : inClan ? 'Tu as rejoint le camp du Joker. Les Phantom Thieves' : 'Phantom Thieves découverts grâce au rôle copié'} : <strong>${clan.map(esc).join(', ') || 'personne'}</strong>.${inClan && playerTeam(game, data.currentUser) === 'thieves' ? ' Vous gagnez si vous êtes les derniers survivants.' : ''}${shielded ? ` ${esc(shielded)} est protégé(e) cette nuit.` : ''}</p>` : '');
	const roleCard = ownRole && game.status !== 'lobby' && isAlive(data.currentUser) ? `<div class="role-card"><div class="eyebrow">Ton rôle · garde-le secret</div><strong>${esc(ownRole)}</strong><p>${esc(ROLE_INFO[ownRole])}</p>${seerPanel}${voyeurResult?.role ? `<p>Tu as bloqué ${VOYEUR_GROUPS[voyeurResult.role] ? `<strong>${esc(VOYEUR_GROUPS[voyeurResult.role])}</strong> (au hasard)` : `le pouvoir du rôle <strong>${esc(voyeurResult.role)}</strong>`} pour la nuit ${esc(voyeurResult.round)}.</p>` : ''}${usurpation ? `<p>Rôle copié pour ce tour : <strong>${esc(usurpation.copiedRole || 'Sans rôle')}</strong>. ${esc(usurperCopyNote(usurpation.copiedRole))}</p>` : ''}${jokerNote}</div>` : '';
	const muted = silencedList(game);
	const silenceNote = muted.length && (canManage() || muted.includes(data.currentUser)) ? `<p class="notice">${muted.includes(data.currentUser) ? 'Le Dormeur t’a empêché de parler' : `${muted.map(esc).join(', ')} ${muted.length > 1 ? 'ne peuvent' : 'ne peut'} pas parler`} ni voter pendant ce tour.</p>` : '';
	const swallowedNow = game.status === 'playing' && game.phase !== 'night' ? swallowedList(game) : [];
	const swallowNote = swallowedNow.length ? `<p class="notice">${swallowedNow.includes(data.currentUser) ? 'Tu es avalé(e) par la maison de Baba Yaga : tu ne peux ni parler ni voter, seulement observer.' : `Avalé(e) par la maison de Baba Yaga : <strong>${swallowedNow.map(esc).join(', ')}</strong>. Ne peut ni parler ni voter.`}</p>` : '';
	const phaseLabels = { election: 'Élection du maire', night: `Nuit ${game.round}`, day: 'Le village se réunit', vote: 'Vote du village', ended: 'Fin de partie' };
	let body = '';
	if (game.phase === 'election') {
		body = electionPanel() + judgePanel();
	} else if (game.phase === 'night') {
		body = stagePanel();
	} else if (game.phase === 'day') {
		body = `<p class="muted">${esc(game.history[0] || 'Le village se réveille.')}</p>${canManage() ? '<button class="btn btn-primary full" onclick="openVote()">Ouvrir le vote du village</button>' : '<p class="notice">Discutez ensemble, puis le maître du jeu ouvrira le vote.</p>'}${judgePanel()}`;
	} else if (game.phase === 'vote') {
		body = game.tieBreak ? tieBreakPanel() : `<p class="muted">Choisissez qui le village souhaite éliminer.</p>${game.mayor && isAlive(game.mayor) ? `<p class="mayor-rule">Le maire ${esc(game.mayor)} a 2 voix et départage en cas d’égalité.</p>` : ''}${canVote(game, data.currentUser) ? candidateButtons('day') : `<p class="notice">${isSilenced(game, data.currentUser) ? 'Le Dormeur t’a endormi(e) : tu ne peux pas voter.' : isJudged(game, data.currentUser) ? 'Le Juge t’a privé(e) de vote aujourd’hui.' : 'Tu ne peux pas participer à ce vote.'}</p>`}${voteBoard()}${judgePanel()}${richardPanel()}${babaAccusationPanel()}${canManage() ? `<div class="divider"></div><p class="player-meta">${Object.keys(game.votes).length} vote(s) reçu(s)</p><button class="btn btn-primary full" onclick="resolveDayVote()">Dépouiller les votes</button>` : ''}`;
	} else if (game.phase === 'ended') {
		const lovers = new Set(game.lovers || []);
		const relationshipLabel = game.lovers.length > 2 ? '· en trouple' : '· en couple';
		body = `<p class="muted">${esc(game.history[0])}</p><div class="feed">${game.players.map(name => `<div class="feed-item ${isAlive(name) ? '' : 'dead'}">${esc(name)}${isGM() ? ` · ${esc(game.assignments[name])}` : ''} ${isAlive(name) ? '· vivant(e)' : '· éliminé(e)'}${game.lovers.length > 1 && lovers.has(name) ? ` ${relationshipLabel}` : ''}</div>`).join('')}</div>${canManage() ? '<button class="btn btn-primary full" style="margin-top:14px" onclick="restartGame()">Relancer la partie</button>' : ''}`;
	}
	const living = game.players.filter(isAlive);
	return `<section class="panel"><div class="phase-banner"><div class="eyebrow">${game.phase === 'night' ? `Nuit ${game.round}` : game.round ? `Jour ${game.round}` : 'Début de partie'}</div><h2>${esc(phaseLabels[game.phase] || 'Partie')}</h2><p class="muted">${living.length} en vie · ${game.players.length - living.length} morts</p></div>${game.paused ? '<p class="notice pause-notice">Partie en pause : l’administrateur a suspendu le jeu. Patiente un instant.</p>' : ''}${roleCard}${silenceNote}${swallowNote}${body}${lilBroPanel()}<div class="divider"></div><h3>Journal du village</h3><div class="feed">${villageHistory(game).slice(0, 5).map(line => `<div class="feed-item">${esc(line)}</div>`).join('')}</div>${canManage() ? '<button class="btn btn-small" style="margin-top:12px" onclick="showGameHistory()">Historique complet</button>' : ''}</section>`;
}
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
	const players = adminPlays ? [admin, ...fakes.slice(0, count - 1)] : fakes.slice(0, count);
	const gm = adminPlays ? fakes[count - 1] : admin;
	const newcomers = adminPlays ? [...players.slice(1), gm] : players;
	adminUndo = [];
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
	sandboxClassicRoles();
	sandbox.undo = []; sandbox.last = clone(data.game);
	render(); window.scrollTo(0, 0); toast(adminPlays ? `Mode test lancé : ${gm} est le MJ, tu es joueur.` : 'Mode test lancé.');
}
function exitSandbox() {
	if (!sandbox) return;
	const previous = sandbox;
	sandbox = null;
	adminUndo = [];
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
	if (game.pendingMayor) return { name: game.pendingMayor, label: `${game.pendingMayor} désigne le nouveau maire` };
	if (game.phase === 'vote' && game.tieBreak && game.mayor) return { name: game.mayor, label: `Le maire ${game.mayor} départage l’égalité` };
	if (game.phase !== 'night') return { name: sandbox.gm, label: 'Le MJ fait avancer la partie' };
	const stage = currentStages()[game.stage];
	if (!stage) return { name: sandbox.gm, label: 'Le MJ annonce le matin' };
	if (stage.gmOnly) return { name: sandbox.gm, label: `${stageName(game, stage)} (géré par le MJ)` };
	if (stageBlocked(game, stage)) return { name: sandbox.gm, label: `${stageName(game, stage)} : ${voyeurBlocked(game, stage) ? 'bloqué par le Voyeur' : 'avalé(e) par Baba Yaga'}, le MJ peut passer` };
	if (stage.slot) { const holder = stagePlayer(game, stage); return { name: holder && isAlive(holder) ? holder : sandbox.gm, label: `${stage.role} ${stage.slot} : ${holder || 'absent'}` }; }
	if (stage.echo) { const thief = game.actions.Usurpateur?.player; return { name: thief && isAlive(thief) ? thief : sandbox.gm, label: `${stage.label} : ${thief || 'absent'}` }; }
	const roles = stage.roles || [stage.role];
	const name = stage.role === JOKER_CLAN ? (clanVoters(game).find(player => !game.joker?.revealUsed && !Object.hasOwn(clanVotes(game), player)) || clanVoters(game)[0]) : game.players.find(player => isAlive(player) && roles.includes(game.assignments[player]));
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
const SANDBOX_MIN_PLAYERS = 3;
const MIN_PLAYERS = 4;
const SANDBOX_MAX_PLAYERS = 22;
function roleTotal(game) { return Object.values(game.roles).reduce((sum, count) => sum + (count || 0), 0); }
function sandboxNewFakes(count) {
	const taken = new Set(data.users.map(item => item.username.toLowerCase()));
	const names = SANDBOX_NAMES.filter(name => !taken.has(name.toLowerCase())).slice(0, count);
	for (let index = 1; names.length < count; index++) if (!taken.has(`test${index}`) && !names.includes(`Test${index}`)) names.push(`Test${index}`);
	return names;
}
function sandboxResize(game, wanted) {
	const count = Math.max(SANDBOX_MIN_PLAYERS, Math.min(SANDBOX_MAX_PLAYERS, wanted));
	while (game.players.length > count) {
		const removed = [...game.players].reverse().find(name => name !== sandbox.admin);
		game.players = game.players.filter(name => name !== removed);
		delete game.assignments[removed];
		data.users = data.users.filter(item => item.username !== removed);
		data.online = data.online.filter(name => name !== removed);
	}
	if (game.players.length < count) {
		const fresh = sandboxNewFakes(count - game.players.length);
		game.players.push(...fresh);
		data.users.push(...fresh.map(username => ({ username, admin: false })));
		data.online.push(...fresh);
	}
	game.playerLimit = count;
}
function sandboxApplyRoles(roles) {
	sandboxEdit(game => {
		if (game.status !== 'lobby') return;
		game.roles = { ...DEFAULT_ROLES, ...roles };
		for (const role of Object.keys(game.roles)) game.roles[role] = Math.min(roleLimit(role), game.roles[role]);
		for (const role of Object.keys(game.roles)) {
			game.players.filter(name => game.assignments[name] === role).slice(game.roles[role]).forEach(name => delete game.assignments[name]);
		}
		for (const name of Object.keys(game.assignments)) if (!game.roles[game.assignments[name]]) delete game.assignments[name];
		sandboxResize(game, roleTotal(game));
	});
}
function sandboxSetCount(role, value) {
	const game = data.game;
	if (!sandbox || game?.status !== 'lobby' || !ROLE_INFO[role]) return;
	const count = Math.min(roleLimit(role), Math.max(0, Number(value) || 0));
	if (Number(value) > roleLimit(role)) return toast(`${role} : ${roleLimit(role)} exemplaire maximum.`);
	if (['Cupidon', 'Tripidon'].includes(role) && count > 0 && game.roles[role === 'Cupidon' ? 'Tripidon' : 'Cupidon'] > 0) return toast('Cupidon et Tripidon ne peuvent pas être dans la même partie.');
	if (roleTotal(game) - (game.roles[role] || 0) + count > SANDBOX_MAX_PLAYERS) return toast(`${SANDBOX_MAX_PLAYERS} joueurs au maximum.`);
	sandboxApplyRoles({ ...game.roles, [role]: count });
}
function sandboxClassicRoles() {
	const count = Math.max(6, data.game?.players.length || 6);
	const roles = { 'Loup-garou': Math.max(1, Math.floor(count / 4)), Voyante: 1, Sorcière: 1, Chasseur: 1 };
	if (count >= 8) roles.Cupidon = 1;
	roles.Villageois = count - Object.values(roles).reduce((sum, value) => sum + value, 0);
	sandboxApplyRoles(roles);
	sandboxDealRoles();
}
function randomComposition(count) {
	const roles = {};
	const wolves = Math.max(1, Math.round(count / 4));
	const specialWolves = shuffled(WOLF_CAMP.filter(role => role !== 'Loup-garou'));
	for (let index = 0; index < wolves; index++) {
		const role = index > 0 && specialWolves.length && Math.random() < .5 ? specialWolves.pop() : 'Loup-garou';
		roles[role] = (roles[role] || 0) + 1;
	}
	const others = shuffled(Object.keys(ROLE_INFO).filter(role => !WOLF_CAMP.includes(role) && role !== 'Villageois'));
	if (Math.random() < .5) others.splice(others.indexOf('Cupidon'), 1); else others.splice(others.indexOf('Tripidon'), 1);
	const specials = Math.min(others.length, Math.ceil((count - wolves) * .7));
	others.slice(0, specials).forEach(role => { roles[role] = 1; });
	roles.Villageois = count - Object.values(roles).reduce((sum, value) => sum + value, 0);
	return roles;
}
function sandboxRandomRoles() {
	sandboxApplyRoles(randomComposition(Math.max(SANDBOX_MIN_PLAYERS, data.game?.players.length || 8)));
	sandboxDealRoles();
}
function sandboxClearRoles() { sandboxApplyRoles({}); }
function sandboxAssign(name, role) {
	sandboxEdit(game => {
		if (game.status !== 'lobby' || !game.players.includes(name)) return;
		const previous = game.assignments[name];
		if (!role) { delete game.assignments[name]; return; }
		const holders = game.players.filter(player => player !== name && game.assignments[player] === role);
		if (holders.length >= (game.roles[role] || 0) && holders.length) {
			if (previous) game.assignments[holders[0]] = previous; else delete game.assignments[holders[0]];
		}
		game.assignments[name] = role;
	});
}
function sandboxCompositionTools(game) {
	const total = roleTotal(game);
	const steppers = renderRoleCategories(role => {
		const count = game.roles[role] || 0;
		return `<div class="role-count ${count ? 'has-count' : ''}"><label>${esc(role)}<small>${esc(ROLE_INFO[role])}</small></label>
			<div class="stepper"><button type="button" class="btn" aria-label="Retirer un ${esc(role)}" onclick="sandboxSetCount(${jsArg(role)}, ${count - 1})" ${count <= 0 ? 'disabled' : ''}>−</button><span class="stepper-value" aria-label="Nombre de ${esc(role)}">${count}</span><button type="button" class="btn" aria-label="Ajouter un ${esc(role)}" onclick="sandboxSetCount(${jsArg(role)}, ${count + 1})" ${total >= SANDBOX_MAX_PLAYERS || count >= roleLimit(role) ? 'disabled' : ''}>+</button></div></div>`;
	}, 'sandbox-roles');
	const chosen = Object.entries(game.roles).filter(([, count]) => count > 0).map(([role, count]) => `${esc(role)}${count > 1 ? ` ×${count}` : ''}`).join(', ');
	const roleChoices = current => `<option value="">Sans rôle</option>${Object.entries(game.roles).filter(([, count]) => count > 0).map(([role]) => `<option value="${esc(role)}" ${role === current ? 'selected' : ''}>${esc(role)}</option>`).join('')}`;
	const who = name => `${esc(name)}${name === sandbox.admin ? ' (toi)' : ''}`;
	const seats = game.players.map(name => `<div class="debug-player"><span class="player-name">${who(name)}</span><select aria-label="Rôle de ${esc(name)}" onchange="sandboxAssign(${jsArg(name)}, this.value)">${roleChoices(game.assignments[name])}</select></div>`).join('');
	return `<h3>Composition</h3>
		<div class="top-actions debug-row"><button class="btn btn-small" onclick="sandboxClassicRoles()">Classique</button><button class="btn btn-small" onclick="sandboxRandomRoles()">Au hasard</button><button class="btn btn-small btn-quiet" onclick="sandboxClearRoles()">Tout vider</button></div>
		<p class="player-meta">${total} rôle(s) · ${game.players.length} joueur(s)${chosen ? ` : ${chosen}` : ''}. Ajoute ou retire n’importe quel rôle : le nombre de faux joueurs suit tout seul (${SANDBOX_MIN_PLAYERS} à ${SANDBOX_MAX_PLAYERS}). Les rôles à pouvoir sont limités à 1, et Cupidon ne va pas avec Tripidon.</p>
		<details class="accordion sandbox-roles" ${sandbox.rolesOpen !== false ? 'open' : ''} ontoggle="sandbox.rolesOpen = this.open"><summary>Choisir les rôles</summary><div class="accordion-body">${steppers}</div></details>
		<h3>Attribution</h3>
		<div class="top-actions debug-row"><button class="btn btn-small" onclick="sandboxDealRoles()">Distribuer les rôles restants au hasard</button></div>
		<div class="debug-players sandbox-seats">${seats}</div>`;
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
		alive.filter(voter => canVote(game, voter)).forEach(voter => {
			const choices = game.phase === 'election' ? (candidateList(game).length ? candidateList(game) : alive) : alive.filter(name => name !== voter);
			game.votes[voter] = choices[Math.floor(Math.random() * choices.length)];
		});
	});
}
function sandboxAllVote(target) {
	if (!target) return;
	sandboxEdit(game => game.players.filter(voter => canVote(game, voter)).forEach(voter => { game.votes[voter] = target; }));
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
		game.status = 'playing'; game.pendingHunter = null; game.pendingMayor = null; game.stage = 0; game.votes = {}; game.tieBreak = null;
		if (phase === 'night') {
			game.round = (game.round || 0) + 1; game.actions = {}; game.nightActors = {}; game.silenced = null; game.silencedExtra = [];
			game.nightStages = buildNightStages(game);
			game.history.unshift(`[Test] Saut à la nuit ${game.round}.`);
		} else {
			game.history.unshift(`[Test] Saut à : ${{ election: 'élection du maire', day: 'jour', vote: 'vote du village' }[phase]}.`);
		}
		game.phase = phase;
		resetCandidacy(game);
	});
}
function sandboxSet(key, value) {
	sandboxEdit(game => {
		if (key === 'potion-save') { game.potions.save = value; Object.values(game.potionsBy || {}).forEach(item => { item.save = value; }); }
		if (key === 'potion-kill') { game.potions.kill = value; Object.values(game.potionsBy || {}).forEach(item => { item.kill = value; }); }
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
		tools = `${sandboxCompositionTools(game)}${sandboxLaunchProblem(game) ? `<p class="notice">${esc(sandboxLaunchProblem(game))}</p>` : ''}<button class="btn btn-primary full" onclick="sandboxLaunch()" ${sandboxLaunchProblem(game) ? 'disabled' : ''}>Lancer la partie</button>`;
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
function adminCheck() {
	if (realAdmin() && fb) return true;
	toast('Réservé à l’administrateur.');
	return false;
}
async function adminWrite(updates, success) {
	try {
		await fb.update(fb.ref(fb.db), updates);
		if (success) toast(success);
		return true;
	} catch (error) {
		toast(/permission/i.test(String(error?.message || error?.code)) ? 'Refusé par Firebase : publie les nouvelles règles (database.rules.json).' : `Échec : ${authMessage(error)}`);
		return false;
	}
}
function liveGame() {
	if (!sandbox) return data.game;
	return sandbox.latestRaw !== undefined ? parseGame(sandbox.latestRaw) : sandbox.realGame;
}
function accountInGame(name) {
	const game = liveGame();
	return Boolean(game && (game.players?.includes(name) || game.gameMaster === name));
}
function adminAccounts() {
	return Object.entries(usersByUid).filter(([, item]) => typeof item?.name === 'string')
		.map(([id, item]) => ({ id, name: item.name, online: presenceUids.includes(id), banned: Boolean(bannedUids[id]), admin: isAdminUid(id), inGame: accountInGame(item.name) }))
		.sort((left, right) => left.name.localeCompare(right.name, 'fr'));
}
async function adminRename(id) {
	const account = usersByUid[id];
	if (!adminCheck() || !account) return;
	const oldName = account.name;
	if (isAdminUid(id)) return toast('Le compte administrateur ne peut pas être renommé depuis le site.');
	if (accountInGame(oldName)) return toast(`${oldName} est dans la partie en cours : retire-le de la partie ou attends qu’elle soit fermée.`);
	const next = (prompt(`Nouvel identifiant pour ${oldName} :`, oldName) || '').trim();
	if (!next || next === oldName) return;
	if (!USERNAME_PATTERN.test(next)) return toast('Identifiant invalide : 3 à 18 caractères (lettres, chiffres, _ ou -).');
	const oldLower = oldName.toLowerCase();
	const newLower = next.toLowerCase();
	if (newLower !== oldLower && await readSoft(`usernames/${newLower}`)) return toast('Cet identifiant est déjà pris.');
	const email = await loginEmail(oldName);
	const updates = {};
	if (newLower !== oldLower) { updates[`usernames/${oldLower}`] = null; updates[`aliases/${oldLower}`] = null; updates[`resets/${oldLower}`] = null; }
	updates[`users/${id}/name`] = next;
	updates[`usernames/${newLower}`] = id;
	updates[`aliases/${newLower}`] = email === usernameEmail(next) ? null : email;
	await adminWrite(updates, `${oldName} s’appelle maintenant ${next}. Même mot de passe, nouvel identifiant.`);
}
async function adminReset(id) {
	const account = usersByUid[id];
	if (!adminCheck() || !account) return;
	if (id === uid) return toast('Impossible sur ton propre compte.');
	if (!confirm(`Créer un mot de passe temporaire pour ${account.name} ?\n\n${account.name} se connectera avec, puis devra choisir un nouveau mot de passe. L’ancien cessera de fonctionner.`)) return;
	const code = [...crypto.getRandomValues(new Uint8Array(8))].map(byte => RESET_CODE_CHARS[byte % RESET_CODE_CHARS.length]).join('');
	const lower = account.name.toLowerCase();
	if (await adminWrite({ [`resets/${lower}`]: { code, name: account.name, expires: Date.now() + RESET_DURATION } })) {
		adminState.lastCode = { name: account.name, code };
		adminState.tab = 'accounts';
		renderAdminDialog();
	}
}
function adminCancelReset(lower) {
	if (!adminCheck()) return;
	if (adminState.lastCode?.name.toLowerCase() === lower) adminState.lastCode = null;
	adminWrite({ [`resets/${lower}`]: null }, 'Mot de passe temporaire annulé.');
}
function adminCopyCode() {
	const code = adminState.lastCode?.code;
	if (!code) return;
	navigator.clipboard?.writeText(code).then(() => toast('Mot de passe copié.'), () => toast(`Mot de passe temporaire : ${code}`));
}
async function adminToggleBan(id) {
	const account = usersByUid[id];
	if (!adminCheck() || !account) return;
	if (isAdminUid(id)) return toast('Impossible de bannir l’administrateur.');
	const banning = !bannedUids[id];
	if (banning && !confirm(`Bannir ${account.name} ?\n\nIl ne pourra plus jouer ni modifier la partie, et sera retiré de la partie en cours.`)) return;
	if (!await adminWrite({ [`banned/${id}`]: banning ? true : null }, banning ? `${account.name} est banni(e).` : `${account.name} peut de nouveau jouer.`)) return;
	if (banning && !sandbox && data.game?.players.includes(account.name)) adminEdit(`Retire ${account.name} (banni) de la partie.`, () => { leaveActiveGame(account.name); });
}
async function adminDelete(id) {
	const account = usersByUid[id];
	if (!adminCheck() || !account) return;
	if (isAdminUid(id) || id === uid) return toast('Impossible de supprimer le compte administrateur.');
	if (sandbox) return toast('Quitte le mode test avant de supprimer un compte.');
	if (!confirm(`Supprimer le compte ${account.name} ?\n\nSon profil est effacé et son identifiant redevient libre : il pourra recréer un compte avec le même nom. Cette action est définitive.`)) return;
	const lower = account.name.toLowerCase();
	const done = await adminWrite({ [`users/${id}`]: null, [`usernames/${lower}`]: null, [`aliases/${lower}`]: null, [`resets/${lower}`]: null, [`banned/${id}`]: null, [`presence/${id}`]: null }, `Compte ${account.name} supprimé.`);
	if (done && data.game?.players.includes(account.name)) adminEdit(`Retire ${account.name} (compte supprimé) de la partie.`, () => { leaveActiveGame(account.name); });
}
async function adminSendAnnouncement() {
	if (!adminCheck()) return;
	const field = document.getElementById('admin-announce');
	const text = cleanText(String(field?.value || '').trim()).slice(0, 300);
	if (!text) return toast('Écris un message.');
	if (await adminWrite({ announcement: { text, at: Date.now() } }, 'Annonce envoyée à tout le monde.')) {
		if (field) field.value = '';
		renderAdminDialog();
	}
}
function adminClearAnnouncement() {
	if (adminCheck()) adminWrite({ announcement: null }, 'Annonce retirée.');
}
const ANNOUNCE_KEY = 'la-veillee-annonce-lue';
function dismissAnnouncement() {
	if (announcement) localStorage.setItem(ANNOUNCE_KEY, String(announcement.at));
	render();
}
function announcementBanner() {
	if (!announcement || localStorage.getItem(ANNOUNCE_KEY) === String(announcement.at)) return '';
	return `<div class="announce-banner" role="status"><div><div class="eyebrow">Annonce de l’administrateur</div><p>${esc(announcement.text)}</p></div><button class="btn btn-quiet btn-small" onclick="dismissAnnouncement()" aria-label="Masquer l’annonce">✕</button></div>`;
}
function asManager(action) {
	if (!sandbox) return asAdmin(action);
	const viewer = data.currentUser;
	data.currentUser = sandbox.gm;
	try { return action(); } finally { data.currentUser = viewer; }
}
function adminEdit(label, change) {
	if (!realAdmin() || !data.game) return;
	const before = clone(data.game);
	if (asAdmin(() => change(data.game)) === false) return;
	if (!sandbox) { adminUndo.push(before); if (adminUndo.length > ADMIN_UNDO_LIMIT) adminUndo.shift(); }
	if (label && data.game) recordAudit(`[Admin] ${label}`);
	save(); render();
}
function adminUndoLast() {
	if (!realAdmin()) return;
	if (sandbox) return sandboxUndo();
	const previous = adminUndo.pop();
	if (!previous) return toast('Rien à annuler.');
	data.game = previous; save(); render(); toast('Dernière action admin annulée.');
}
function startNextNight(game) {
	game.phase = 'night'; game.status = 'playing'; game.round = (game.round || 0) + 1; game.stage = 0; game.votes = {};
	game.actions = {}; game.nightActors = {}; game.silenced = null; game.silencedExtra = []; game.pendingHunter = null; game.pendingMayor = null; game.tieBreak = null;
	game.nightStages = buildNightStages(game);
}
function adminCurrentTurn(game) {
	if (game.status === 'ended') return { label: 'Partie terminée' };
	if (game.pendingHunter) return { label: `Dernier tir du chasseur (${game.pendingHunter})`, skip: 'Annuler le tir du chasseur' };
	if (game.pendingMayor) return { label: `Succession du maire (${game.pendingMayor})`, skip: 'Passer (pas de nouveau maire)' };
	if (game.phase === 'night') {
		const stage = currentStages()[game.stage];
		return stage ? { label: `Nuit ${game.round} · tour : ${stageName(game, stage)}`, skip: `Passer le tour : ${stageName(game, stage)}` } : { label: `Nuit ${game.round} · tous les rôles ont agi`, skip: 'Annoncer le matin (résoudre la nuit)' };
	}
	if (game.phase === 'election') return { label: 'Élection du maire', skip: 'Passer l’élection (pas de maire)' };
	if (game.phase === 'day') return { label: `Jour ${game.round} · discussion`, skip: 'Ouvrir le vote du village' };
	if (game.phase === 'vote' && game.tieBreak) return { label: `Égalité : le maire ${game.mayor} départage (${game.tieBreak.join(', ')})`, skip: 'Passer le vote (personne n’est éliminé)' };
	if (game.phase === 'vote') return { label: `Jour ${game.round} · vote du village`, skip: 'Passer le vote (personne n’est éliminé)' };
	return { label: game.phase };
}
function adminSkip() {
	const game = data.game;
	if (!game || game.status !== 'playing') return;
	if (game.pendingHunter) return adminEdit(`Annule le tir de ${game.pendingHunter}.`, () => { asManager(() => hunterShot('')); });
	if (game.pendingMayor) return adminEdit('Passe la succession du maire.', current => { current.history.unshift(`${current.pendingMayor} ne désigne pas de successeur : le village n’a plus de maire.`); current.pendingMayor = null; current.mayor = null; resumeAfterDeath(); });
	if (game.phase === 'night') {
		const stage = currentStages()[game.stage];
		if (stage) return adminEdit(`Passe le tour de ${stageName(game, stage)}.`, current => { current.stage++; });
		return adminEdit('Annonce le matin.', () => { finishNight(); });
	}
	if (game.phase === 'election') return adminEdit('Passe l’élection du maire.', current => { resetCandidacy(current); current.phase = 'day'; current.stage = 0; current.votes = {}; current.history.unshift('L’élection est annulée : le village n’a pas de maire pour le moment.'); });
	if (game.phase === 'day') return adminEdit('Ouvre le vote.', current => { current.phase = 'vote'; current.votes = {}; current.history.unshift('Le vote du village est ouvert.'); });
	if (game.phase === 'vote') return adminEdit('Passe le vote du village.', current => { current.history.unshift('Le vote est annulé : personne n’est éliminé.'); startNextNight(current); });
}
function adminGoStage(index) {
	const game = data.game;
	if (game?.phase !== 'night' || !currentStages()[index]) return;
	adminEdit(`Va au tour de ${stageName(game, currentStages()[index])}.`, current => { current.stage = index; current.pendingHunter = null; });
}
function adminPhase(phase) {
	const labels = { night: 'nuit suivante', 'night-restart': 'recommencer cette nuit', election: 'élection du maire', day: 'jour (discussion)', vote: 'vote du village' };
	if (!labels[phase] || !data.game || data.game.status === 'lobby') return;
	adminEdit(`Saut à : ${labels[phase]}.`, game => {
		game.status = 'playing'; game.pendingHunter = null; game.pendingMayor = null; game.stage = 0; game.votes = {}; game.tieBreak = null;
		if (phase === 'night') { startNextNight(game); game.history.unshift(`La nuit ${game.round} tombe sur le village.`); return; }
		if (phase === 'night-restart') {
			game.round = Math.max(1, game.round || 0);
			game.phase = 'night'; game.actions = {}; game.nightActors = {};
			game.nightStages = buildNightStages(game);
			game.history.unshift(`La nuit ${game.round} recommence.`);
			return;
		}
		game.phase = phase;
		resetCandidacy(game);
		if (!game.round) game.round = 1;
		if (phase === 'vote') game.history.unshift('Le vote du village est ouvert.');
	});
}
function adminTriggerStage() {
	const role = document.getElementById('admin-stage-role')?.value;
	const game = data.game;
	if (!role || !game || game.status === 'lobby') return toast('Choisis un rôle.');
	adminEdit(`Réveille : ${role}.`, current => {
		current.status = 'playing'; current.pendingHunter = null;
		if (current.phase !== 'night') {
			current.phase = 'night'; current.round = Math.max(1, current.round || 0); current.actions = {}; current.nightActors = {}; current.votes = {};
			current.nightStages = [role]; current.stage = 0;
			current.history.unshift(`Événement spécial : ${role} se réveille.`);
			return;
		}
		if (!Array.isArray(current.nightStages)) current.nightStages = currentStages().map(stage => stage.id);
		const existing = current.nightStages.indexOf(role);
		if (existing >= 0) {
			current.stage = existing;
			delete current.actions[nightActionKey(role)];
		} else {
			current.stage = Math.min(current.stage, current.nightStages.length);
			current.nightStages.splice(current.stage, 0, role);
		}
	});
}
const ADMIN_PLAYER_EVENTS = {
	kill: 'Tuer (avec effets : amoureux, Enfant sauvage, Chasseur)',
	'kill-quiet': 'Tuer sans aucun effet',
	revive: 'Ranimer',
	hunter: 'Déclencher le tir du Chasseur pour ce joueur',
	mayor: 'Nommer maire',
	lover: 'Ajouter / retirer des amoureux',
	silence: 'Rendre muet / lui rendre la parole',
	douse: 'Marquer / démarquer d’essence',
	infect: 'Infecter (devient Loup-garou)',
	reveal: 'Révéler son rôle au village',
	eject: 'Expulser de la partie'
};
function adminPlayerEvent(name = document.getElementById('admin-event-player')?.value, kind = document.getElementById('admin-event-kind')?.value) {
	const game = data.game;
	if (!name || !ADMIN_PLAYER_EVENTS[kind] || !game?.players.includes(name)) return toast('Choisis un joueur et un événement.');
	if (kind === 'eject' && !confirm(`Expulser ${name} de la partie ?`)) return;
	const events = {
		kill: current => {
			if (!isAlive(name)) return false;
			current.dead.push(name);
			current.history.unshift(`${name} est éliminé(e). Son rôle était ${current.assignments[name] || 'inconnu'}.`);
			applyRoleDeathEffects(current, name);
			if (isHunter(current, name) && !current.pendingHunter) current.pendingHunter = name;
		},
		'kill-quiet': current => {
			if (!isAlive(name)) return false;
			current.dead.push(name);
			current.history.unshift(`${name} est éliminé(e).`);
		},
		revive: current => {
			if (isAlive(name)) return false;
			current.dead = current.dead.filter(player => player !== name);
			current.history.unshift(`${name} revient à la vie !`);
		},
		hunter: current => { current.pendingHunter = name; },
		mayor: current => { current.mayor = name; current.history.unshift(`${name} devient maire du village.`); },
		lover: current => {
			const lovers = current.lovers || [];
			current.lovers = lovers.includes(name) ? lovers.filter(player => player !== name) : [...lovers, name];
		},
		silence: current => { if (silencedList(current).includes(name)) { if (current.silenced === name) current.silenced = null; current.silencedExtra = (current.silencedExtra || []).filter(player => player !== name); } else if (!current.silenced) current.silenced = name; else current.silencedExtra = [...(current.silencedExtra || []), name]; },
		douse: current => {
			const doused = current.doused || [];
			current.doused = doused.includes(name) ? doused.filter(player => player !== name) : [...doused, name];
		},
		infect: current => {
			current.assignments[name] = 'Loup-garou';
			current.history.unshift('Une victime a été infectée et rejoint la meute.');
		},
		reveal: current => { current.history.unshift(`Le rôle de ${name} est révélé : ${current.assignments[name] || 'aucun rôle'}.`); },
		eject: () => { leaveActiveGame(name); }
	};
	adminEdit(`${ADMIN_PLAYER_EVENTS[kind]} : ${name}.`, events[kind]);
}
function adminVillageEvent(kind = document.getElementById('admin-village-event')?.value) {
	if (!data.game) return;
	if (kind === 'journal') {
		const text = cleanText((prompt('Message à ajouter au journal du village :', '') || '').trim()).slice(0, 200);
		if (!text) return;
		return adminEdit(`Ajoute au journal : ${text}`, current => { current.history.unshift(text); });
	}
	const events = {
		bear: ['L’ours gronde', current => { current.history.unshift('L’ours gronde cette nuit.'); }],
		'no-mayor': ['Retire le maire', current => { if (!current.mayor) return false; current.history.unshift(`${current.mayor} n’est plus maire.`); current.mayor = null; }],
		'clear-votes': ['Efface les votes', current => { current.votes = {}; }],
		'revive-all': ['Ranime tout le monde', current => { current.dead = []; current.pendingHunter = null; current.pendingMayor = null; current.history.unshift('Miracle : tous les villageois reviennent à la vie !'); }],
		'refresh-stages': ['Recalcule l’ordre de la nuit', current => {
			if (current.phase !== 'night') return false;
			const role = currentStages()[current.stage]?.id;
			current.nightStages = buildNightStages(current);
			current.stage = Math.max(0, role ? current.nightStages.indexOf(role) : 0);
		}],
		winner: ['Vérifie les conditions de victoire', () => { if (!asManager(() => checkWinner())) { toast('Personne n’a encore gagné.'); return false; } }]
	};
	if (!events[kind]) return toast('Choisis un événement.');
	adminEdit(`${events[kind][0]}.`, events[kind][1]);
}
function adminSetRole(name, role) {
	if (!ROLE_INFO[role] || !data.game?.players.includes(name)) return;
	adminEdit(`Change le rôle de ${name} : ${role}.`, game => { game.assignments[name] = role; });
}
function adminSetPower(key, value) {
	const labels = { 'potion-save': 'potion de vie', 'potion-kill': 'potion de mort', infection: 'infection', ancient: 'vie en plus de l’Ancien', salvateur: 'Salvateur libre' };
	adminEdit(`${labels[key] || key} : ${value ? 'disponible' : 'utilisé'}.`, game => {
		game.potions = game.potions || { save: true, kill: true };
		if (key === 'potion-save') { game.potions.save = value; Object.values(game.potionsBy || {}).forEach(item => { item.save = value; }); }
		if (key === 'potion-kill') { game.potions.kill = value; Object.values(game.potionsBy || {}).forEach(item => { item.kill = value; }); }
		if (key === 'infection') game.infectionUsed = !value;
		if (key === 'ancient') game.ancientSaved = !value;
		if (key === 'salvateur' && value) { game.protectedLastRound = null; game.protectedLastBy = {}; }
	});
}
function adminTogglePause() {
	adminEdit(data.game?.paused ? 'Reprend la partie.' : 'Met la partie en pause.', game => {
		game.paused = !game.paused;
		if (game.paused && game.electionEndsAt) game.electionLeft = Math.max(0, game.electionEndsAt - Date.now());
		if (!game.paused && game.electionEndsAt && typeof game.electionLeft === 'number') { game.electionEndsAt = Date.now() + game.electionLeft; game.electionLeft = null; }
	});
}
function adminVictory(kind) {
	const messages = { village: 'Les villageois ont gagné !', wolves: 'Les loups-garous ont gagné !', lovers: 'Les amoureux ont gagné !', solo: 'Un joueur solitaire a gagné !' };
	let text = messages[kind];
	if (kind === 'custom') text = cleanText((prompt('Message de fin de partie :', '') || '').trim()).slice(0, 200);
	if (!text || !confirm(`Terminer la partie maintenant ?\n\n« ${text} »`)) return;
	adminEdit(`Termine la partie : ${text}`, game => { game.phase = 'ended'; game.status = 'ended'; game.pendingHunter = null; game.pendingMayor = null; game.paused = false; game.history.unshift(text); });
}
function adminSetMaster(name) {
	const game = data.game;
	if (!name || !game) return;
	if (sandbox) return toast('En mode test, le MJ ne change pas.');
	if (game.players.includes(name)) return toast('Ce joueur participe à la partie : il ne peut pas devenir MJ.');
	adminEdit(`Désigne ${name} comme maître du jeu.`, current => { current.gameMaster = name; current.history.unshift(`${name} devient le maître du jeu.`); });
}
function adminShowHistory() { asManager(() => showGameHistory()); }
function openAdmin(tab) {
	if (!realAdmin()) return;
	adminState.open = true;
	if (tab) adminState.tab = tab;
	renderAdminDialog();
}
function adminTabs() {
	const tabs = [['game', 'Partie'], ['accounts', 'Comptes'], ['announce', 'Annonce']];
	return `<div class="auth-tabs admin-tabs" role="tablist">${tabs.map(([key, label]) => `<button class="auth-tab ${adminState.tab === key ? 'active' : ''}" role="tab" aria-selected="${adminState.tab === key}" onclick="adminState.tab='${key}';renderAdminDialog()">${label}</button>`).join('')}</div>`;
}
function adminGameTab() {
	const game = data.game;
	if (!game) return '<p class="empty">Aucune partie en cours. Ouvre un salon depuis la table de contrôle.</p>';
	if (game.status === 'lobby') return `<p class="notice">La partie n’a pas encore commencé (${game.players.length} joueur(s) inscrit(s)). Les commandes de partie apparaissent dès son lancement.</p>`;
	const turn = adminCurrentTurn(game);
	const alive = game.players.filter(isAlive);
	const playerOptions = game.players.map(name => `<option value="${esc(name)}">${esc(name)}${isAlive(name) ? '' : ' (mort)'}</option>`).join('');
	const stages = game.phase === 'night' ? currentStages().map((stage, index) => `<button class="btn btn-small ${index === game.stage ? 'btn-primary' : ''}" onclick="adminGoStage(${index})">${index + 1}. ${esc(stageName(game, stage))}</button>`).join('') : '';
	const voting = ['election', 'vote'].includes(game.phase) && !game.pendingHunter;
	const tally = voting ? voteTally() : [];
	const votes = voting ? `<p class="player-meta">${Object.keys(game.votes).length} vote(s) sur ${alive.length} : ${tally.map(([name, count]) => `${esc(name)} (${count})`).join(', ') || 'aucun'}</p><button class="btn btn-small" onclick="adminEdit('${game.phase === 'election' ? 'Clôt l’élection.' : 'Dépouille les votes.'}', () => { asManager(() => ${game.phase === 'election' ? 'resolveElection' : 'resolveDayVote'}()); })">${game.phase === 'election' ? 'Clore l’élection' : 'Dépouiller les votes'}</button>` : '';
	const toggle = (key, label, on) => `<label class="debug-check"><input type="checkbox" ${on ? 'checked' : ''} onchange="adminSetPower('${key}', this.checked)"> ${label}</label>`;
	const roleOptions = current => Object.keys(ROLE_INFO).map(role => `<option value="${esc(role)}" ${role === current ? 'selected' : ''}>${esc(role)}</option>`).join('');
	const tags = name => [game.mayor === name ? 'maire' : '', (game.lovers || []).includes(name) ? '♥' : '', silencedList(game).includes(name) ? 'muet' : '', (game.doused || []).includes(name) ? 'essence' : '', isSwallowed(game, name) ? 'avalé(e)' : '', game.pendingHunter === name ? 'tir en attente' : ''].filter(Boolean).join(' · ');
	const rows = game.players.map(name => `<div class="debug-player ${isAlive(name) ? '' : 'is-dead'}"><span class="player-name">${esc(name)}${tags(name) ? `<small class="player-meta"> · ${esc(tags(name))}</small>` : ''}</span><select aria-label="Rôle de ${esc(name)}" onchange="adminSetRole(${jsArg(name)}, this.value)">${game.assignments[name] ? '' : '<option value="" selected>Sans rôle</option>'}${roleOptions(game.assignments[name])}</select><button class="btn btn-small ${isAlive(name) ? 'btn-danger' : ''}" onclick="adminPlayerEvent(${jsArg(name)}, '${isAlive(name) ? 'kill' : 'revive'}')">${isAlive(name) ? 'Tuer' : 'Ranimer'}</button></div>`).join('');
	const masterOptions = (sandbox ? [] : onlineUsers()).filter(name => !game.players.includes(name) && name !== game.gameMaster).map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
	const stageRoles = NIGHT_ORDER.map(stage => `<option value="${esc(stage.role)}">${esc(stage.role)}</option>`).join('');
	const undoCount = sandbox ? sandbox.undo.length : adminUndo.length;
	return `<div class="admin-status ${game.paused ? 'is-paused' : ''}"><div><div class="eyebrow">En ce moment</div><strong>${esc(turn.label)}</strong>${game.paused ? '<div class="player-meta">Partie en pause : seuls les admins peuvent agir.</div>' : ''}</div>
			<div class="top-actions admin-row"><button class="btn btn-small" onclick="adminTogglePause()">${game.paused ? 'Reprendre' : 'Pause'}</button><button class="btn btn-small" onclick="adminUndoLast()" ${undoCount ? '' : 'disabled'}>Annuler (${undoCount})</button></div></div>
		${turn.skip && game.status === 'playing' ? `<button class="btn btn-primary full" onclick="adminSkip()">${esc(turn.skip)}</button>` : ''}
		${votes}
		<div class="divider"></div><h3>Aller à</h3>
		${stages ? `<p class="player-meta">Tours de cette nuit : clique pour y aller directement.</p><div class="admin-chips">${stages}</div>` : ''}
		<div class="top-actions admin-row"><button class="btn btn-small" onclick="adminPhase('night')">Nuit suivante</button><button class="btn btn-small" onclick="adminPhase('night-restart')">Recommencer la nuit</button><button class="btn btn-small" onclick="adminPhase('election')">Élection</button><button class="btn btn-small" onclick="adminPhase('day')">Jour</button><button class="btn btn-small" onclick="adminPhase('vote')">Vote</button></div>
		<div class="divider"></div><h3>Déclencher un événement</h3>
		<label for="admin-stage-role">Réveiller un rôle maintenant</label>
		<div class="top-actions admin-row"><select id="admin-stage-role">${stageRoles}</select><button class="btn btn-small" onclick="adminTriggerStage()">Réveiller</button></div>
		<p class="player-meta">Le tour est ajouté à la nuit en cours et devient le tour actif. En plein jour, une nuit spéciale s’ouvre avec ce seul tour.</p>
		<label for="admin-event-player">Sur un joueur</label>
		<div class="admin-event"><select id="admin-event-player">${playerOptions}</select><select id="admin-event-kind" aria-label="Événement">${Object.entries(ADMIN_PLAYER_EVENTS).map(([key, label]) => `<option value="${key}">${esc(label)}</option>`).join('')}</select><button class="btn btn-small" onclick="adminPlayerEvent()">Déclencher</button></div>
		<label for="admin-village-event">Sur le village</label>
		<div class="top-actions admin-row"><select id="admin-village-event"><option value="bear">L’ours gronde</option><option value="journal">Écrire dans le journal du village…</option><option value="clear-votes">Effacer les votes</option><option value="no-mayor">Retirer le maire</option><option value="revive-all">Ranimer tout le monde</option><option value="refresh-stages">Recalculer l’ordre de la nuit</option><option value="winner">Vérifier si quelqu’un a gagné</option></select><button class="btn btn-small" onclick="adminVillageEvent()">Déclencher</button></div>
		<div class="divider"></div><h3>Pouvoirs restants</h3>
		<div class="debug-checks">${toggle('potion-save', 'Potion de vie', game.potions?.save)}${toggle('potion-kill', 'Potion de mort', game.potions?.kill)}${toggle('infection', 'Infection', !game.infectionUsed)}${toggle('ancient', 'Vie en plus de l’Ancien', !game.ancientSaved)}${toggle('salvateur', 'Salvateur libre de reprotéger', !game.protectedLastRound)}</div>
		<div class="divider"></div><h3>Joueurs et rôles</h3><div class="debug-players">${rows}</div>
		<div class="divider"></div><h3>Fin de partie</h3>
		<div class="top-actions admin-row"><button class="btn btn-small" onclick="adminVictory('village')">Victoire du village</button><button class="btn btn-small" onclick="adminVictory('wolves')">Victoire des loups</button><button class="btn btn-small" onclick="adminVictory('lovers')">Victoire des amoureux</button><button class="btn btn-small" onclick="adminVictory('solo')">Victoire d’un solitaire</button><button class="btn btn-small" onclick="adminVictory('custom')">Autre…</button></div>
		<div class="divider"></div><h3>Maître du jeu</h3>
		<p class="player-meta">Actuel : ${esc(game.gameMaster)}</p>
		${sandbox ? '<p class="player-meta">Le MJ ne change pas en mode test.</p>' : masterOptions ? `<div class="top-actions admin-row"><select id="admin-master" aria-label="Nouveau maître du jeu">${masterOptions}</select><button class="btn btn-small" onclick="adminSetMaster(document.getElementById('admin-master').value)">Désigner</button></div>` : '<p class="player-meta">Aucun autre compte connecté hors de la partie.</p>'}
		<div class="divider"></div><button class="btn btn-small" onclick="adminShowHistory()">Historique complet de la partie</button>`;
}
function adminAccountsTab() {
	const filter = (adminState.filter || '').toLowerCase();
	const accounts = adminAccounts().filter(account => account.name.toLowerCase().includes(filter));
	const code = adminState.lastCode;
	const codeBox = code ? `<div class="admin-code"><div class="eyebrow">Mot de passe temporaire · ${esc(code.name)}</div><strong>${esc(code.code)}</strong><p class="player-meta">Valable 24 h, une seule fois. Donne-le à ${esc(code.name)} : il se connecte normalement avec son identifiant et ce mot de passe, puis doit en choisir un nouveau.</p><button class="btn btn-small" onclick="adminCopyCode()">Copier le mot de passe</button></div>` : '';
	const resets = Object.entries(resetsByName).filter(([, reset]) => isObj(reset)).map(([lower, reset]) => {
		const expired = Number(reset.expires) <= Date.now();
		const when = new Date(Number(reset.expires)).toLocaleString('fr-FR', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
		return `<div class="presence-row"><span>${esc(reset.name || lower)} · <code>${esc(reset.code)}</code> · ${expired ? 'expiré' : `jusqu’à ${esc(when)}`}</span><button class="btn btn-quiet btn-small" onclick="adminCancelReset(${jsArg(lower)})">Annuler</button></div>`;
	}).join('');
	const rows = accounts.map(account => {
		const meta = [account.online ? '<span class="presence-status">En ligne</span>' : '<span class="presence-status offline">Hors ligne</span>', account.admin ? 'Administrateur' : '', account.inGame ? 'Dans la partie' : '', account.banned ? '<strong class="banned-tag">Banni</strong>' : ''].filter(Boolean).join(' · ');
		const actions = account.admin ? '' : `<div class="admin-account-actions"><button class="btn btn-small" onclick="adminRename(${jsArg(account.id)})">Renommer</button><button class="btn btn-small" onclick="adminReset(${jsArg(account.id)})">Mot de passe</button><button class="btn btn-small" onclick="adminToggleBan(${jsArg(account.id)})">${account.banned ? 'Débannir' : 'Bannir'}</button><button class="btn btn-small btn-danger" onclick="adminDelete(${jsArg(account.id)})">Supprimer</button></div>`;
		return `<div class="admin-account ${account.banned ? 'is-banned' : ''}"><div><div class="player-name">${esc(account.name)}</div><div class="player-meta">${meta}</div></div>${actions}</div>`;
	}).join('');
	return `${codeBox}
		<label for="admin-filter">Rechercher un compte</label><input id="admin-filter" placeholder="Identifiant" autocomplete="off" oninput="adminState.filter=this.value;renderAdminDialog()">
		<p class="player-meta">${Object.keys(usersByUid).length} compte(s) · ${presenceUids.length} en ligne</p>
		<div class="admin-accounts">${rows || '<p class="empty">Aucun compte trouvé.</p>'}</div>
		${resets ? `<div class="divider"></div><h3>Mots de passe temporaires en attente</h3><div class="presence-list">${resets}</div>` : ''}
		<div class="divider"></div><p class="player-meta">Renommer : la personne garde son mot de passe et se connecte avec le nouvel identifiant. Bannir : elle ne peut plus jouer jusqu’à ce que tu la débannisses. Supprimer : son identifiant redevient libre.</p>`;
}
function adminAnnounceTab() {
	return `<p class="muted">Le message s’affiche en haut de l’écran de tous les joueurs connectés, jusqu’à ce qu’ils le masquent.</p>
		${announcement ? `<div class="notice"><strong>Annonce actuelle :</strong> ${esc(announcement.text)}</div><button class="btn btn-small btn-danger" style="margin-top:10px" onclick="adminClearAnnouncement()">Retirer l’annonce</button><div class="divider"></div>` : ''}
		<label for="admin-announce">Nouveau message</label><textarea id="admin-announce" maxlength="300" rows="3" placeholder="Ex. : la partie reprend dans 5 minutes !"></textarea>
		<button class="btn btn-primary full" style="margin-top:10px" onclick="adminSendAnnouncement()">Envoyer à tout le monde</button>`;
}
function renderAdminDialog() {
	let dialog = document.getElementById('admin-dialog');
	if (!adminState.open || !realAdmin() || booting) { if (dialog?.open) dialog.close(); return; }
	if (!dialog) {
		dialog = document.createElement('dialog');
		dialog.id = 'admin-dialog';
		dialog.className = 'player-dialog admin-dialog';
		dialog.addEventListener('close', () => { adminState.open = false; adminState.lastCode = null; dialog.dataset.html = ''; });
		document.body.append(dialog);
	}
	const body = adminState.tab === 'accounts' ? adminAccountsTab() : adminState.tab === 'announce' ? adminAnnounceTab() : adminGameTab();
	const html = `<form method="dialog"><button class="btn btn-quiet btn-small dialog-close" aria-label="Fermer">✕</button></form><div class="eyebrow">Administration${sandbox ? ' · mode test' : ''}</div><h2>Menu admin</h2>${sandbox ? '' : `<div class="admin-view-switch ${adminView ? 'is-on' : ''}"><div><strong>Vue admin ${adminView ? 'activée' : 'désactivée'}</strong><div class="player-meta">${adminView ? 'Tu vois la table de contrôle, les rôles et les outils de gestion.' : 'Tu vois le site exactement comme un joueur. Ce menu reste disponible.'}</div></div><button class="btn btn-small ${adminView ? '' : 'btn-primary'}" onclick="setAdminView(${!adminView})">${adminView ? 'Désactiver' : 'Activer'}</button></div>`}${adminTabs()}<div class="admin-body">${body}</div>`;
	if (html !== dialog.dataset.html) {
		const fields = [...dialog.querySelectorAll('select[id], input[id]:not([type="checkbox"]), textarea[id]')].map(field => [field.id, field.value]);
		const active = dialog.contains(document.activeElement) ? document.activeElement : null;
		const caret = active && typeof active.selectionStart === 'number' ? active.selectionStart : null;
		const scroll = dialog.scrollTop;
		dialog.innerHTML = html;
		dialog.dataset.html = html;
		for (const [id, value] of fields) {
			const field = dialog.querySelector(`#${CSS.escape(id)}`);
			if (!field) continue;
			if (field.tagName === 'SELECT') { if ([...field.options].some(option => option.value === value)) field.value = value; }
			else field.value = value;
		}
		const filter = dialog.querySelector('#admin-filter');
		if (filter && !fields.some(([id]) => id === 'admin-filter')) filter.value = adminState.filter || '';
		if (active?.id) {
			const next = dialog.querySelector(`#${CSS.escape(active.id)}`);
			next?.focus({ preventScroll: true });
			if (next && caret !== null && typeof next.setSelectionRange === 'function') try { next.setSelectionRange(caret, caret); } catch (_) {}
		}
		dialog.scrollTop = scroll;
	}
	if (!dialog.open) dialog.showModal();
}
function renderPasswordChange() {
	document.getElementById('app').innerHTML = `<div class="layout layout-single auth-layout"><section class="panel"><div class="eyebrow">Mot de passe temporaire</div><h2>Choisis ton nouveau mot de passe</h2>
		<p class="muted">L’administrateur t’a donné un mot de passe temporaire. Remplace-le avant de continuer.</p>
		<form class="form-grid" onsubmit="changeTempPassword(event)">
			<div><label for="new-password">Nouveau mot de passe</label><input id="new-password" name="password" type="password" autocomplete="new-password" required minlength="6"></div>
			<div><label for="new-password-confirm">Confirme le mot de passe</label><input id="new-password-confirm" name="confirm" type="password" autocomplete="new-password" required minlength="6"></div>
			<p class="error" id="form-error"></p><button class="btn btn-primary full" type="submit">Enregistrer</button>
		</form>
		<button class="link-button" onclick="logout()">Déconnexion</button></section></div>`;
}
async function changeTempPassword(event) {
	event.preventDefault();
	const formEl = event.currentTarget;
	const form = new FormData(formEl);
	const password = String(form.get('password'));
	if (password.length < 6) return setError('Le mot de passe doit contenir au moins 6 caractères.');
	if (password !== String(form.get('confirm'))) return setError('Les deux mots de passe ne correspondent pas.');
	if (TEMP_PASSWORD_PATTERN.test(password)) return setError('Choisis un mot de passe différent du mot de passe temporaire.');
	const button = formEl.querySelector('button[type="submit"]');
	button.disabled = true; setError('');
	try {
		await fb.updatePassword(fb.auth.currentUser, password);
		await fb.remove(dbRef(`users/${uid}/mustChange`));
		if (usersByUid[uid]) delete usersByUid[uid].mustChange;
		toast('Mot de passe enregistré. Bienvenue !');
		render();
	} catch (error) {
		if (String(error?.code).includes('requires-recent-login')) { toast('Reconnecte-toi avec le mot de passe temporaire pour terminer.'); return logout(); }
		setError(authMessage(error));
		button.disabled = false;
	}
}
function renderBanned() {
	document.getElementById('app').innerHTML = `<div class="layout layout-single auth-layout"><section class="panel"><div class="eyebrow">Compte suspendu</div><h2>Tu ne peux plus jouer pour le moment</h2><p class="muted">L’administrateur a suspendu ce compte. Contacte-le si tu penses que c’est une erreur.</p><button class="btn btn-primary" onclick="logout()">Déconnexion</button></section></div>`;
}

function needsPlayerPreview() { return !sandbox && realAdmin() && !adminView && Boolean(data.game) && !isGM(); }
function playerProjection(game, name) {
	const pub = parseGame(JSON.stringify(projectPublic(game)));
	const view = parseGame(JSON.stringify(projectView(game, name)));
	if (!pub) return null;
	const projected = { ...clone(VIEW_DEFAULTS), ...pub, ...(view || {}) };
	projected.assignments = { ...(pub.assignments || {}), ...(view?.assignments || {}) };
	return projected;
}
function renderAsPlayer() {
	const full = data.game;
	playerPreview = true;
	data.game = playerProjection(full, data.currentUser);
	try { renderLobby(); } finally { data.game = full; playerPreview = false; }
}
function render() {
	if (intentRun) return;
	if (sandbox && !user()) data.currentUser = sandbox.gm;
	roleCategoryOpenState = new Set([...document.querySelectorAll('details[data-role-category-key]')].filter(details => details.open).map(details => details.dataset.roleCategoryKey));
	topbar();
	if (booting) renderBoot();
	else if (!user()) renderAuth();
	else if (!sandbox && usersByUid[uid]?.mustChange) renderPasswordChange();
	else if (isBanned()) renderBanned();
	else if (needsPlayerPreview()) renderAsPlayer();
	else renderLobby();
	renderAdminDialog();
}
document.documentElement.dataset.theme = localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
document.querySelector('meta[name="theme-color"]').content = document.documentElement.dataset.theme === 'dark' ? '#171717' : '#ffffff';
render();
startFirebase();
