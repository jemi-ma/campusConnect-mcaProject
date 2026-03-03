# Admin Panel Documentation

## Overview
This document describes the comprehensive admin panel functionality added to the CampusConnect platform, including user management, task management, admin management, reporting, and platform controls.

## Admin Credentials
**Initial Admin Account:**
- Email: `admin@campus.edu`
- Password: `Admin@123`

⚠️ **Important:** Change the default password after first login for security reasons.

## Features Implemented

### 1. Admin Dashboard (`/admin/dashboard`)
A centralized dashboard showing:
- **Statistics Cards:**
  - Total Active Users
  - Total Students, Faculty, and Admins
  - Total Tasks (active, completed, rejected)
  - Pending Approvals Count
  - Recent System Activities
- **Quick Action Links:**
  - User Management
  - Faculty Management
  - Task Management
  - Contributions Management
  - Activity Logs
  - Admin Management
  - Reports
  - Settings
- **Recent Activity Feed**
- **System Health Status**

### 2. User Management (`/admin/users`)
Complete user administration:
- View all registered users (students & faculty)
- Search, filter, and sort users
- Activate / deactivate users
- Approve or reject faculty accounts
- View user basic profile details
- Delete or restore users
- Bulk user operations

### 3. Faculty Management (`/admin/faculty`)
Faculty account approval system:
- View pending faculty registrations
- Approve faculty accounts
- Reject faculty applications
- View approved faculty members
- Manage faculty account status

### 4. Task Management (`/admin/tasks`)
Comprehensive task oversight:
- View all tasks created by faculty
- Approve or reject tasks
- Edit or delete tasks
- Monitor task status and participation
- Filter by status (open, in-progress, completed, rejected, archived)
- Search tasks by title or description

### 5. Admin Management (`/admin/managers`) - NEW
Administrator account management:
- **View Admins:** See all administrator accounts
- **Create Admins:** Add new administrator users
- **Delete Admins:** Remove administrator accounts
- **Account Status:** Activate/deactivate admin accounts
- **Security Guidelines:** Built-in best practices

#### Admin Creation Form Fields:
- Full Name (required)
- Email Address (required, must be unique)
- Password (required, minimum 8 characters)

### 6. Reports & Analytics (`/admin/reports`) - NEW
Platform analytics and reporting:
- Daily user registration trends
- Task creation patterns
- Total activity logs
- Date range filtering
- Visual trend analysis

### 7. Platform Settings (`/admin/settings`) - NEW
System configuration and controls:
- **System Settings:**
  - Max task limits per user
  - Max daily tasks
  - Task approval requirements
  - Reward multipliers
  - Maintenance mode
- **Task Categories:**
  - Manage task categories
  - Add new categories
  - Delete existing categories

### 8. Contributions Management (`/admin/contributions`)
Contribution tracking and management:
- View all student contributions
- Approve/reject contributions
- Award points for verified contributions
- View contribution leaderboard
- Manage badge system

### 9. Activity Logs (`/admin/activity-logs`)
Audit trail and monitoring:
- Detailed activity logging
- Filter by action type
- Filter by user
- Date range filtering
- Pagination support
- Export capability
- Track admin actions

## Backend API Endpoints

### Admin Routes (`/api/admin/*`)

#### Statistics
```
GET /api/admin/stats - Basic dashboard statistics
GET /api/admin/advanced-stats - Detailed analytics
```

#### User Management
```
GET /api/admin/users - Get all users
PUT /api/admin/users/:id/status - Update user status
PUT /api/admin/users/:id/restore - Restore user
DELETE /api/admin/users/:id - Delete user
```

#### Faculty Management
```
GET /api/admin/faculty/pending - Get pending faculty
POST /api/admin/faculty/:id/approve - Approve faculty
POST /api/admin/faculty/:id/reject - Reject faculty
DELETE /api/admin/faculty/:id - Delete faculty
```

#### Task Management
```
GET /api/admin/tasks - Get all tasks with filtering and pagination
PUT /api/admin/tasks/:id/status - Update task status
DELETE /api/admin/tasks/:id - Delete task
```

#### Activity Logs
```
GET /api/admin/activity-logs - Get activity logs with filtering
Query parameters: page, limit, actionType, userId, startDate, endDate
```

#### Admin Management
```
GET /api/admin/admins - Get all administrators
POST /api/admin/admins - Create new administrator
PUT /api/admin/admins/:id - Update administrator
DELETE /api/admin/admins/:id - Delete administrator
POST /api/admin/admins/:id/reset-password - Reset admin password
```

#### Platform Settings
```
GET /api/admin/settings - Get system settings
PUT /api/admin/settings - Update system settings
GET /api/admin/categories - Get task categories
```

#### Reports
```
GET /api/admin/reports - Get platform reports
Query parameters: startDate, endDate
```

## Security Measures

### Authentication & Authorization
- All admin routes require `admin` role
- Token-based authentication
- Role-based access control (RBAC)

### Data Protection
- Password hashing with bcrypt (12 salt rounds)
- Sensitive data filtering (password hashes excluded from responses)
- Input validation and sanitization

### Operational Security
- Self-account protection (cannot delete own admin account)
- Unique email enforcement for admins
- Comprehensive error handling
- Activity logging for admin actions

## Frontend Components

### New Components Created:
1. **AdminManagementPage.jsx** - Complete admin management interface
2. **AdminReportsPage.jsx** - Platform analytics and reporting
3. **AdminSettingsPage.jsx** - System configuration and controls
4. **Enhanced AdminDashboardPage.jsx** - Added all admin management links

### Updated Components:
1. **App.jsx** - Added imports and routes for new admin pages

### Frontend Routes Added:
- `/admin/managers` - Admin management interface
- `/admin/reports` - Platform reports and analytics
- `/admin/settings` - System configuration

## Database Models Used

### User Model
- Role-based filtering (`role: 'admin'`)
- Status management (`isActive`, `isApproved`)
- Password security (`passwordHash`)

### ActivityLog Model
- Comprehensive action tracking
- User association
- Timestamp management

### Task Model
- Status tracking (open, in-progress, completed, rejected, archived)
- Faculty assignment
- Reward points management

## Deployment Instructions

### 1. Create Initial Admin
Run the setup script to create the first administrator:
```bash
cd backend
node scripts/createInitialAdmin.js
```

### 2. Start Services
```bash
# Backend
cd backend
npm run dev

# Frontend (separate terminal)
cd frontend
npm run dev
```

### 3. Access Admin Panel
1. Navigate to the login page
2. Use admin credentials: `admin@campus.edu` / `Admin@123`
3. You'll be redirected to the admin dashboard
4. Access all features through the dashboard quick links

## Best Practices

### Admin Account Management
- Create separate admin accounts for different team members
- Regularly review and clean up unused admin accounts
- Use strong, unique passwords for each admin
- Enable two-factor authentication when available

### Security Recommendations
- Change default passwords immediately
- Regular security audits
- Monitor admin activity logs
- Limit admin privileges to authorized personnel only
- Regular database backups

### Maintenance
- Keep software dependencies updated
- Monitor system performance
- Review activity logs regularly
- Test backup and recovery procedures

## Troubleshooting

### Common Issues:
1. **Cannot create admin:** Check if email already exists
2. **Permission denied:** Ensure logged in as admin user
3. **Server errors:** Check MongoDB connection and logs
4. **Frontend not loading:** Verify both backend and frontend are running
5. **Report generation:** Ensure dates are properly formatted

### Debug Steps:
1. Check browser console for errors
2. Verify API endpoints are accessible
3. Confirm admin credentials are correct
4. Review server logs for detailed error messages
5. Test API calls individually with tools like Postman

## Future Enhancements

Planned improvements:
- Two-factor authentication
- Admin permission levels (super-admin, moderator)
- Bulk operations for users and tasks
- Advanced reporting with export capabilities
- Integration with external auth providers
- Audit trail with detailed admin action logs

---

**Note:** This admin panel provides comprehensive management capabilities for the CampusConnect platform. Always follow security best practices and regularly update credentials.