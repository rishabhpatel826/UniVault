import type { Response } from 'express';
import type { AuthRequest } from '../middleware/auth';
import { mockInternships } from '../data/mockDb';

// GET /
export const getInternships = (req: AuthRequest, res: Response): void => {
  try {
    res.status(200).json({
      success: true,
      count: mockInternships.length,
      data: mockInternships,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve internship applications',
      error: error.message,
    });
  }
};

// PUT /:id/status
export const updateInternshipStatus = (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Wishlist/Open', 'Applied/Assessment', 'Interview/Offer'];
    if (!status || !validStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: `Invalid application status. Expected one of: ${validStatuses.join(', ')}`,
      });
      return;
    }

    const applicationIndex = mockInternships.findIndex((app) => app.id === id);

    if (applicationIndex === -1) {
      res.status(404).json({
        success: false,
        message: 'Internship tracking item not found',
      });
      return;
    }

    // Update status in-memory
    mockInternships[applicationIndex].status = status;

    res.status(200).json({
      success: true,
      message: 'Internship status updated successfully',
      data: mockInternships[applicationIndex],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to update internship status',
      error: error.message,
    });
  }
};
