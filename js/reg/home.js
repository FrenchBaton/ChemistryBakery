
// ==========================================
// CHEMISTRYBAKERY — HOME PAGE
// ==========================================

// Проверяем наличие базы данных
if (typeof dataService === "undefined") {
    throw new Error("DataService не найден. Проверь подключение bd.js");
}

// Получаем текущего пользователя
const currentUser = dataService.getCurrentUser();

// Если пользователь не авторизован — отправляем на вход
if (!currentUser) {
    window.location.replace("/auth.html");
} else {

    // ==========================================
    // 1. ЭЛЕМЕНТЫ СТРАНИЦЫ
    // ==========================================

    const nameInput = document.getElementById("user-name");
    const emailInput = document.getElementById("user-email");
    const editButton = document.querySelector(".edit-button");

    const welcomeName = document.querySelector(".welcome-content h2 span");
    const avatar = document.querySelector(".header-avatar");

    // ==========================================
    // 2. ОТОБРАЖЕНИЕ ДАННЫХ
    // ==========================================

    function updateProfile() {
        const name = currentUser.displayName || "Исследователь";

        // Имя в приветствии
        if (welcomeName) {
            welcomeName.textContent = name + "!";
        }

        // Имя в профиле
        if (nameInput) {
            nameInput.value = name;
        }

        // Почта
        if (emailInput) {
            emailInput.value = currentUser.email || "";
        }

        // Аватар
        if (avatar) {
            avatar.textContent = name.charAt(0).toUpperCase();
        }

        // Заголовок вкладки
        document.title = `ChemistryBakery — ${name}`;
    }

    updateProfile();

    // ==========================================
    // 3. ИЗМЕНЕНИЕ ИМЕНИ
    // ==========================================

    if (nameInput && editButton) {

        nameInput.readOnly = true;

        let editing = false;

        editButton.addEventListener("click", () => {

            if (!editing) {
                // Переход в режим редактирования
                editing = true;

                nameInput.readOnly = false;
                nameInput.focus();
                nameInput.select();

                editButton.innerHTML = "Сохранить <span>✓</span>";

            } else {
                // Сохранение нового имени
                const newName = nameInput.value.trim();

                if (newName.length < 2) {
                    alert("Имя должно содержать минимум 2 символа.");
                    nameInput.focus();
                    return;
                }

                if (newName.length > 30) {
                    alert("Имя не должно превышать 30 символов.");
                    nameInput.focus();
                    return;
                }

                currentUser.displayName = newName;

                try {
                    dataService.save(currentUser);

                    editing = false;
                    nameInput.readOnly = true;

                    editButton.innerHTML = "Изменить имя <span>↗</span>";

                    updateProfile();

                } catch (error) {
                    console.error("Ошибка сохранения профиля:", error);
                    alert("Не удалось сохранить изменения.");
                }
            }
        });

        // Отмена редактирования клавишей Escape
        nameInput.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && editing) {
                nameInput.value = currentUser.displayName;

                editing = false;
                nameInput.readOnly = true;

                editButton.innerHTML = "Изменить имя <span>↗</span>";
            }

            // Сохранение клавишей Enter
            if (event.key === "Enter" && editing) {
                event.preventDefault();
                editButton.click();
            }
        });
    }
}


// ==========================================
// LOGOUT
// ==========================================

const logoutButton = document.getElementById("logout-button");

if (logoutButton) {
    logoutButton.addEventListener("click", () => {
        const confirmLogout = confirm("Ты действительно хочешь выйти из аккаунта?");

        if (!confirmLogout) return;

        dataService.logout();

        // Удаляем флаг нового входа, если он остался
        sessionStorage.removeItem("chemistryBakery.justLoggedIn");

        window.location.replace("/auth.html");
    });
}

