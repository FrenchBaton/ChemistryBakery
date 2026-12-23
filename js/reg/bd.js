const STORAGE_KEY = "chemistryBakery.users";
const SESSION_KEY = "chemistryBakery.currentUser";

class UserInfo {
    constructor() {
        this.fname = "";
        this.lname = "";
        this.years = "";
        this.num = "";
        this.teams = "";
        this.gen = "none";
    }
}

class User {
    constructor(displayName, email) {
        this.id = (crypto.randomUUID)
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

        this.displayName = displayName;
        this.email = email.trim().toLowerCase();
        this.passwordSalt = "";
        this.passwordHash = "";
        this.createdAt = new Date().toISOString();
        this.userInfo = new UserInfo();
    }
}

class PasswordChecker {
    async hash(password, saltHex = null) {
        if (!window.crypto || !crypto.subtle) {
            throw new Error("Для безопасной обработки пароля запусти проект через localhost (например, Live Server).");
        }

        const salt = saltHex
            ? this.hexToBytes(saltHex)
            : crypto.getRandomValues(new Uint8Array(16));

        const keyMaterial = await crypto.subtle.importKey(
            "raw",
            new TextEncoder().encode(password),
            "PBKDF2",
            false,
            ["deriveBits"]
        );

        const bits = await crypto.subtle.deriveBits(
            {
                name: "PBKDF2",
                salt,
                iterations: 150000,
                hash: "SHA-256"
            },
            keyMaterial,
            256
        );

        return {
            salt: this.bytesToHex(salt),
            hash: this.bytesToHex(new Uint8Array(bits))
        };
    }

    async check(user, password) {
        // Поддержка старых аккаунтов из первоначальной версии проекта.
        if (user && typeof user.password === "string") {
            return user.password === password;
        }

        if (!user || !user.passwordSalt || !user.passwordHash) return false;

        const result = await this.hash(password, user.passwordSalt);
        return result.hash === user.passwordHash;
    }

    bytesToHex(bytes) {
        return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
    }

    hexToBytes(hex) {
        const bytes = new Uint8Array(hex.length / 2);
        for (let i = 0; i < bytes.length; i++) {
            bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
        }
        return bytes;
    }
}

const dataService = {
    users: [],

    open() {
        try {
            const currentData = localStorage.getItem(STORAGE_KEY);

            if (currentData) {
                this.users = JSON.parse(currentData) || [];
            } else {
                // Миграция аккаунтов из старой версии, где ключ назывался "users".
                const oldData = JSON.parse(localStorage.getItem("users") || "[]");

                this.users = oldData.map(oldUser => ({
                    id: oldUser.id || `legacy-${oldUser.mail}`,
                    displayName: oldUser.displayName || oldUser.mail?.split("@")[0] || "Исследователь",
                    email: (oldUser.email || oldUser.mail || "").toLowerCase(),
                    password: oldUser.password || "", // Будет преобразован в hash при следующем входе.
                    passwordSalt: oldUser.passwordSalt || "",
                    passwordHash: oldUser.passwordHash || "",
                    createdAt: oldUser.createdAt || new Date().toISOString(),
                    userInfo: oldUser.userInfo || new UserInfo()
                }));

                this.saveAll();
            }

            if (!Array.isArray(this.users)) this.users = [];
        } catch (error) {
            console.error("Не удалось прочитать локальные аккаунты:", error);
            this.users = [];
        }

        return this.users;
    },

    saveAll() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.users));
    },

    getUser(email) {
        const normalizedEmail = String(email || "").trim().toLowerCase();
        return this.users.find(user => user.email === normalizedEmail);
    },

    getUserById(id) {
        return this.users.find(user => user.id === id);
    },

    addUser(user) {
        if (this.getUser(user.email)) {
            throw new Error("Аккаунт с такой почтой уже существует.");
        }

        this.users.push(user);
        this.saveAll();
        return user;
    },

    save(user) {
        const index = this.users.findIndex(item => item.id === user.id);
        if (index === -1) throw new Error("Пользователь не найден.");

        this.users[index] = user;
        this.saveAll();
    },

    setCurrentUser(user) {
        // В сессии хранится только ID, не пароль и не весь объект.
        sessionStorage.setItem(SESSION_KEY, user.id);
    },

    getCurrentUser() {
        const id = sessionStorage.getItem(SESSION_KEY);
        if (!id) return null;
        return this.getUserById(id) || null;
    },

    logout() {
        sessionStorage.removeItem(SESSION_KEY);
    }
};

dataService.open();
const passwordChecker = new PasswordChecker();
