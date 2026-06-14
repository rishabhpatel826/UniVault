import { Router, Response } from 'express';
import { verifyStudentToken, AuthRequest } from '../middleware/authMiddleware';
import { User } from '../models/User';

const router = Router();

// POST /api/auth/register-session
router.post(
  '/register-session',
  verifyStudentToken,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const firebaseUid = req.user?.firebaseUid || req.user?.firebaseId;

      if (!firebaseUid) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized: Decoded token missing Firebase UID mapping',
        });
        return;
      }

      // Check if user already exists in MongoDB
      let user = await User.findOne({ firebaseUid });

      if (user) {
        // Returning user check
        res.status(200).json({
          success: true,
          message: 'Session registered successfully for returning student',
          user,
        });
        return;
      }

      // Brand new user registration:
      // Expect name and userId (username/email variant) in request body
      const { name, userId } = req.body;

      if (!name || !userId) {
        res.status(400).json({
          success: false,
          message: 'Bad Request: Both name and userId are required to initialize a new student profile',
        });
        return;
      }

      // Create new User document in MongoDB
      user = await User.create({
        firebaseUid,
        name,
        userId,
        profileCompleted: false, // forces frontend onboarding redirection
      });

      res.status(201).json({
        success: true,
        message: 'New student profile session initialized successfully',
        user,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Internal Server Error during session registration',
        error: error.message,
      });
    }
  }
);

// PUT /api/auth/complete-profile
router.put(
  '/complete-profile',
  verifyStudentToken,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const firebaseUid = req.user?.firebaseUid || req.user?.firebaseId;

      if (!firebaseUid) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized: Decoded token missing Firebase UID mapping',
        });
        return;
      }

      const { academicCGPA, familyIncomeLimit, reservationCategory, homeStateAffiliation, monthlyBudgetLimit } = req.body;

      // Find user and update profile data
      const updatedUser = await User.findOneAndUpdate(
        { firebaseUid },
        {
          $set: {
            academicCGPA,
            familyIncomeLimit,
            reservationCategory,
            homeStateAffiliation,
            monthlyBudgetLimit: monthlyBudgetLimit || 20000,
            profileCompleted: true,
          },
        },
        { new: true, runValidators: true }
      );

      if (!updatedUser) {
        res.status(404).json({
          success: false,
          message: 'User profile not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Student profile onboarding completed successfully',
        user: updatedUser,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Internal Server Error during profile completion',
        error: error.message,
      });
    }
  }
);

export default router;
