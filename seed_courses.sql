-- Insert courses
INSERT INTO courses (title, description) VALUES 
('Full Stack Web Development - Complete Bootcamp', 'Master MERN stack with 10 comprehensive modules. Learn React, Node.js, Express, MongoDB and become a full stack developer.'),
('Data Science & Machine Learning Mastery', 'Complete data science course with 10 modules. Learn Python, pandas, numpy, scikit-learn, and build real ML models.'),
('Digital Marketing Certification', '10-module digital marketing certification covering SEO, Social Media, Google Ads, Analytics, and Content Strategy.')
ON CONFLICT (id) DO NOTHING;

-- Insert 10 modules for each course
DO \$\$
DECLARE
    course_record RECORD;
    i INTEGER;
BEGIN
    FOR course_record IN SELECT id FROM courses LOOP
        FOR i IN 1..10 LOOP
            INSERT INTO modules (course_id, title, content, module_order)
            VALUES (
                course_record.id, 
                'Module ' || i || ': ' || CASE i
                    WHEN 1 THEN 'Introduction & Fundamentals'
                    WHEN 2 THEN 'Core Concepts & Theory'
                    WHEN 3 THEN 'Hands-on Practice'
                    WHEN 4 THEN 'Advanced Techniques'
                    WHEN 5 THEN 'Real-world Applications'
                    WHEN 6 THEN 'Industry Best Practices'
                    WHEN 7 THEN 'Case Studies & Examples'
                    WHEN 8 THEN 'Expert Insights'
                    WHEN 9 THEN 'Mastery & Optimization'
                    WHEN 10 THEN 'Final Assessment & Certification'
                END,
                CASE i
                    WHEN 1 THEN 'Welcome to the course! Learn the fundamentals and set up your environment.'
                    WHEN 2 THEN 'Deep dive into core concepts with interactive examples.'
                    WHEN 3 THEN 'Hands-on practice with real exercises.'
                    WHEN 4 THEN 'Advanced techniques and optimization strategies.'
                    WHEN 5 THEN 'Apply knowledge to real-world scenarios.'
                    WHEN 6 THEN 'Learn industry best practices and standards.'
                    WHEN 7 THEN 'Review case studies and real examples.'
                    WHEN 8 THEN 'Expert tips and advanced insights.'
                    WHEN 9 THEN 'Master-level content and challenges.'
                    WHEN 10 THEN 'Final assessment and earn your certificate!'
                END,
                i-1
            ) ON CONFLICT DO NOTHING;
        END LOOP;
    END LOOP;
END \$\$;
