import type { Response } from 'express';
import type { AuthRequest } from '../middleware/auth';
import { mockScholarships } from '../data/mockDb';

export const getMatchedScholarships = (req: AuthRequest, res: Response): void => {
  try {
    const { income, category, cgpa, gender, state } = req.query;

    // Parse filters
    const parsedIncome = income ? parseFloat(income.toString().replace(/[^\d.]/g, '')) : undefined;
    const parsedCgpa = cgpa ? parseFloat(cgpa.toString()) : undefined;
    const queryCategory = category ? category.toString().trim() : undefined;
    const queryGender = gender ? gender.toString().trim() : undefined;
    const queryState = state ? state.toString().trim().toLowerCase() : undefined;

    // Server-side filtering logic
    const matched = mockScholarships.filter((sch) => {
      // 1. CGPA filter: student CGPA must be >= scholarship's minimum CGPA requirements
      if (parsedCgpa !== undefined && parsedCgpa < sch.minCgpa) {
        return false;
      }

      // 2. Family Income filter: student's family income must be <= max limit allowed by scholarship
      if (parsedIncome !== undefined && parsedIncome > sch.maxIncomeLpa) {
        return false;
      }

      // 3. Category match check (if category is restricted and student's category is General)
      // Note: General category students might not match schemes targetting reserved groups SC/ST/OBC specifically.
      if (queryCategory) {
        const hasCategory = sch.categories.some(cat => cat.toLowerCase() === queryCategory.toLowerCase());
        if (!hasCategory) {
          return false;
        }
      }

      // 4. Gender filter check
      if (sch.gender !== 'All' && queryGender) {
        if (sch.gender.toLowerCase() !== queryGender.toLowerCase()) {
          return false;
        }
      }

      // 5. State filter check
      if (sch.state !== 'All' && queryState) {
        if (sch.state.toLowerCase() !== queryState) {
          return false;
        }
      }

      return true;
    });

    res.status(200).json({
      success: true,
      count: matched.length,
      data: matched,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve scholarship matches',
      error: error.message,
    });
  }
};
