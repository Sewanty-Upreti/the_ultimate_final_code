-- Drop tables if they exist
DROP TABLE IF EXISTS interview_responses CASCADE;
DROP TABLE IF EXISTS course_feedback CASCADE;
DROP TABLE IF EXISTS favourite_courses CASCADE;
DROP TABLE IF EXISTS interviews CASCADE;
DROP TABLE IF EXISTS pipeline_stages CASCADE;
DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS jobs CASCADE;
DROP TABLE IF EXISTS candidates CASCADE;
DROP TABLE IF EXISTS enrollments CASCADE;
DROP TABLE IF EXISTS modules CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS roles CASCADE;

-- Create roles table
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- Create users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role_id INTEGER NOT NULL REFERENCES roles(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create courses table
CREATE TABLE courses (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create modules table (10 modules per course)
CREATE TABLE modules (
    id SERIAL PRIMARY KEY,
    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    module_order INTEGER NOT NULL
);

-- Create enrollments table with progress tracking
CREATE TABLE enrollments (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    progress_percentage INTEGER DEFAULT 0,
    last_module INTEGER REFERENCES modules(id),
    completion_status VARCHAR(20) DEFAULT 'in_progress',
    certificate_url TEXT,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    UNIQUE(user_id, course_id)
);

-- Create favourite courses table
CREATE TABLE favourite_courses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id)
);

-- Create course feedback table (reaction-based)
CREATE TABLE course_feedback (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    reaction VARCHAR(20) CHECK (reaction IN ('dislike', 'like', 'love')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id)
);

-- Create candidates table
CREATE TABLE candidates (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    skills JSONB DEFAULT '[]',
    experience TEXT,
    education TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create jobs table
CREATE TABLE jobs (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    required_skills JSONB NOT NULL DEFAULT '[]',
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create applications table
CREATE TABLE applications (
    id SERIAL PRIMARY KEY,
    candidate_id INTEGER NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    job_id INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(candidate_id, job_id)
);

-- Create pipeline_stages table
CREATE TABLE pipeline_stages (
    id SERIAL PRIMARY KEY,
    application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    stage VARCHAR(50) NOT NULL CHECK (stage IN ('applied', 'shortlisted', 'interview', 'selected', 'rejected')),
    notes TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create interviews table
CREATE TABLE interviews (
    id SERIAL PRIMARY KEY,
    application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    scheduled_at TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'scheduled',
    meeting_link TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create interview responses table
CREATE TABLE interview_responses (
    id SERIAL PRIMARY KEY,
    interview_id INTEGER NOT NULL REFERENCES interviews(id) ON DELETE CASCADE,
    student_response VARCHAR(20) CHECK (student_response IN ('accepted', 'rejected')),
    responded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create progress tracking table for charts
CREATE TABLE progress_tracking (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    progress_percentage INTEGER DEFAULT 0,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role_id ON users(role_id);
CREATE INDEX idx_enrollments_user_id ON enrollments(user_id);
CREATE INDEX idx_favourite_courses_user_id ON favourite_courses(user_id);
CREATE INDEX idx_course_feedback_user_course ON course_feedback(user_id, course_id);
CREATE INDEX idx_jobs_company_id ON jobs(company_id);
CREATE INDEX idx_applications_candidate_id ON applications(candidate_id);
CREATE INDEX idx_pipeline_stages_application_id ON pipeline_stages(application_id);

-- Insert roles
INSERT INTO roles (name) VALUES ('student'), ('admin'), ('company');

-- Insert default admin (password: Admin@123)
-- Admin is created via the setup script: node backend/setup-admin.js
-- Default credentials: admin@leapfrog.com / Admin@123

-- Insert sample courses with 10 modules each
INSERT INTO courses (title, description) VALUES 
('Full Stack Web Development', 'Master MERN stack with 10 comprehensive modules'),
('Data Science Fundamentals', 'Complete data science course with 10 modules'),
('Digital Marketing Mastery', '10-module digital marketing certification');

-- Function to generate 10 modules for a course
CREATE OR REPLACE FUNCTION generate_course_modules(course_id_param INTEGER) RETURNS VOID AS $$
DECLARE
    i INTEGER;
    module_titles TEXT[] := ARRAY[
        'Introduction to Course', 'Core Concepts', 'Advanced Techniques',
        'Practical Applications', 'Best Practices', 'Industry Standards',
        'Real-world Projects', 'Expert Insights', 'Mastery Level', 'Final Assessment'
    ];
    module_contents TEXT[] := ARRAY[
        'Welcome and course overview. Understanding the fundamentals.',
        'Deep dive into core concepts with practical examples.',
        'Advanced techniques and optimization strategies.',
        'Applying knowledge to real-world scenarios.',
        'Industry best practices and standards.',
        'Current industry standards and methodologies.',
        'Hands-on projects and case studies.',
        'Expert tips and advanced insights.',
        'Master-level content and challenges.',
        'Comprehensive final assessment and certification.'
    ];
BEGIN
    FOR i IN 1..10 LOOP
        INSERT INTO modules (course_id, title, content, module_order)
        VALUES (course_id_param, module_titles[i], module_contents[i], i-1);
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Generate modules for each course
SELECT generate_course_modules(1);
SELECT generate_course_modules(2);
SELECT generate_course_modules(3);