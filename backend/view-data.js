const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'leapfrog_connect',
    user: 'postgres',
    password: 'postgres',
});

async function viewData() {
    try {
        console.log('=== USERS ===');
        const users = await pool.query('SELECT id, email, name FROM users');
        console.table(users.rows);
        
        console.log('\n=== COURSES ===');
        const courses = await pool.query('SELECT id, title FROM courses');
        console.table(courses.rows);
        
        console.log('\n=== MODULES ===');
        const modules = await pool.query(
            SELECT c.title as course, m.title as module, m.module_order
            FROM modules m JOIN courses c ON m.course_id = c.id
            ORDER BY c.id, m.module_order
        );
        console.table(modules.rows);
        
        console.log('\n=== ENROLLMENTS ===');
        const enrollments = await pool.query(
            SELECT u.name, c.title, e.progress_percentage || '%' as progress, e.completion_status
            FROM enrollments e
            JOIN users u ON e.user_id = u.id
            JOIN courses c ON e.course_id = c.id
        );
        console.table(enrollments.rows);
        
        await pool.end();
    } catch (err) {
        console.error('Error:', err.message);
    }
}

viewData();
