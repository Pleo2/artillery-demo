const { testLogin } = require('../comands/login.js');
const { getUserStats } = require('../comands/register');

// Variables globales para estadísticas
let loginCount = 0;
let loginSuccessCount = 0;
let loginFailCount = 0;

async function ArtilleryLogin(page) {
    try {
        loginCount++;
        console.log(`\n🔐 [Login ${loginCount}] Iniciando sesión...`);

        // Navegar a la página de login
        await page.goto('http://localhost:3000');

        // Ejecutar el login
        const success = await testLogin(page);

        if (success) {
            loginSuccessCount++;
            console.log(`✅ [Login ${loginCount}] Sesión iniciada exitosamente (${loginSuccessCount}/${loginCount})`);
        } else {
            loginFailCount++;
            console.log(`❌ [Login ${loginCount}] Falló el inicio de sesión (${loginFailCount}/${loginCount})`);
        }

        // Mostrar estadísticas cada 5 logins
        if (loginCount % 5 === 0) {
            const userStats = getUserStats();
            console.log(`\n📊 Estadísticas de Login:`);
            console.log(`   Intentos: ${loginCount}`);
            console.log(`   Exitosos: ${loginSuccessCount}`);
            console.log(`   Fallidos: ${loginFailCount}`);
            console.log(`   Tasa éxito: ${loginCount > 0 ? Math.round((loginSuccessCount / loginCount) * 100) : 0}%`);
            console.log(`   Usuarios disponibles: ${userStats.registered}/${userStats.total}`);
        }

    } catch (error) {
        loginFailCount++;
        console.error(`❌ [Login ${loginCount}] Error crítico:`, error.message);
    }
}

// Función para obtener estadísticas de login
function getLoginStats() {
    return {
        totalAttempts: loginCount,
        successful: loginSuccessCount,
        failed: loginFailCount,
        successRate: loginCount > 0 ? Math.round((loginSuccessCount / loginCount) * 100) : 0
    };
}

// Función para reiniciar contadores
function resetLoginCounters() {
    loginCount = 0;
    loginSuccessCount = 0;
    loginFailCount = 0;
    console.log('🔄 Contadores de login reiniciados');
}

module.exports = {
    ArtilleryLogin,
    getLoginStats,
    resetLoginCounters
};
