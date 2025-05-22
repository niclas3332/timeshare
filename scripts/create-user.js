// Script um schnell neue Benutzer zu erstellen
// Ausführen mit: node scripts/create-user.js

const { createUser } = require('../src/lib/database');

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log('Usage: node scripts/create-user.js <username> <password> [email] [role]');
    console.log('Beispiel: node scripts/create-user.js john secret123 john@example.com user');
    process.exit(1);
  }
  
  const [username, password, email, role] = args;
  
  try {
    const userId = await createUser(username, password, email || null, role || 'user');
    console.log(`✅ Benutzer "${username}" erfolgreich erstellt (ID: ${userId})`);
  } catch (error) {
    console.error('❌ Fehler:', error.message);
    process.exit(1);
  }
}

main();
