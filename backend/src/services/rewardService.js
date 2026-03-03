import { User } from '../models/User.js';
import { Badge } from '../models/Badge.js';
import { Contribution } from '../models/Contribution.js';
import { Certificate } from '../models/Certificate.js';
import { notifyRewardAwarded, notifyBadgeAwarded } from './notificationService.js';

/**
 * Requirement 4 & 5: Unified Reward Service
 * Handles automatic portfolio updates, points awarding, badge unlocking, and certificate generation.
 */
export async function processTaskCompletion(studentId, taskDoc, facultyId, rating, feedbackComments) {
    try {
        // 1. Award Points
        const pointsToAdd = taskDoc.rewardPoints || 0;
        const user = await User.findByIdAndUpdate(
            studentId,
            { $inc: { points: pointsToAdd } },
            { new: true }
        );

        // 2. Create Contribution Record (Requirement 4: Automatically update student's portfolio)
        const contribution = await Contribution.create({
            student: studentId,
            task: taskDoc._id,
            pointsAwarded: pointsToAdd,
            verifiedBy: facultyId,
            skillsUsed: taskDoc.requiredSkills || []
        });

        // 3. Auto-Generate Certificate (Requirement 5: Portfolio must reflect latest completed tasks)
        const certificateUrl = `https://campusconnect.local/certs/${studentId}_${taskDoc._id}_${Date.now()}`;
        const certificate = await Certificate.create({
            student: studentId,
            task: taskDoc._id,
            issuedBy: facultyId,
            certificateUrl,
            skills: taskDoc.requiredSkills || [],
            completionDate: new Date()
        });

        // 4. Automatic Badge Unlocking (Gamification Reward System)
        const allBadges = await Badge.find();
        for (const badge of allBadges) {
            const alreadyHasBadge = user.badges?.some(
                (b) => b.badge?.toString() === badge._id.toString()
            );
            if (!alreadyHasBadge && user.points >= badge.minPoints) {
                await User.findByIdAndUpdate(studentId, {
                    $push: { badges: { badge: badge._id } }
                });
                await notifyBadgeAwarded(studentId, badge.name);
            }
        }

        // 5. Trigger Notifications
        await notifyRewardAwarded(studentId, pointsToAdd, taskDoc.title);

        return { contribution, certificate, user };
    } catch (err) {
        console.error('Error in reward system:', err);
        throw err;
    }
}
