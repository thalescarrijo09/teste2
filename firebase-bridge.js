// Ponte Firebase Realtime Database para os Tablets (substitui o PeerJS)
// Usa Autenticação Anônima do Firebase + Regras por dispositivo (veja database.rules.json).
// Configuração do app Web do Firebase:
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDKV7gsjnSGCz7gCwtANfaqaVx2l112Pt4",
  authDomain: "tabuada-970e8.firebaseapp.com",
  databaseURL: "https://tabuada-970e8-default-rtdb.firebaseio.com",
  projectId: "tabuada-970e8",
  storageBucket: "tabuada-970e8.firebasestorage.app",
  messagingSenderId: "22456937171",
  appId: "1:22456937171:web:bf064436af3bcb44ec0226"
};

(function () {
  var _authPromise = null;
  var _shownAlerts = {};

  function alertOnce(key, message) {
    if (_shownAlerts[key]) return;
    _shownAlerts[key] = true;
    alert(message);
  }

  function cleanData(obj) {
    return JSON.parse(JSON.stringify(obj === undefined ? null : obj));
  }

  function Emitter() {
    this._ev = {};
  }
  Emitter.prototype.on = function (name, fn) {
    if (!this._ev[name]) this._ev[name] = [];
    this._ev[name].push(fn);
  };
  Emitter.prototype._emit = function (name, arg) {
    (this._ev[name] || []).forEach(function (fn) {
      try { fn(arg); } catch (e) { console.error(e); }
    });
  };

  function getFirebase() {
    if (typeof firebase === "undefined" || typeof firebase.database !== "function") {
      return { error: "sdk-missing" };
    }
    if (typeof firebase.auth !== "function") {
      return { error: "auth-sdk-missing" };
    }

    var apiKey = String(FIREBASE_CONFIG.apiKey || "").trim();
    var dbUrl = String(FIREBASE_CONFIG.databaseURL || "").trim().replace(/\/+$/, "");

    if (!dbUrl || dbUrl.indexOf("COLE_") !== -1 || !dbUrl.startsWith("https://")) {
      return { error: "missing-db-url" };
    }
    if (!apiKey || apiKey.indexOf("COLE_") !== -1) {
      return { error: "missing-api-key" };
    }

    if (!firebase.apps.length) {
      firebase.initializeApp({
        apiKey: apiKey,
        authDomain: String(FIREBASE_CONFIG.authDomain || "").trim(),
        databaseURL: dbUrl,
        projectId: String(FIREBASE_CONFIG.projectId || "").trim(),
        storageBucket: String(FIREBASE_CONFIG.storageBucket || "").trim(),
        messagingSenderId: String(FIREBASE_CONFIG.messagingSenderId || "").trim(),
        appId: String(FIREBASE_CONFIG.appId || "").trim()
      });
    }
    return { db: firebase.database(), auth: firebase.auth() };
  }

  function ensureAuth(auth) {
    if (auth.currentUser && auth.currentUser.uid) {
      return Promise.resolve(auth.currentUser.uid);
    }
    if (_authPromise) return _authPromise;

    _authPromise = new Promise(function (resolve, reject) {
      var unsub = auth.onAuthStateChanged(function (user) {
        unsub();
        if (user && user.uid) {
          resolve(user.uid);
        } else {
          auth.signInAnonymously().then(function (cred) {
            resolve(cred.user.uid);
          }).catch(reject);
        }
      }, function (err) {
        unsub();
        reject(err);
      });
    }).catch(function (err) {
      _authPromise = null;
      throw err;
    });

    return _authPromise;
  }

  // Conexão no lado do Operador (Host)
  function HostConn(clientRef) {
    Emitter.call(this);
    this.open = true;
    this._clientRef = clientRef;
    this._inboxRef = clientRef.child("inbox");
    this._outboxRef = clientRef.child("outbox");
    this._onlineRef = clientRef.child("online");
    this._closed = false;
  }
  HostConn.prototype = Object.create(Emitter.prototype);
  HostConn.prototype._start = function () {
    var self = this;
    this._onOutbox = function (snap) {
      if (self._closed) return;
      var val = snap.val();
      snap.ref.remove().catch(function () {});
      if (val !== null) self._emit("data", val);
    };
    this._outboxRef.on("child_added", this._onOutbox);

    this._onOnline = function (snap) {
      if (self._closed) return;
      if (!snap.val()) self.close(false);
    };
    this._onlineRef.on("value", this._onOnline);
  };
  HostConn.prototype.send = function (msg) {
    if (!this.open || this._closed) return;
    this._inboxRef.push(cleanData(msg)).catch(function (err) {
      console.error("Erro ao enviar ao tablet:", err);
    });
  };
  HostConn.prototype.close = function (removeNode) {
    if (this._closed) return;
    this._closed = true;
    this.open = false;
    if (this._onOutbox) this._outboxRef.off("child_added", this._onOutbox);
    if (this._onOnline) this._onlineRef.off("value", this._onOnline);
    if (removeNode !== false) {
      this._clientRef.remove().catch(function () {});
    }
    this._emit("close");
  };

  // Conexão no lado do Tablet (Cliente)
  function ClientConn(db, roomId, uid) {
    Emitter.call(this);
    this.open = false;
    this._db = db;
    this._uid = uid;
    this._roomRef = db.ref("tabuada_salas/" + roomId);
    this._hostRef = this._roomRef.child("host");
    this._clientId = "tb_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
    this._clientRef = this._roomRef.child("clients/" + this._clientId);
    this._inboxRef = this._clientRef.child("inbox");
    this._outboxRef = this._clientRef.child("outbox");
    this._connectedSession = null;
    this._attaching = false;
    this._closed = false;

    var self = this;
    this._onHost = function (snap) {
      if (self._closed) return;
      var host = snap.val();
      if (host && host.online && host.session) {
        if (!self.open && !self._attaching) {
          self._attaching = true;
          self._connectedSession = host.session;
          self._attachClient(host.session);
        } else if (self.open && self._connectedSession !== host.session) {
          self.close();
        }
      } else if (self.open || self._attaching) {
        self.close();
      }
    };
    this._hostRef.on("value", this._onHost, function (err) {
      if (err && err.code === "PERMISSION_DENIED") {
        alertOnce(
          "client-perm-denied",
          "Permissão negada no Firebase! Verifique se as regras de database.rules.json foram publicadas no Realtime Database."
        );
      }
      self._emit("error", err);
    });
  }
  ClientConn.prototype = Object.create(Emitter.prototype);
  ClientConn.prototype._attachClient = function (session) {
    var self = this;
    this._clientRef.set({
      online: true,
      session: session,
      uid: this._uid
    }).then(function () {
      if (self._closed) {
        self._clientRef.remove().catch(function () {});
        return;
      }
      self._clientRef.onDisconnect().remove();
      self._onInbox = function (snap) {
        if (self._closed) return;
        var val = snap.val();
        snap.ref.remove().catch(function () {});
        if (val !== null) self._emit("data", val);
      };
      self._inboxRef.on("child_added", self._onInbox);
      self._attaching = false;
      self.open = true;
      self._emit("open");
    }).catch(function (err) {
      self._attaching = false;
      if (err && err.code === "PERMISSION_DENIED") {
        alertOnce(
          "client-attach-denied",
          "Permissão negada ao conectar tablet no Firebase! Verifique se as regras de database.rules.json estão publicadas."
        );
      }
      self._emit("error", err);
    });
  };
  ClientConn.prototype.send = function (msg) {
    if (!this.open || this._closed) return;
    this._outboxRef.push(cleanData(msg)).catch(function (err) {
      console.error("Erro ao enviar ao operador:", err);
    });
  };
  ClientConn.prototype.close = function (silent) {
    if (this._closed) return;
    this._closed = true;
    var wasOpen = this.open;
    this.open = false;
    if (this._onHost) this._hostRef.off("value", this._onHost);
    if (this._onInbox) this._inboxRef.off("child_added", this._onInbox);
    this._clientRef.remove().catch(function () {});
    if (!silent && wasOpen) this._emit("close");
  };

  // Interface compatível com controle.html e tablet.html
  function FirebasePeer(id) {
    Emitter.call(this);
    this.id = typeof id === "string" ? id : null;
    this.destroyed = false;
    this.disconnected = false;
    this._hostConns = {};
    this._lastClientConn = null;
    this._uid = null;

    var self = this;
    var fb = getFirebase();
    if (fb.error) {
      setTimeout(function () {
        if (self.destroyed) return;
        if (fb.error === "missing-api-key") {
          alertOnce(
            "missing-api-key",
            "Cole a apiKey do seu app Web do Firebase na propriedade FIREBASE_CONFIG.apiKey do arquivo firebase-bridge.js!"
          );
        } else if (fb.error === "missing-db-url") {
          alertOnce(
            "missing-db-url",
            "Cole a URL do Firebase Realtime Database em FIREBASE_CONFIG.databaseURL no arquivo firebase-bridge.js!"
          );
        } else if (fb.error === "auth-sdk-missing") {
          alertOnce(
            "auth-sdk-missing",
            "SDK firebase-auth-compat.js não foi carregado. Atualize a página (Ctrl+F5)."
          );
        }
        self._emit("error", { type: fb.error });
      }, 150);
      return;
    }

    this._db = fb.db;
    this._auth = fb.auth;

    ensureAuth(this._auth).then(function (uid) {
      if (self.destroyed) return;
      self._uid = uid;
      if (self.id) {
        self._startHost();
      } else {
        self._emit("open", "client");
      }
    }).catch(function (err) {
      if (self.destroyed) return;
      var code = (err && err.code) ? String(err.code) : "";
      if (code === "auth/operation-not-allowed" || code === "auth/admin-restricted-operation") {
        alertOnce(
          "anon-disabled",
          "Ative o login Anônimo no Console do Firebase (Authentication > Sign-in method > Anônimo > Ativar)."
        );
      } else if (code.indexOf("api-key-not-valid") !== -1) {
        alertOnce(
          "invalid-api-key",
          "A apiKey configurada em firebase-bridge.js é inválida. Verifique em Configurações do Projeto no Firebase."
        );
      } else {
        console.error("Erro na autenticação anônima do Firebase:", err);
      }
      self._emit("error", { type: "auth-error", code: code, message: err && err.message });
    });
  }
  FirebasePeer.prototype = Object.create(Emitter.prototype);

  FirebasePeer.prototype._startHost = function () {
    var self = this;
    var roomRef = this._db.ref("tabuada_salas/" + this.id);
    var hostRef = roomRef.child("host");
    var clientsRef = roomRef.child("clients");
    var session = Date.now() + "_" + Math.random().toString(36).slice(2, 7);

    this._roomRef = roomRef;
    this._hostRef = hostRef;
    this._clientsRef = clientsRef;

    hostRef.set({
      online: true,
      session: session,
      uid: this._uid
    }).then(function () {
      if (self.destroyed) {
        hostRef.remove().catch(function () {});
        return;
      }
      hostRef.onDisconnect().remove();
      return clientsRef.remove().catch(function () {});
    }).then(function () {
      if (self.destroyed) return;

      self._onClientAdded = function (snap) {
        if (self.destroyed) return;
        var cid = snap.key;
        var val = snap.val();
        if (!val || !val.online) return;
        var conn = new HostConn(snap.ref);
        self._hostConns[cid] = conn;
        self._emit("connection", conn);
        conn._start();
      };

      self._onClientRemoved = function (snap) {
        var cid = snap.key;
        if (self._hostConns[cid]) {
          self._hostConns[cid].close(false);
          delete self._hostConns[cid];
        }
      };

      clientsRef.on("child_added", self._onClientAdded);
      clientsRef.on("child_removed", self._onClientRemoved);
      self._emit("open", self.id);
    }).catch(function (err) {
      if (self.destroyed) return;
      if (err && err.code === "PERMISSION_DENIED") {
        alertOnce(
          "host-perm-denied",
          "Permissão negada no Firebase! Publique as regras de database.rules.json no Realtime Database (ou clique em 'Nova Sala' se este código já estiver ativo em outro computador)."
        );
      }
      self._emit("error", { type: "firebase-error", message: err && err.message });
    });
  };

  FirebasePeer.prototype.connect = function (targetId) {
    if (this._lastClientConn) {
      this._lastClientConn.close(true);
    }
    var conn = new ClientConn(this._db, targetId, this._uid);
    this._lastClientConn = conn;
    return conn;
  };

  FirebasePeer.prototype.reconnect = function () {};

  FirebasePeer.prototype.destroy = function () {
    this.destroyed = true;
    if (this._clientsRef && this._onClientAdded) {
      this._clientsRef.off("child_added", this._onClientAdded);
    }
    if (this._clientsRef && this._onClientRemoved) {
      this._clientsRef.off("child_removed", this._onClientRemoved);
    }
    Object.keys(this._hostConns).forEach(function (cid) {
      this._hostConns[cid].close(false);
    }, this);
    this._hostConns = {};
    if (this._hostRef) {
      this._hostRef.remove().catch(function () {});
    }
    if (this._lastClientConn) {
      this._lastClientConn.close(true);
      this._lastClientConn = null;
    }
  };

  window.Peer = FirebasePeer;
})();
