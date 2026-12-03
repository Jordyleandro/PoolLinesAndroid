import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, FacebookAuthProvider,
  signInWithPopup, onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";

const panel = document.querySelector("#accountPanel");
const status = document.querySelector("#accountStatus");
const notice = document.querySelector("#authNotice");
const googleButton = document.querySelector("#googleLogin");
const facebookButton = document.querySelector("#facebookLogin");
const logoutButton = document.querySelector("#logoutBtn");
let auth = null;

document.querySelector("#accountBtn").addEventListener("click", () => panel.classList.remove("hidden"));
document.querySelector("#closeAccount").addEventListener("click", () => panel.classList.add("hidden"));

const configured = firebaseConfig.apiKey !== "REEMPLAZAR_API_KEY" &&
  firebaseConfig.projectId !== "TU-PROYECTO" &&
  firebaseConfig.appId !== "REEMPLAZAR_APP_ID";

function showError(error) {
  const messages = {
    "auth/unauthorized-domain": "Este dominio todavía no está autorizado en Firebase Authentication.",
    "auth/popup-blocked": "El navegador bloqueó la ventana de acceso. Permite las ventanas emergentes.",
    "auth/account-exists-with-different-credential": "Esta cuenta ya existe con otro método de acceso."
  };
  notice.textContent = messages[error.code] || "No se pudo iniciar sesión: " + (error.message || error.code);
  notice.classList.remove("hidden");
}

async function login(provider) {
  if (!auth) {
    notice.textContent = "Primero hay que conectar el proyecto Firebase y activar este proveedor de acceso.";
    return;
  }
  googleButton.disabled = facebookButton.disabled = true;
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    showError(error);
  } finally {
    googleButton.disabled = facebookButton.disabled = false;
  }
}

if (configured) {
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    googleButton.addEventListener("click", () => {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      login(provider);
    });
    facebookButton.addEventListener("click", () => login(new FacebookAuthProvider()));
    logoutButton.addEventListener("click", async () => {
      try { await signOut(auth); } catch (error) { showError(error); }
    });
    onAuthStateChanged(auth, user => {
      if (user) {
        status.textContent = "Sesión iniciada: " + (user.displayName || user.email || "Jugador");
        googleButton.classList.add("hidden");
        facebookButton.classList.add("hidden");
        logoutButton.classList.remove("hidden");
        notice.textContent = "Cuenta conectada. El guardado online del progreso se habilitará al crear la base de datos.";
      } else {
        status.textContent = "No has iniciado sesión.";
        googleButton.classList.remove("hidden");
        facebookButton.classList.remove("hidden");
        logoutButton.classList.add("hidden");
      }
    });
  } catch (error) {
    notice.textContent = "Error al iniciar Firebase: " + error.message;
  }
} else {
  googleButton.addEventListener("click", () => {
    notice.textContent = "Google/Gmail estará disponible cuando completemos la configuración de Firebase.";
  });
  facebookButton.addEventListener("click", () => {
    notice.textContent = "Facebook estará disponible cuando completemos la configuración de Firebase y la app de Meta.";
  });
}
