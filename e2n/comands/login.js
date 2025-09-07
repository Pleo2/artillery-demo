const { getRandomRegisteredUser } = require('./register');

async function testLogin(page) {
    try {
        // Obtener un usuario registrado aleatoriamente
        const user = getRandomRegisteredUser();

        if (!user) {
            console.log('⚠️  No hay usuarios registrados disponibles para login');
            return false;
        }

        console.log(`🔐 Intentando login con: ${user.firstName} ${user.lastName} (${user.email})`);

        // Esperar a que cargue la página
        await page.waitForSelector('form[action="/auth/login"]', { timeout: 5000 });

        // Usar selector más específico para el formulario de login
        const loginForm = page.locator('form[action="/auth/login"]');

        // Llenar email
        const emailInput = loginForm.getByPlaceholder('Email');
        await emailInput.click();
        await emailInput.fill(user.email);

        // Llenar password
        const passwordInput = loginForm.getByPlaceholder('Password');
        await passwordInput.click();
        await passwordInput.fill(user.password);

        // Hacer clic en el botón de login
        await loginForm.getByRole('button', { name: 'Entrar' }).click();

        // Esperar a que se complete el login
        try {
            // Esperar redirección a página segura
            await page.waitForURL('**/secure**', { timeout: 10000 });
            console.log('✅ Login exitoso');

            // Hacer clic en cerrar sesión para completar el flujo
            await page.getByRole('link', { name: /cerrar sesión|logout|sign out/i }).click();
            return true;

        } catch (error) {
            // Verificar si hay mensaje de error
            const errorMessage = await page.locator('.alert.error').textContent().catch(() => '');
            if (errorMessage) {
                console.log(`❌ Error en login: ${errorMessage}`);
                return false;
            }

            // Si estamos en la página segura, el login fue exitoso
            const currentUrl = page.url();
            if (currentUrl.includes('/secure')) {
                console.log('✅ Login exitoso (ya en página segura)');
                await page.getByRole('link', { name: /cerrar sesión|logout|sign out/i }).click();
                return true;
            }

            console.log('❌ Login fallido - no se pudo verificar el resultado');
            return false;
        }

    } catch (error) {
        console.error('❌ Error durante el login:', error.message);
        return false;
    }
}

module.exports = {
    testLogin
};

