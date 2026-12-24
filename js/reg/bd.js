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
class UserAtomsInfo {
    constructor() {
        this.infoAtoms = [
            { atomic_number: 1, status: false },
            { atomic_number: 2, status: false },
            { atomic_number: 3, status: false },
            { atomic_number: 4, status: false },
            { atomic_number: 5, status: false },
            { atomic_number: 6, status: false },
            { atomic_number: 7, status: false },
            { atomic_number: 8, status: false },
            { atomic_number: 9, status: false },
            { atomic_number: 10, status: false },
            { atomic_number: 11, status: false },
            { atomic_number: 12, status: false },
            { atomic_number: 13, status: false },
            { atomic_number: 14, status: false },
            { atomic_number: 15, status: false },
            { atomic_number: 16, status: false },
            { atomic_number: 17, status: false },
            { atomic_number: 18, status: false },
            { atomic_number: 19, status: false },
            { atomic_number: 20, status: false },
            { atomic_number: 21, status: false },
            { atomic_number: 22, status: false },
            { atomic_number: 23, status: false },
            { atomic_number: 24, status: false },
            { atomic_number: 25, status: false },
            { atomic_number: 26, status: false },
            { atomic_number: 27, status: false },
            { atomic_number: 28, status: false },
            { atomic_number: 29, status: false },
            { atomic_number: 30, status: false },
            { atomic_number: 31, status: false },
            { atomic_number: 32, status: false },
            { atomic_number: 33, status: false },
            { atomic_number: 34, status: false },
            { atomic_number: 35, status: false },
            { atomic_number: 36, status: false },
            { atomic_number: 37, status: false },
            { atomic_number: 38, status: false },
            { atomic_number: 39, status: false },
            { atomic_number: 40, status: false },
            { atomic_number: 41, status: false },
            { atomic_number: 42, status: false },
            { atomic_number: 43, status: false },
            { atomic_number: 44, status: false },
            { atomic_number: 45, status: false },
            { atomic_number: 46, status: false },
            { atomic_number: 47, status: false },
            { atomic_number: 48, status: false },
            { atomic_number: 49, status: false },
            { atomic_number: 50, status: false },
            { atomic_number: 51, status: false },
            { atomic_number: 52, status: false },
            { atomic_number: 53, status: false },
            { atomic_number: 54, status: false },
            { atomic_number: 55, status: false },
            { atomic_number: 56, status: false },
            { atomic_number: 57, status: false },
            { atomic_number: 58, status: false },
            { atomic_number: 59, status: false },
            { atomic_number: 60, status: false },
            { atomic_number: 61, status: false },
            { atomic_number: 62, status: false },
            { atomic_number: 63, status: false },
            { atomic_number: 64, status: false },
            { atomic_number: 65, status: false },
            { atomic_number: 66, status: false },
            { atomic_number: 67, status: false },
            { atomic_number: 68, status: false },
            { atomic_number: 69, status: false },
            { atomic_number: 70, status: false },
            { atomic_number: 71, status: false },
            { atomic_number: 72, status: false },
            { atomic_number: 73, status: false },
            { atomic_number: 74, status: false },
            { atomic_number: 75, status: false },
            { atomic_number: 76, status: false },
            { atomic_number: 77, status: false },
            { atomic_number: 78, status: false },
            { atomic_number: 79, status: false },
            { atomic_number: 80, status: false },
            { atomic_number: 81, status: false },
            { atomic_number: 82, status: false },
            { atomic_number: 83, status: false },
            { atomic_number: 84, status: false },
            { atomic_number: 85, status: false },
            { atomic_number: 86, status: false },
            { atomic_number: 87, status: false },
            { atomic_number: 88, status: false },
            { atomic_number: 89, status: false },
            { atomic_number: 90, status: false },
            { atomic_number: 91, status: false },
            { atomic_number: 92, status: false },
            { atomic_number: 93, status: false },
            { atomic_number: 94, status: false },
            { atomic_number: 95, status: false },
            { atomic_number: 96, status: false },
            { atomic_number: 97, status: false },
            { atomic_number: 98, status: false },
            { atomic_number: 99, status: false },
            { atomic_number: 100, status: false },
            { atomic_number: 101, status: false },
            { atomic_number: 102, status: false },
            { atomic_number: 103, status: false },
            { atomic_number: 104, status: false },
            { atomic_number: 105, status: false },
            { atomic_number: 106, status: false },
            { atomic_number: 107, status: false },
            { atomic_number: 108, status: false },
            { atomic_number: 109, status: false },
            { atomic_number: 110, status: false },
            { atomic_number: 111, status: false },
            { atomic_number: 112, status: false },
            { atomic_number: 113, status: false },
            { atomic_number: 114, status: false },
            { atomic_number: 115, status: false },
            { atomic_number: 116, status: false },
            { atomic_number: 117, status: false },
            { atomic_number: 118, status: false }
        ];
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
        this.userAtomsInfo = new UserAtomsInfo();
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

    getAtomicInfo() {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return null;

        // Поддержка старых аккаунтов, у которых ещё нет userAtomsInfo
        // if (!currentUser.userAtomsInfo) {
        //     currentUser.userAtomsInfo = new UserAtomsInfo();
        //     this.save(currentUser);
        // }

        return currentUser.userAtomsInfo.infoAtoms;
    },

    setAtomicStatusAll(allInf) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return false;

        if (!currentUser.userAtomsInfo) {
            currentUser.userAtomsInfo = new UserAtomsInfo();
        }

        currentUser.userAtomsInfo.infoAtoms = allInf;
        this.save(currentUser);
        return true;
    },

    setAtomicStatus(atomicNumber, status) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return false;

        if (!currentUser.userAtomsInfo) {
            currentUser.userAtomsInfo = new UserAtomsInfo();
        }

        const atom = currentUser.userAtomsInfo.infoAtoms.find(
            item => item.atomic_number === Number(atomicNumber)
        );
        if (!atom) return false;

        atom.status = Boolean(status);
        this.save(currentUser);
        return true;
    },

    logout() {
        sessionStorage.removeItem(SESSION_KEY);
    }
};

dataService.open();
const passwordChecker = new PasswordChecker();
