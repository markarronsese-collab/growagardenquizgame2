import { initializeApp } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";

const loginGate = document.getElementById("loginGate");
const playerNameInput = document.getElementById("playerName");
const googleVerifyBtn = document.getElementById("googleVerifyBtn");
const verifiedAccount = document.getElementById("verifiedAccount");
const verifiedEmail = document.getElementById("verifiedEmail");
const enterGameBtn = document.getElementById("enterGameBtn");
const loginMessage = document.getElementById("loginMessage");
const playerBar = document.getElementById("playerBar");
const playerBarName = document.getElementById("playerBarName");
const playerBarEmail = document.getElementById("playerBarEmail");
const signOutBtn = document.getElementById("signOutBtn");

const scoreEls = {
  activity1: document.getElementById("savedScore1"),
  activity2: document.getElementById("savedScore2"),
  activity3: document.getElementById("savedScore3")
};

let auth = null;
let db = null;
let currentUser = null;
let currentPlayerName = "";
let firebaseReady = false;

function configLooksReady() {
  return firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.includes("PASTE_") &&
    firebaseConfig.projectId &&
    !firebaseConfig.projectId.includes("PASTE_");
}

function showMessage(message, type = "") {
  loginMessage.textContent = message;
  loginMessage.className = "login-message " + type;
}

function unlockEnterIfReady() {
  const hasName = playerNameInput.value.trim().length > 0;
  enterGameBtn.disabled = !(currentUser && hasName);
}

function showVerifiedUser(user) {
  currentUser = user;
  verifiedEmail.textContent = user.email || "Google account verified";
  verifiedAccount.classList.remove("hidden");
  googleVerifyBtn.classList.add("verified");
  googleVerifyBtn.querySelector("span:last-child").textContent = "Google verified";
  unlockEnterIfReady();
}

function resetLoginUI() {
  currentUser = null;
  verifiedAccount.classList.add("hidden");
  verifiedEmail.textContent = "";
  googleVerifyBtn.classList.remove("verified");
  googleVerifyBtn.querySelector("span:last-child").textContent = "Verify your Gmail";
  enterGameBtn.disabled = true;
  playerBar.classList.add("hidden");
  loginGate.classList.remove("hidden");
}

async function savePlayerProfile() {
  if (!currentUser || !db) return;

  currentPlayerName = playerNameInput.value.trim();

  await setDoc(
    doc(db, "players", currentUser.uid),
    {
      name: currentPlayerName,
      email: currentUser.email || "",
      googleDisplayName: currentUser.displayName || "",
      photoURL: currentUser.photoURL || "",
      lastLoginAt: serverTimestamp()
    },
    { merge: true }
  );
}

async function loadPlayerProfileAndScores(user) {
  if (!db) return;

  const profileSnap = await getDoc(doc(db, "players", user.uid));

  if (profileSnap.exists()) {
    const profile = profileSnap.data();
    if (!playerNameInput.value && profile.name) {
      playerNameInput.value = profile.name;
    }
  }

  currentPlayerName =
    playerNameInput.value.trim() ||
    user.displayName ||
    "Player";

  playerBarName.textContent = currentPlayerName;
  playerBarEmail.textContent = user.email || "";

  for (const activityId of ["activity1", "activity2", "activity3"]) {
    try {
      const scoreSnap = await getDoc(
        doc(db, "players", user.uid, "scores", activityId)
      );

      if (scoreSnap.exists()) {
        const data = scoreSnap.data();
        scoreEls[activityId].textContent = `${data.score}/${data.total}`;
      } else {
        scoreEls[activityId].textContent = "—";
      }
    } catch {
      scoreEls[activityId].textContent = "—";
    }
  }
}

async function enterGame() {
  if (!currentUser) {
    showMessage("Verify your Google account first.", "error");
    return;
  }

  const typedName = playerNameInput.value.trim();

  if (!typedName) {
    showMessage("Please enter your name.", "error");
    playerNameInput.focus();
    return;
  }

  enterGameBtn.disabled = true;
  showMessage("Saving your profile...", "loading");

  try {
    await savePlayerProfile();
    await loadPlayerProfileAndScores(currentUser);

    localStorage.setItem("gameTimePlayerName", typedName);
    loginGate.classList.add("hidden");
    playerBar.classList.remove("hidden");
    showMessage("");
  } catch (error) {
    console.error(error);
    showMessage("Could not save your profile. Check Firebase setup and Firestore rules.", "error");
  } finally {
    unlockEnterIfReady();
  }
}

window.saveActivityScore = async function(activityId, score, total) {
  if (!firebaseReady || !currentUser || !db) {
    console.warn("Score not saved: Firebase or Google sign-in is not ready.");
    return false;
  }

  if (!["activity1", "activity2", "activity3"].includes(activityId)) {
    return false;
  }

  const safeScore = Math.max(0, Math.min(Number(score) || 0, Number(total) || 0));
  const safeTotal = Math.max(0, Number(total) || 0);

  try {
    await setDoc(
      doc(db, "players", currentUser.uid, "scores", activityId),
      {
        activity: activityId,
        score: safeScore,
        total: safeTotal,
        name: currentPlayerName || playerNameInput.value.trim() || currentUser.displayName || "Player",
        email: currentUser.email || "",
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );

    scoreEls[activityId].textContent = `${safeScore}/${safeTotal}`;
    return true;
  } catch (error) {
    console.error("Could not save score:", error);
    return false;
  }
};

window.getSignedInPlayer = function() {
  if (!currentUser) return null;
  return {
    uid: currentUser.uid,
    email: currentUser.email,
    name: currentPlayerName
  };
};

playerNameInput.value = localStorage.getItem("gameTimePlayerName") || "";

playerNameInput.addEventListener("input", unlockEnterIfReady);
enterGameBtn.addEventListener("click", enterGame);

googleVerifyBtn.addEventListener("click", async () => {
  if (!firebaseReady || !auth) {
    showMessage(
      "Firebase is not configured yet. Open SETUP_FIREBASE.txt and paste your Firebase config into firebase-config.js.",
      "error"
    );
    return;
  }

  if (!playerNameInput.value.trim()) {
    showMessage("Type your name first.", "error");
    playerNameInput.focus();
    return;
  }

  showMessage("Opening Google verification...", "loading");
  localStorage.setItem("pendingGameTimeName", playerNameInput.value.trim());

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  try {
    const result = await signInWithPopup(auth, provider);
    showVerifiedUser(result.user);
    showMessage("Google account verified. Tap ENTER GAME.", "success");
  } catch (error) {
    console.error(error);

    if (
      error?.code === "auth/popup-blocked" ||
      error?.code === "auth/operation-not-supported-in-this-environment"
    ) {
      try {
        await signInWithRedirect(auth, provider);
        return;
      } catch (redirectError) {
        console.error(redirectError);
      }
    }

    if (error?.code === "auth/popup-closed-by-user") {
      showMessage("Google verification was cancelled.", "error");
    } else {
      showMessage("Google verification failed. Check Firebase Authentication settings.", "error");
    }
  }
});

signOutBtn.addEventListener("click", async () => {
  if (auth) await signOut(auth);
  resetLoginUI();
  showMessage("Signed out.", "success");
});

if (!configLooksReady()) {
  showMessage(
    "Firebase setup needed before Google verification can work. See SETUP_FIREBASE.txt.",
    "warning"
  );
} else {
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    firebaseReady = true;

    const pendingName = localStorage.getItem("pendingGameTimeName");
    if (pendingName && !playerNameInput.value) {
      playerNameInput.value = pendingName;
    }

    try {
      const redirectResult = await getRedirectResult(auth);
      if (redirectResult?.user) {
        showVerifiedUser(redirectResult.user);
        showMessage("Google account verified. Tap ENTER GAME.", "success");
      }
    } catch (error) {
      console.error("Redirect sign-in error:", error);
    }

    onAuthStateChanged(auth, async user => {
      if (user) {
        showVerifiedUser(user);
        await loadPlayerProfileAndScores(user);
      } else {
        resetLoginUI();
      }
    });
  } catch (error) {
    console.error(error);
    showMessage("Firebase initialization failed. Check firebase-config.js.", "error");
  }
}
