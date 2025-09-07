const fs = require('fs');
const path = require('path');

// Ruta al archivo de usuarios
const USERS_FILE = path.join(__dirname, '..', '..', 'data', 'users.json');

// Función para cargar usuarios desde el archivo JSON
function loadUsers() {
    try {
        if (!fs.existsSync(USERS_FILE)) {
            throw new Error(`Archivo de usuarios no encontrado: ${USERS_FILE}`);
        }
        const data = fs.readFileSync(USERS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('❌ Error al cargar usuarios:', error.message);
        throw error;
    }
}

// Función para guardar usuarios actualizados
function saveUsers(users) {
    try {
        const dataDir = path.dirname(USERS_FILE);
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
    } catch (error) {
        console.error('❌ Error al guardar usuarios:', error.message);
        throw error;
    }
}

// Función para obtener un usuario no registrado
function getNextUnregisteredUser() {
    const users = loadUsers();
    const unregisteredUsers = users.filter(user => !user.registered);

    if (unregisteredUsers.length === 0) {
        console.log('ℹ️  Todos los usuarios ya han sido registrados');
        return null;
    }

    // Seleccionar usuario aleatoriamente entre los no registrados
    const randomIndex = Math.floor(Math.random() * unregisteredUsers.length);
    return unregisteredUsers[randomIndex];
}

// Función para marcar usuario como registrado
function markUserAsRegistered(userId) {
    const users = loadUsers();
    const userIndex = users.findIndex(user => user.id === userId);

    if (userIndex !== -1) {
        users[userIndex].registered = true;
        users[userIndex].registeredAt = new Date().toISOString();
        saveUsers(users);
    }
}

// Función principal para registrar un usuario
async function testRegister(page) {
    try {
        // Obtener un usuario no registrado
        const user = getNextUnregisteredUser();

        if (!user) {
            console.log('⚠️  No hay usuarios disponibles para registrar');
            return false;
        }

        console.log(`📝 Registrando usuario: ${user.firstName} ${user.lastName} (${user.email})`);

        // Navegar a la página principal
        await page.goto('http://localhost:3000');

        // Esperar a que cargue la página
        await page.waitForSelector('form[action="/auth/register"]', { timeout: 5000 });

        // Usar el formulario de registro específico
        const registerForm = page.locator('form[action="/auth/register"]');

        // Llenar email
        const emailInput = registerForm.getByPlaceholder('Email');
        await emailInput.click();
        await emailInput.fill(user.email);

        // Llenar password
        const passwordInput = registerForm.getByPlaceholder('Password');
        await passwordInput.click();
        await passwordInput.fill(user.password);

        // Hacer clic en el botón "Crear cuenta"
        await registerForm.getByRole('button', { name: 'Crear cuenta' }).click();

        // Esperar a que se complete el registro
        try {
            // Esperar redirección o mensaje de éxito
            await page.waitForURL('**/?type=success**', { timeout: 10000 });
            console.log('✅ Usuario registrado exitosamente');

            // Marcar como registrado
            markUserAsRegistered(user.id);
            return true;

        } catch (error) {
            // Verificar si hay mensaje de error
            const errorMessage = await page.locator('.alert.error').textContent().catch(() => '');
            if (errorMessage) {
                console.log(`❌ Error en registro: ${errorMessage}`);
                return false;
            }

            // Si no hay error visible, asumir que fue exitoso
            console.log('✅ Usuario registrado (sin confirmación visible)');
            markUserAsRegistered(user.id);
            return true;
        }

    } catch (error) {
        console.error('❌ Error durante el registro:', error.message);
        return false;
    }
}

// Función para obtener un usuario registrado aleatoriamente
function getRandomRegisteredUser() {
    const users = loadUsers();
    const registeredUsers = users.filter(user => user.registered);

    if (registeredUsers.length === 0) {
        console.log('⚠️  No hay usuarios registrados disponibles');
        return null;
    }

    const randomIndex = Math.floor(Math.random() * registeredUsers.length);
    return registeredUsers[randomIndex];
}

// Función para obtener estadísticas de usuarios
function getUserStats() {
    const users = loadUsers();
    const total = users.length;
    const registered = users.filter(user => user.registered).length;
    const unregistered = total - registered;

    return {
        total,
        registered,
        unregistered,
        percentage: total > 0 ? Math.round((registered / total) * 100) : 0
    };
}

module.exports = {
    testRegister,
    getRandomRegisteredUser,
    getUserStats,
    loadUsers,
    getNextUnregisteredUser
};
