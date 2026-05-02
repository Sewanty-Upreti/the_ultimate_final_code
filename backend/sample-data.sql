-- Insert admin user (password: admin123)
INSERT INTO users (email, password, name, role_id) VALUES 
('admin@leapfrog.com', '$2a$10$rZ9GqZqZqZqZqZqZqZqZqZ', 'Admin User', (SELECT id FROM roles WHERE name = 'admin'));

-- Insert company users (password: company123)
INSERT INTO users (email, password, name, role_id) VALUES 
('techcorp@example.com', '$2a$10$rZ9GqZqZqZqZqZqZqZqZqZ', 'TechCorp Nepal', (SELECT id FROM roles WHERE name = 'company')),
('innovatesolutions@example.com', '$2a$10$rZ9GqZqZqZqZqZqZqZqZqZ', 'Innovate Solutions', (SELECT id FROM roles WHERE name = 'company'));

-- Insert student users (password: student123)
INSERT INTO users (email, password, name, role_id) VALUES 
('ram.shrestha@example.com', '$2a$10$rZ9GqZqZqZqZqZqZqZqZqZ', 'Ram Shrestha', (SELECT id FROM roles WHERE name = 'student')),
('sita.gurung@example.com', '$2a$10$rZ9GqZqZqZqZqZqZqZqZqZ', 'Sita Gurung', (SELECT id FROM roles WHERE name = 'student')),
('hari.basnet@example.com', '$2a$10$rZ9GqZqZqZqZqZqZqZqZqZ', 'Hari Basnet', (SELECT id FROM roles WHERE name = 'student'));

-- Insert courses
INSERT INTO courses (title, description) VALUES 
('Full Stack Web Development', 'Learn MERN stack from scratch. Build modern web applications using MongoDB, Express.js, React, and Node.js.'),
('Data Science Fundamentals', 'Master Python, pandas, numpy, and machine learning basics. Perfect for aspiring data scientists.'),
('Digital Marketing Mastery', 'Learn SEO, social media marketing, Google Analytics, and content strategy.');

-- Insert modules for Full Stack Course (id=1)
INSERT INTO modules (course_id, title, content, module_order) VALUES 
(1, 'JavaScript Fundamentals', 'Learn variables, functions, arrays, objects, and ES6+ features. Practice with interactive examples.', 0),
(1, 'React.js Basics', 'Understanding components, props, state, hooks. Build your first React application.', 1),
(1, 'Node.js & Express', 'Create REST APIs, handle requests, connect to databases. Master backend development.', 2);

-- Insert modules for Data Science Course (id=2)
INSERT INTO modules (course_id, title, content, module_order) VALUES 
(2, 'Python Programming', 'Learn Python syntax, data structures, and libraries. Perfect for data analysis.', 0),
(2, 'Data Analysis with Pandas', 'Master data manipulation, cleaning, and aggregation using pandas library.', 1),
(2, 'Machine Learning Intro', 'Understanding supervised and unsupervised learning. Build your first ML model.', 2);

-- Insert modules for Digital Marketing Course (id=3)
INSERT INTO modules (course_id, title, content, module_order) VALUES 
(3, 'SEO Fundamentals', 'Learn on-page and off-page SEO, keyword research, and ranking factors.', 0),
(3, 'Social Media Marketing', 'Strategies for Facebook, Instagram, LinkedIn. Creating engaging content.', 1),
(3, 'Google Analytics', 'Track website traffic, user behavior, and conversions. Set up goals and funnels.', 2);

-- Insert candidate profiles
INSERT INTO candidates (user_id, skills, experience, education) VALUES 
((SELECT id FROM users WHERE email = 'ram.shrestha@example.com'), 
 '[{"name":"JavaScript","level":"intermediate","date":"2024-01-15"},{"name":"React","level":"beginner","date":"2024-01-20"}]',
 '2 years freelance web development. Built 5+ client websites.',
 'Bachelor in Computer Science - Tribhuvan University'),
((SELECT id FROM users WHERE email = 'sita.gurung@example.com'),
 '[{"name":"Python","level":"intermediate","date":"2024-01-10"},{"name":"Data Analysis","level":"beginner","date":"2024-01-15"}]',
 'Data analyst intern at Nepal Bank. Worked on customer data analysis.',
 'Master in Data Science - Kathmandu University'),
((SELECT id FROM users WHERE email = 'hari.basnet@example.com'),
 '[{"name":"SEO","level":"intermediate","date":"2024-01-05"},{"name":"Content Writing","level":"advanced","date":"2024-01-08"}]',
 'Digital marketing specialist with 3 years experience. Managed social media for 10+ brands.',
 'Bachelor in Business Administration - Pokhara University');

-- Insert jobs
INSERT INTO jobs (company_id, title, description, required_skills, status) VALUES 
((SELECT id FROM users WHERE email = 'techcorp@example.com'), 
 'Frontend Developer', 
 'Looking for a frontend developer proficient in React.js and modern JavaScript. You will be building responsive web applications.',
 '[{"name":"JavaScript","level":"intermediate"},{"name":"React","level":"intermediate"}]',
 'active'),
((SELECT id FROM users WHERE email = 'techcorp@example.com'),
 'Full Stack Developer',
 'Seeking experienced full stack developer with MERN stack expertise. Immediate joining preferred.',
 '[{"name":"JavaScript","level":"advanced"},{"name":"React","level":"intermediate"},{"name":"Node.js","level":"intermediate"}]',
 'active'),
((SELECT id FROM users WHERE email = 'innovatesolutions@example.com'),
 'Data Analyst',
 'Join our data team to analyze business metrics and create actionable insights. SQL and Python required.',
 '[{"name":"Python","level":"intermediate"},{"name":"Data Analysis","level":"beginner"}]',
 'active');

-- Insert enrollments
INSERT INTO enrollments (user_id, course_id, progress_percentage, completion_status) VALUES 
((SELECT id FROM users WHERE email = 'ram.shrestha@example.com'), 1, 65, 'in_progress'),
((SELECT id FROM users WHERE email = 'sita.gurung@example.com'), 2, 40, 'in_progress'),
((SELECT id FROM users WHERE email = 'hari.basnet@example.com'), 3, 80, 'in_progress');

-- Insert applications and pipeline
DO $$
DECLARE
    candidate1_id INTEGER;
    candidate2_id INTEGER;
    job1_id INTEGER;
    job2_id INTEGER;
    app1_id INTEGER;
    app2_id INTEGER;
BEGIN
    SELECT id INTO candidate1_id FROM candidates WHERE user_id = (SELECT id FROM users WHERE email = 'ram.shrestha@example.com');
    SELECT id INTO candidate2_id FROM candidates WHERE user_id = (SELECT id FROM users WHERE email = 'sita.gurung@example.com');
    SELECT id INTO job1_id FROM jobs WHERE title = 'Frontend Developer';
    SELECT id INTO job2_id FROM jobs WHERE title = 'Data Analyst';
    
    INSERT INTO applications (candidate_id, job_id) VALUES (candidate1_id, job1_id) RETURNING id INTO app1_id;
    INSERT INTO pipeline_stages (application_id, stage) VALUES (app1_id, 'applied');
    
    INSERT INTO applications (candidate_id, job_id) VALUES (candidate2_id, job2_id) RETURNING id INTO app2_id;
    INSERT INTO pipeline_stages (application_id, stage) VALUES (app2_id, 'applied');
END $$;