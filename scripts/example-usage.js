#!/usr/bin/env node

/**
 * Archivo de ejemplo que demuestra cómo usar el sistema de Artillery
 * con usuarios generados automáticamente
 */

const { generateUsers } = require('./generate-users');
const { getUserStats, getRandomRegisteredUser } = require('../e2n/comands/register');

console.log('🎯 Ejemplo de uso del sistema Artillery con usuarios generados');
console.log('=' .repeat(60));

// Ejemplo 1: Generar usuarios
console.log('\n1. Generando usuarios...');
generateUsers();

// Ejemplo 2: Ver estadísticas
console.log('\n2. Estadísticas de usuarios:');
setTimeout(() => {
    const stats = getUserStats();
    console.log(`   Total: ${stats.total}`);
    console.log(`   Registrados: ${stats.registered}`);
    console.log(`   Pendientes: ${stats.unregistered}`);
    console.log(`   Progreso: ${stats.percentage}%`);

    // Ejemplo 3: Obtener usuario aleatorio
    console.log('\n3. Usuario registrado aleatorio:');
    const randomUser = getRandomRegisteredUser();
    if (randomUser) {
        console.log(`   Nombre: ${randomUser.firstName} ${randomUser.lastName}`);
        console.log(`   Email: ${randomUser.email}`);
        console.log(`   Registrado: ${randomUser.registered ? '✅ Sí' : '❌ No'}`);
    } else {
        console.log('   No hay usuarios registrados disponibles');
    }

    console.log('\n📋 Próximos pasos:');
    console.log('1. Ejecutar registro masivo: artillery run register-scenario.yml');
    console.log('2. Ejecutar pruebas de login: artillery run artillery.yml');
    console.log('3. O ejecutar todo automáticamente: ./scripts/run-full-test.js');

}, 1000);
