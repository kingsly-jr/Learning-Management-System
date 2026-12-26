-- LearnSphere LMS Baseline Schema (Flyway V1)
-- Matches JPA entities for spring.jpa.hibernate.ddl-auto=validate

CREATE TABLE IF NOT EXISTS roles (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS admin_users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    thumbnail_url TEXT,
    role_id BIGINT NOT NULL REFERENCES roles(id),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS instructors (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    thumbnail_url TEXT,
    role_id BIGINT NOT NULL REFERENCES roles(id),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    full_name VARCHAR(255),
    phone_number VARCHAR(255),
    professional_title VARCHAR(255),
    experience_years VARCHAR(255),
    highest_qualification VARCHAR(255),
    skills TEXT,
    portfolio_url TEXT,
    government_id VARCHAR(255),
    resume_url TEXT,
    interested_categories VARCHAR(255),
    bio TEXT,
    preferred_language VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS students (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    thumbnail_url TEXT,
    role_id BIGINT NOT NULL REFERENCES roles(id),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    full_name VARCHAR(255),
    phone_number VARCHAR(255),
    date_of_birth VARCHAR(255),
    gender VARCHAR(255),
    highest_qualification VARCHAR(255),
    college VARCHAR(255),
    course VARCHAR(255),
    department VARCHAR(255),
    bio TEXT,
    preferred_language VARCHAR(255),
    areas_of_interest VARCHAR(255),
    xp BIGINT NOT NULL DEFAULT 0,
    current_streak INTEGER NOT NULL DEFAULT 0,
    learning_hours DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    last_active_date DATE
);

CREATE TABLE IF NOT EXISTS categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description VARCHAR(500),
    thumbnail_url TEXT
);

CREATE TABLE IF NOT EXISTS courses (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    subtitle VARCHAR(255),
    description TEXT,
    price DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    thumbnail_url TEXT,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    review_status VARCHAR(255) NOT NULL DEFAULT 'DRAFT',
    instructor_id BIGINT REFERENCES instructors(id),
    category_id BIGINT NOT NULL REFERENCES categories(id),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS lessons (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    video_url TEXT,
    duration INTEGER,
    sequence_order INTEGER NOT NULL DEFAULT 0,
    course_id BIGINT NOT NULL REFERENCES courses(id)
);

CREATE TABLE IF NOT EXISTS quizzes (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    lesson_id BIGINT NOT NULL REFERENCES lessons(id)
);

CREATE TABLE IF NOT EXISTS questions (
    id BIGSERIAL PRIMARY KEY,
    quiz_id BIGINT NOT NULL REFERENCES quizzes(id),
    text TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS options (
    id BIGSERIAL PRIMARY KEY,
    question_id BIGINT NOT NULL REFERENCES questions(id),
    text VARCHAR(255) NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id),
    quiz_id BIGINT NOT NULL REFERENCES quizzes(id),
    score INTEGER NOT NULL,
    passed BOOLEAN NOT NULL DEFAULT FALSE,
    attempted_at TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS assignments (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    instructions TEXT,
    objective TEXT,
    submission_requirements TEXT,
    evaluation_criteria TEXT,
    expected_learning_outcome TEXT,
    max_score INTEGER,
    file_url TEXT,
    due_date TIMESTAMP,
    lesson_id BIGINT NOT NULL REFERENCES lessons(id)
);

CREATE TABLE IF NOT EXISTS assignment_submissions (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id),
    assignment_id BIGINT NOT NULL REFERENCES assignments(id),
    submission_url TEXT NOT NULL,
    grade DOUBLE PRECISION,
    feedback TEXT,
    submitted_at TIMESTAMP NOT NULL,
    graded_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS enrollments (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id),
    course_id BIGINT NOT NULL REFERENCES courses(id),
    enrolled_at TIMESTAMP NOT NULL,
    progress_percentage DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    certificate_generated BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMP,
    CONSTRAINT uk_enrollments_student_course UNIQUE (student_id, course_id)
);

CREATE TABLE IF NOT EXISTS enrollment_completed_lessons (
    enrollment_id BIGINT NOT NULL REFERENCES enrollments(id),
    lesson_id BIGINT
);

CREATE TABLE IF NOT EXISTS certificates (
    id BIGSERIAL PRIMARY KEY,
    enrollment_id BIGINT NOT NULL REFERENCES enrollments(id),
    student_id BIGINT NOT NULL REFERENCES students(id),
    course_id BIGINT NOT NULL REFERENCES courses(id),
    issue_date TIMESTAMP NOT NULL,
    certificate_code VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS transactions (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id),
    course_id BIGINT NOT NULL REFERENCES courses(id),
    razorpay_order_id VARCHAR(255),
    razorpay_payment_id VARCHAR(255),
    amount DOUBLE PRECISION NOT NULL,
    status VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    instructor_id BIGINT,
    gst_percentage DOUBLE PRECISION DEFAULT 18.0,
    gst_amount DOUBLE PRECISION,
    net_revenue DOUBLE PRECISION,
    admin_percentage DOUBLE PRECISION DEFAULT 80.0,
    admin_earnings DOUBLE PRECISION,
    instructor_percentage DOUBLE PRECISION DEFAULT 20.0,
    instructor_earnings DOUBLE PRECISION,
    payment_method VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS live_classes (
    id BIGSERIAL PRIMARY KEY,
    course_id BIGINT NOT NULL REFERENCES courses(id),
    instructor_id BIGINT NOT NULL REFERENCES instructors(id),
    title VARCHAR(255) NOT NULL,
    scheduled_at TIMESTAMP NOT NULL,
    end_time TIMESTAMP,
    zoom_link VARCHAR(255),
    created_at TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS course_reviews (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id),
    course_id BIGINT NOT NULL REFERENCES courses(id),
    rating INTEGER NOT NULL,
    comment TEXT,
    created_at TIMESTAMP NOT NULL,
    CONSTRAINT uk_course_reviews_student_course UNIQUE (student_id, course_id)
);

CREATE TABLE IF NOT EXISTS discussion_threads (
    id BIGSERIAL PRIMARY KEY,
    course_id BIGINT NOT NULL REFERENCES courses(id),
    lesson_id BIGINT REFERENCES lessons(id),
    author_username VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS discussion_replies (
    id BIGSERIAL PRIMARY KEY,
    thread_id BIGINT NOT NULL REFERENCES discussion_threads(id),
    author_username VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    is_instructor_response BOOLEAN,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS announcements (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    target_audience VARCHAR(255) NOT NULL,
    sender_username VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS feedbacks (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    user_role VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    admin_reply TEXT,
    created_at TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS notifications (
    id BIGSERIAL PRIMARY KEY,
    message VARCHAR(255) NOT NULL,
    recipient_username VARCHAR(255) NOT NULL,
    sender_username VARCHAR(255),
    course_id BIGINT,
    created_at TIMESTAMP NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    type VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS activity_logs (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id),
    action_type VARCHAR(255) NOT NULL,
    description VARCHAR(255) NOT NULL,
    timestamp TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_activity_logs (
    id BIGSERIAL PRIMARY KEY,
    action_type VARCHAR(255) NOT NULL,
    description VARCHAR(255) NOT NULL,
    actor_username VARCHAR(255),
    target_type VARCHAR(255),
    target_id BIGINT,
    created_at TIMESTAMP NOT NULL
);
