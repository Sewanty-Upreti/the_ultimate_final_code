const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'leapfrog_connect',
    user: 'postgres',
    password: 'postgres',
});

async function createTestUsers() {
    try {
        // Create Admin User
        const adminPassword = await bcrypt.hash('admin123', 10);
        const adminResult = await pool.query(
            'INSERT INTO users (email, password, name, role_id) VALUES (, , , (SELECT id FROM roles WHERE name = )) ON CONFLICT (email) DO UPDATE SET name =  RETURNING id, email, name',
            ['admin@leapfrog.com', adminPassword, 'Admin User', 'admin', 'Admin User']
        );
        console.log('Admin created:', adminResult.rows[0]);
        
        // Create Company User
        const companyPassword = await bcrypt.hash('company123', 10);
        const companyResult = await pool.query(
            'INSERT INTO users (email, password, name, role_id) VALUES (, , , (SELECT id FROM roles WHERE name = )) ON CONFLICT (email) DO UPDATE SET name =  RETURNING id, email, name',
            ['techcorp@example.com', companyPassword, 'TechCorp Nepal', 'company', 'TechCorp Nepal']
        );
        console.log('Company created:', companyResult.rows[0]);
        
        // Create another company
        const company2Password = await bcrypt.hash('company123', 10);
        const company2Result = await pool.query(
            'INSERT INTO users (email, password, name, role_id) VALUES (, , , (SELECT id FROM roles WHERE name = )) ON CONFLICT (email) DO NOTHING RETURNING id, email, name',
            ['innovate@example.com', company2Password, 'Innovate Solutions', 'company']
        );
        if (company2Result.rows[0]) {
            console.log('Second Company created:', company2Result.rows[0]);
        }
        
        // Show all users
        const users = await pool.query('SELECT u.id, u.email, u.name, r.name as role FROM users u JOIN roles r ON u.role_id = r.id');
        console.log('\nAll Users:');
        console.table(users.rows);
        
        await pool.end();
    } catch (err) {
        console.error('Error:', err.message);
    }
}

createTestUsers();
