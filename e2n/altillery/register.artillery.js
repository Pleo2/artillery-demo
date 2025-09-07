const { testRegister, getUserStats } = require('../comands/register');

// Variable global para contar registros
let registerCount = 0;
let successCount = 0;
let failCount = 0;

async function ArtilleryRegister(page) {
    try {
        registerCount++;
        console.log(`\n📝 [Registro ${registerCount}] Iniciando registro de usuario...`);

        // Ejecutar el registro
        const success = await testRegister(page);

        if (success) {
            successCount++;
            console.log(`✅ [Registro ${registerCount}] Usuario registrado exitosamente (${successCount}/${registerCount})`);
        } else {
            failCount++;
            console.log(`❌ [Registro ${registerCount}] Falló el registro (${failCount}/${registerCount})`);
        }

        // Mostrar estadísticas cada 10 registros
        if (registerCount % 10 === 0) {
            const stats = getUserStats();
            console.log(`\n📊 Estadísticas hasta ahora:`);
            console.log(`   Total usuarios: ${stats.total}`);
            console.log(`   Registrados: ${stats.registered}`);
            console.log(`   Pendientes: ${stats.unregistered}`);
            console.log(`   Progreso: ${stats.percentage}%`);
        }

    } catch (error) {
        failCount++;
        console.error(`❌ [Registro ${registerCount}] Error crítico:`, error.message);
    }
}

// Función para obtener estadísticas finales
function getFinalStats() {
    return {
        totalAttempts: registerCount,
        successful: successCount,
        failed: failCount,
        successRate: registerCount > 0 ? Math.round((successCount / registerCount) * 100) : 0
    };
}

// Función para reiniciar contadores (útil para múltiples ejecuciones)
function resetCounters() {
    registerCount = 0;
    successCount = 0;
    failCount = 0;
    console.log('🔄 Contadores reiniciados');
}

module.exports = {
    ArtilleryRegister,
    getFinalStats,
    resetCounters
};
