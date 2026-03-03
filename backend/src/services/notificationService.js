import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';

export async function createNotification(userId, message, link = null) {
  try {
    const notification = await Notification.create({
      user: userId,
      message,
      link
    });
    return notification;
  } catch (err) {
    console.error('Error creating notification:', err);
  }
}

export async function createBulkNotifications(userIds, message, link = null) {
  try {
    const notifications = userIds.map((userId) => ({
      user: userId,
      message,
      link,
      isRead: false
    }));
    return await Notification.insertMany(notifications);
  } catch (err) {
    console.error('Error creating bulk notifications:', err);
  }
}

export async function notifyStudentsForNewTask(facultyId, taskId, taskTitle, requiredSkills = []) {
  try {
    let filter = { role: 'student' };
    
    if (requiredSkills.length > 0) {
      const skillNames = requiredSkills.map((s) => s.toLowerCase());
      filter = {
        role: 'student',
        'skills.name': { $in: skillNames }
      };
    }

    const students = await User.find(filter);
    const userIds = students.map((s) => s._id);

    const message = `New task: "${taskTitle}" - Check if it matches your skills!`;
    const link = `/tasks`;

    if (userIds.length > 0) {
      await createBulkNotifications(userIds, message, link);
    }
  } catch (err) {
    console.error('Error notifying students:', err);
  }
}

export async function notifyStudentApplicationStatus(studentId, taskTitle, status) {
  try {
    const statusMessages = {
      shortlisted: `You were shortlisted for "${taskTitle}"`,
      selected: `Congratulations! You were selected for "${taskTitle}"`,
      rejected: `Your application for "${taskTitle}" was not selected`,
      completed: `You completed the task "${taskTitle}"!`
    };

    const message = statusMessages[status] || `Application status updated for "${taskTitle}"`;
    await createNotification(studentId, message, '/applications');
  } catch (err) {
    console.error('Error notifying application status:', err);
  }
}

export async function notifyStudentTaskAssignment(studentId, taskTitle) {
  try {
    const message = `You have been assigned to task: "${taskTitle}"`;
    await createNotification(studentId, message, `/tasks`);
  } catch (err) {
    console.error('Error notifying task assignment:', err);
  }
}

export async function notifyRewardAwarded(studentId, points, taskTitle) {
  try {
    const message = `You earned ${points} points for completing "${taskTitle}"!`;
    await createNotification(studentId, message, `/portfolio`);
  } catch (err) {
    console.error('Error notifying reward:', err);
  }
}

export async function notifyBadgeAwarded(studentId, badgeName) {
  try {
    const message = `You unlocked the badge: "${badgeName}" 🏆`;
    await createNotification(studentId, message, `/portfolio`);
  } catch (err) {
    console.error('Error notifying badge:', err);
  }
}
