const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'leapfrog_connect',
    user: 'postgres',
    password: 'postgres',
});

async function addCourseContent() {
    try {
        await pool.connect();
        
        // Update Full Stack Course (id=1) with more details
        await pool.query(\
            UPDATE courses SET description = 
            'Master Full Stack Development with MERN. This comprehensive course covers:
            
            ✅ JavaScript ES6+ Fundamentals
            ✅ React.js with Hooks & Redux
            ✅ Node.js & Express Backend
            ✅ MongoDB Database
            ✅ REST APIs & GraphQL
            ✅ Deployment & DevOps Basics
            ✅ 5 Real-world Projects
            
            Duration: 12 weeks | Level: Intermediate | Certificate: Yes'
            WHERE id = 1
        \);
        
        // Update Data Science Course (id=2)
        await pool.query(\
            UPDATE courses SET description = 
            'Become a Data Scientist with Python. Learn:
            
            ✅ Python Programming
            ✅ NumPy & Pandas
            ✅ Data Visualization with Matplotlib
            ✅ Statistical Analysis
            ✅ Machine Learning Algorithms
            ✅ Deep Learning Basics
            ✅ 3 Capstone Projects
            
            Duration: 10 weeks | Level: Beginner to Advanced | Certificate: Yes'
            WHERE id = 2
        \);
        
        // Update Digital Marketing Course (id=3)
        await pool.query(\
            UPDATE courses SET description = 
            'Master Digital Marketing. Learn:
            
            ✅ SEO (Search Engine Optimization)
            ✅ Social Media Marketing (Facebook, Instagram, LinkedIn)
            ✅ Google Ads & Analytics
            ✅ Content Marketing Strategy
            ✅ Email Marketing
            ✅ E-commerce Marketing
            ✅ 2 Live Projects
            
            Duration: 8 weeks | Level: Beginner | Certificate: Yes'
            WHERE id = 3
        \);
        
        // Add more modules for Full Stack Course
        await pool.query(\
            INSERT INTO modules (course_id, title, content, module_order) VALUES 
            (1, 'Week 1: JavaScript Deep Dive', 'Learn modern JavaScript: arrow functions, destructuring, spread operator, promises, async/await. Complete 10 exercises.', 3),
            (1, 'Week 2: React Fundamentals', 'Components, props, state, hooks, useEffect, conditional rendering, lists and keys. Build a todo app.', 4),
            (1, 'Week 3: Advanced React', 'Context API, Redux, routing with React Router, forms, authentication. Build an e-commerce cart.', 5),
            (1, 'Week 4: Node.js Basics', 'Node.js runtime, NPM, modules, file system, events, HTTP module. Create a simple server.', 6),
            (1, 'Week 5: Express Framework', 'Express.js, routing, middleware, error handling, templates. Build a REST API.', 7),
            (1, 'Week 6: Database Integration', 'MongoDB with Mongoose, PostgreSQL with Sequelize, data modeling. Build a blog API.', 8),
            (1, 'Week 7: Authentication & Security', 'JWT, bcrypt, OAuth, sessions, CORS, helmet, rate limiting. Secure your app.', 9),
            (1, 'Week 8: Frontend-Backend Integration', 'Connect React with Node, API calls with Axios, environment variables. Full stack app.', 10),
            (1, 'Week 9: Testing & Debugging', 'Unit tests with Jest, integration tests, debugging tools, error handling.', 11),
            (1, 'Week 10: Deployment', 'Deploy to Vercel/Netlify, Heroku/Railway, environment setup, CI/CD basics.', 12),
            (1, 'Week 11: Final Project Part 1', 'Build a full stack application: planning, design, implementation.', 13),
            (1, 'Week 12: Final Project Part 2', 'Complete project, documentation, presentation, portfolio ready.', 14)
            ON CONFLICT DO NOTHING
        \);
        
        // Add more modules for Data Science Course
        await pool.query(\
            INSERT INTO modules (course_id, title, content, module_order) VALUES 
            (2, 'Week 1: Python for Data Science', 'Python basics: variables, loops, functions, list comprehensions, lambda functions. 15 exercises.', 3),
            (2, 'Week 2: NumPy Fundamentals', 'Arrays, mathematical operations, broadcasting, indexing, linear algebra. Data manipulation.', 4),
            (2, 'Week 3: Pandas Series & DataFrame', 'Data structures, reading/writing data, data cleaning, filtering, grouping. Real datasets.', 5),
            (2, 'Week 4: Data Visualization', 'Matplotlib, Seaborn, Plotly: line plots, bar charts, histograms, scatter plots, heatmaps.', 6),
            (2, 'Week 5: Exploratory Data Analysis', 'Statistical summaries, correlation, outlier detection, feature engineering. Case study.', 7),
            (2, 'Week 6: Introduction to Machine Learning', 'Supervised vs unsupervised, train-test split, evaluation metrics. First ML model.', 8),
            (2, 'Week 7: Regression Algorithms', 'Linear regression, polynomial regression, regularization. Predict housing prices.', 9),
            (2, 'Week 8: Classification Algorithms', 'Logistic regression, decision trees, random forest, SVM. Customer churn prediction.', 10),
            (2, 'Week 9: Clustering & Dimensionality', 'K-means, hierarchical clustering, PCA. Customer segmentation project.', 11),
            (2, 'Week 10: Capstone Project', 'End-to-end data science project: data collection, cleaning, analysis, modeling, presentation.', 12)
            ON CONFLICT DO NOTHING
        \);
        
        // Add more modules for Digital Marketing Course
        await pool.query(\
            INSERT INTO modules (course_id, title, content, module_order) VALUES 
            (3, 'Module 4: Advanced SEO Strategies', 'Technical SEO, site structure, schema markup, local SEO, voice search optimization.', 3),
            (3, 'Module 5: Facebook & Instagram Marketing', 'Ad creation, targeting, retargeting, lookalike audiences, analytics. Run live ads.', 4),
            (3, 'Module 6: LinkedIn & Twitter Marketing', 'B2B marketing, content strategy, engagement tactics, lead generation.', 5),
            (3, 'Module 7: Google Ads Mastery', 'Search ads, display ads, shopping ads, video ads, PPC strategies, bid management.', 6),
            (3, 'Module 8: Content Marketing', 'Blog posts, videos, infographics, podcasts, content calendar, distribution channels.', 7),
            (3, 'Module 9: Email Marketing', 'Email lists, segmentation, automation, A/B testing, newsletters, analytics.', 8),
            (3, 'Module 10: Analytics & Reporting', 'Google Analytics 4, goals, funnels, attribution, custom dashboards, data driven decisions.', 9),
            (3, 'Module 11: Growth Hacking', 'Viral loops, referral programs, conversion rate optimization, landing page design.', 10),
            (3, 'Module 12: Final Campaign Project', 'Create a complete digital marketing campaign: strategy, execution, analysis, presentation.', 11)
            ON CONFLICT DO NOTHING
        \);
        
        console.log('✅ Course content added successfully!');
        console.log('');
        console.log('📚 Available Courses with Modules:');
        console.log('1. Full Stack Web Development - 14 modules');
        console.log('2. Data Science Fundamentals - 10 modules');
        console.log('3. Digital Marketing Mastery - 11 modules');
        
        // Count modules
        const modulesCount = await pool.query('SELECT course_id, COUNT(*) as count FROM modules GROUP BY course_id');
        modulesCount.rows.forEach(row => {
            console.log(   Course :  modules);
        });
        
        await pool.end();
    } catch (error) {
        console.error('Error:', error.message);
    }
}

addCourseContent();
