const { Client } = require('pg'); 
const bcrypt = require('bcryptjs'); 
 
const client = new Client({ 
    host: 'localhost', 
    port: 5432, 
    database: 'leapfrog_connect', 
    user: 'postgres', 
    password: 'postgres' 
}); 
 
async function addTestUser() { 
    try { 
        await client.connect(); 
        const hashedPassword = await bcrypt.hash('student123', 10); 
        await client.query( 
            'INSERT INTO users (email, password, name, role_id) VALUES ($1, $2, $3, (SELECT id FROM roles WHERE name = $4))', 
            ['test@example.com', hashedPassword, 'Test Student', 'student'] 
        ); 
        console.log('Test user created successfully!'); 
        console.log('Email: test@example.com'); 
        console.log('Password: student123'); 
        await client.end(); 
    } catch (err) { 
        console.error('Error:', err.message); 
    } 
} 
 
addTestUser(); 
