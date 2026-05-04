-- Create favourite_courses table
CREATE TABLE IF NOT EXISTS favourite_courses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id)
);

-- Create course_feedback table
CREATE TABLE IF NOT EXISTS course_feedback (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
    reaction VARCHAR(20) CHECK (reaction IN ('dislike', 'like', 'love')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id)
);

-- Create progress_tracking table
CREATE TABLE IF NOT EXISTS progress_tracking (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
    progress_percentage INTEGER DEFAULT 0,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_favourite_user ON favourite_courses(user_id);
CREATE INDEX IF NOT EXISTS idx_feedback_user ON course_feedback(user_id, course_id);

-- Insert sample courses
INSERT INTO courses (id, title, description) VALUES 
(1, 'Full Stack Web Development', 'Learn React, Node.js, Express, MongoDB - Complete full stack development'),
(2, 'Data Science Fundamentals', 'Python, Pandas, NumPy, Machine Learning basics'),
(3, 'Digital Marketing Mastery', 'SEO, Social Media, Google Ads, Content Strategy')
ON CONFLICT (id) DO NOTHING;

-- Insert modules for each course
DO C:\Users\asus\Documents\leapfrog-connect
DECLARE
    course_record RECORD;
    i INTEGER;
BEGIN
    FOR course_record IN SELECT id FROM courses LOOP
        FOR i IN 1..10 LOOP
            INSERT INTO modules (course_id, title, content, module_order)
            VALUES (
                course_record.id,
                CASE i
                    WHEN 1 THEN 'Module 1: Introduction & Setup'
                    WHEN 2 THEN 'Module 2: Core Concepts'
                    WHEN 3 THEN 'Module 3: Hands-on Practice'
                    WHEN 4 THEN 'Module 4: Advanced Topics'
                    WHEN 5 THEN 'Module 5: Real World Applications'
                    WHEN 6 THEN 'Module 6: Best Practices'
                    WHEN 7 THEN 'Module 7: Case Studies'
                    WHEN 8 THEN 'Module 8: Expert Insights'
                    WHEN 9 THEN 'Module 9: Mastery Level'
                    WHEN 10 THEN 'Module 10: Final Assessment & Certification'
                END,
                CASE i
                    WHEN 1 THEN 'Welcome! Learn the fundamentals and set up your environment.'
                    WHEN 2 THEN 'Deep dive into core concepts with examples.'
                    WHEN 3 THEN 'Practice with real exercises and projects.'
                    WHEN 4 THEN 'Learn advanced techniques and optimization.'
                    WHEN 5 THEN 'Apply knowledge to real-world scenarios.'
                    WHEN 6 THEN 'Learn industry best practices.'
                    WHEN 7 THEN 'Review real-world case studies.'
                    WHEN 8 THEN 'Get expert insights and tips.'
                    WHEN 9 THEN 'Master-level challenges.'
                    WHEN 10 THEN 'Complete final assessment and earn certificate!'
                END,
                i-1
            ) ON CONFLICT DO NOTHING;
        END LOOP;
    END LOOP;
END C:\Users\asus\Documents\leapfrog-connect;
