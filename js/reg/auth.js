const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");

const registerMessage = document.getElementById("register-message");
const loginMessage = document.getElementById("login-message");

const registerName = document.getElementById("register-name");
const registerEmail = document.getElementById("register-email");
const registerPassword = document.getElementById("register-password");
const registerRepeat = document.getElementById("register-repeat");

function showMessage(element, message, type = "error") {
    element.textContent = message;
    element.classList.toggle("success", type === "success");
}

function normalizeEmail(value) {
    return value.trim().toLowerCase();
}

function checkRepeatedPassword() {
    if (registerRepeat.value && registerRepeat.value !== registerPassword.value) {
        registerRepeat.setCustomValidity("Пароли не совпадают.");
    } else {
        registerRepeat.setCustomValidity("");
    }
}

registerPassword.addEventListener("input", checkRepeatedPassword);
registerRepeat.addEventListener("input", checkRepeatedPassword);

// РЕГИСТРАЦИЯ
registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    showMessage(registerMessage, "");
    checkRepeatedPassword();

    if (!registerForm.reportValidity()) return;

    const displayName = registerName.value.trim();
    const email = normalizeEmail(registerEmail.value);
    const password = registerPassword.value;

    if (dataService.getUser(email)) {
        showMessage(registerMessage, "Аккаунт с такой почтой уже существует. Попробуй войти.");
        return;
    }

    const submitButton = registerForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
        const user = new User(displayName, email);
        const credentials = await passwordChecker.hash(password);

        user.passwordSalt = credentials.salt;
        user.passwordHash = credentials.hash;

        dataService.addUser(user);
        dataService.setCurrentUser(user);
        sessionStorage.setItem("chemistryBakery.justLoggedIn", "true");
        window.location.href = "home.html";
    } catch (error) {
        showMessage(registerMessage, error.message || "Не удалось создать аккаунт.");
        submitButton.disabled = false;
    }
});

// ВХОД
loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    showMessage(loginMessage, "");

    if (!loginForm.reportValidity()) return;

    const email = normalizeEmail(loginForm.elements.email.value);
    const password = loginForm.elements.password.value;
    const user = dataService.getUser(email);

    if (!user) {
        showMessage(loginMessage, "Неверная почта или пароль. Проверь данные и попробуй ещё раз.");
        return;
    }

    const submitButton = loginForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
        const isValid = await passwordChecker.check(user, password);

        if (!isValid) {
            showMessage(loginMessage, "Неверная почта или пароль. Проверь данные и попробуй ещё раз.");
            submitButton.disabled = false;
            return;
        }

        // Если это старый аккаунт, преобразуем старый пароль в hash.
        if (typeof user.password === "string") {
            const credentials = await passwordChecker.hash(password);
            user.passwordSalt = credentials.salt;
            user.passwordHash = credentials.hash;
            delete user.password;
            dataService.save(user);
        }

        dataService.setCurrentUser(user);
        sessionStorage.setItem("chemistryBakery.justLoggedIn", "true");
        window.location.href = "home.html";
    } catch (error) {
        showMessage(loginMessage, error.message || "Не удалось выполнить вход.");
        submitButton.disabled = false;
    }
});

if (dataService.getCurrentUser()) {
    window.location.replace("home.html");
}
