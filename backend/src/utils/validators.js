import { body, param, query } from 'express-validator';

export const authValidation = {
  register: [
    body('name')
      .trim()
      .notEmpty().withMessage('Name is required')
      .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
    body('email')
      .trim()
      .isEmail().withMessage('Valid email is required')
      .normalizeEmail()
      // Campus-only institutional email validation (example pattern: *@college.edu)
      .custom((value) => {
        const institutionalDomain = process.env.INSTITUTIONAL_EMAIL_DOMAIN || 'college.edu';
        if (!value.endsWith(`@${institutionalDomain}`)) {
          throw new Error(`Email must be from institutional domain (@${institutionalDomain})`);
        }
        return true;
      }),
    body('password')
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .withMessage('Password must contain uppercase, lowercase, number, and special character'),
    body('role')
      .isIn(['student', 'faculty']).withMessage('Role must be student or faculty')
      // Prevent admin registration via public API
      .custom((value) => {
        if (value === 'admin') {
          throw new Error('Admin registration not allowed');
        }
        return true;
      }),
    body('department')
      .trim()
      .notEmpty().withMessage('Department is required'),
    
    // Student-specific validation
    body('rollNumber')
      .if(body('role').equals('student'))
      .trim()
      .notEmpty().withMessage('Roll number is required for students'),
    body('course')
      .if(body('role').equals('student'))
      .trim()
      .notEmpty().withMessage('Course/Program is required for students')
      .isLength({ min: 2, max: 50 }).withMessage('Course must be between 2 and 50 characters'),
    
    // Faculty-specific validation
    body('facultyId')
      .if(body('role').equals('faculty'))
      .trim()
      .notEmpty().withMessage('Faculty ID is required for faculty')
      .isLength({ min: 3, max: 50 }).withMessage('Faculty ID must be between 3 and 50 characters'),
    
    // Reject fields that should not be included during registration
    body('skills').not().exists().withMessage('Skills should be added after registration'),
    body('interests').not().exists().withMessage('Interests should be added after registration'),
    body('bio').not().exists().withMessage('Bio should be added after registration'),
    body('cgpa').not().exists().withMessage('CGPA should be added after registration'),
    body('phoneNumber').not().exists().withMessage('Phone number should be added after registration')
  ],

  login: [
    body('email')
      .trim()
      .isEmail().withMessage('Valid email is required')
      .normalizeEmail(),
    body('password')
      .notEmpty().withMessage('Password is required')
  ]
};

export const taskValidation = {
  create: [
    body('title')
      .trim()
      .notEmpty().withMessage('Title is required')
      .isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
    body('description')
      .trim()
      .notEmpty().withMessage('Description is required')
      .isLength({ min: 20, max: 5000 }).withMessage('Description must be between 20 and 5000 characters'),
    body('deadline')
      .notEmpty().withMessage('Deadline is required')
      .isISO8601().withMessage('Invalid deadline date')
      .custom((value) => {
        if (new Date(value) <= new Date()) {
          throw new Error('Deadline must be in the future');
        }
        return true;
      }),
    body('rewardPoints')
      .notEmpty().withMessage('Reward points required')
      .isInt({ min: 1, max: 1000 }).withMessage('Reward points must be between 1 and 1000'),
    body('difficulty')
      .optional()
      .isIn(['easy', 'medium', 'hard']).withMessage('Invalid difficulty level'),
    body('requiredSkills')
      .optional()
      .isArray().withMessage('Required skills must be an array'),
    body('tags')
      .optional()
      .isArray().withMessage('Tags must be an array'),
    body('maxStudents')
      .optional()
      .isInt({ min: 1 }).withMessage('Max students must be at least 1')
  ],

  update: [
    body('title')
      .optional()
      .trim()
      .isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ min: 20, max: 5000 }).withMessage('Description must be between 20 and 5000 characters'),
    body('deadline')
      .optional()
      .isISO8601().withMessage('Invalid deadline date'),
    body('rewardPoints')
      .optional()
      .isInt({ min: 1, max: 1000 }).withMessage('Reward points must be between 1 and 1000'),
    body('difficulty')
      .optional()
      .isIn(['easy', 'medium', 'hard']).withMessage('Invalid difficulty level'),
    body('status')
      .optional()
      .isIn(['open', 'in_progress', 'completed', 'archived']).withMessage('Invalid status'),
    body('requiredSkills')
      .optional()
      .isArray().withMessage('Required skills must be an array'),
    body('tags')
      .optional()
      .isArray().withMessage('Tags must be an array')
  ],

  updateStatus: [
    body('status')
      .notEmpty().withMessage('Status is required')
      .isIn(['open', 'in_progress', 'completed', 'archived']).withMessage('Invalid status')
  ],

  idParam: [
    param('id')
      .isMongoId().withMessage('Invalid task ID')
  ]
};

export const applicationValidation = {
  apply: [
    body('proposal')
      .optional()
      .trim()
      .isLength({ max: 1000 }).withMessage('Proposal must not exceed 1000 characters')
  ],

  updateStatus: [
    body('status')
      .notEmpty().withMessage('Status is required')
      .isIn(['pending', 'accepted', 'rejected']).withMessage('Invalid status'),
    body('feedback')
      .optional()
      .trim()
      .isLength({ max: 500 }).withMessage('Feedback must not exceed 500 characters')
  ]
};

export const feedbackValidation = {
  create: [
    body('studentId')
      .notEmpty().withMessage('Student ID is required')
      .isMongoId().withMessage('Invalid student ID'),
    body('taskId')
      .notEmpty().withMessage('Task ID is required')
      .isMongoId().withMessage('Invalid task ID'),
    body('rating')
      .notEmpty().withMessage('Rating is required')
      .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment')
      .trim()
      .notEmpty().withMessage('Comment is required')
      .isLength({ min: 10, max: 1000 }).withMessage('Comment must be between 10 and 1000 characters')
  ]
};

export const userValidation = {
  update: [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
    body('bio')
      .optional()
      .trim()
      .isLength({ max: 500 }).withMessage('Bio must not exceed 500 characters'),
    body('professionalBio')
      .optional()
      .trim()
      .isLength({ max: 1000 }).withMessage('Professional bio must not exceed 1000 characters'),
    body('department')
      .optional()
      .trim(),
    body('phoneNumber')
      .optional()
      .matches(/^[0-9]{10}$/).withMessage('Phone number must be 10 digits'),
    body('cgpa')
      .optional()
      .isFloat({ min: 0, max: 10 }).withMessage('CGPA must be between 0 and 10'),
    body('skills')
      .optional()
      .isArray().withMessage('Skills must be an array'),
    body('interests')
      .optional()
      .isArray().withMessage('Interests must be an array'),
    body('year')
      .optional()
      .isIn(['1st', '2nd', '3rd', '4th']).withMessage('Invalid year'),
    body('github')
      .optional()
      .trim()
      .isURL().withMessage('GitHub must be a valid URL'),
    body('linkedin')
      .optional()
      .trim()
      .isURL().withMessage('LinkedIn must be a valid URL'),
    body('portfolio')
      .optional()
      .isArray().withMessage('Portfolio must be an array'),
    body('designation')
      .optional()
      .trim(),
    body('yearsOfExperience')
      .optional()
      .isInt({ min: 0 }).withMessage('Years of experience must be a positive number'),
    body('areasOfExpertise')
      .optional()
      .isArray().withMessage('Areas of expertise must be an array'),
    body('officeHours')
      .optional()
      .trim()
  ]
};

export const searchValidation = {
  query: [
    query('q')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 }).withMessage('Search query must be between 2 and 100 characters'),
    query('difficulty')
      .optional()
      .isIn(['easy', 'medium', 'hard']).withMessage('Invalid difficulty'),
    query('sort')
      .optional()
      .isIn(['recent', 'points', 'deadline', 'relevance']).withMessage('Invalid sort option'),
    query('page')
      .optional()
      .isInt({ min: 1 }).withMessage('Page must be at least 1'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
  ]
};
