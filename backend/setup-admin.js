const bcrypt = require('bcryptjs');
const pool = require('./src/config/database');

async function setupAdmin() {
    const email = 'admin@leapfrog.com';
    const password = 'Admin@123';
    const name = 'System Admin';

    try {
        const hash = await bcrypt.hash(password, 10);

        const roleResult = await pool.query("SELECT id FROM roles WHERE name = 'admin'");
        if (roleResult.rows.length === 0) {
            console.error('❌ Roles not seeded. Run schema.sql first.');
            process.exit(1);
        }
        const roleId = roleResult.rows[0].id;

        await pool.query(`
            INSERT INTO users (email, password, name, role_id)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (email) DO UPDATE
            SET password = EXCLUDED.password, name = EXCLUDED.name
        `, [email, hash, name, roleId]);

        console.log('✅ Admin account created!');
        console.log('   Email: admin@leapfrog.com');
        console.log('   Password: Admin@123');
        process.exit(0);
    } catch (err) {
        console.error('❌ Setup failed:', err.message);
        process.exit(1);
    }
}

setupAdmin();
