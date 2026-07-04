import { Category } from '../models/Category.model.js';
import { Profile } from '../models/Profile.model.js';
import { logger } from '../config/logger.js';
import { DEFAULT_INCOME_CATEGORIES, DEFAULT_EXPENSE_CATEGORIES } from '@finance/shared/constants';
import { CategoryType } from '@finance/shared/enums';

export const seedDefaultData = async () => {
  const profileCount = await Profile.countDocuments();
  if (profileCount === 0) {
    await Profile.create({ householdName: 'My Household' });
    logger.info('Default profile created');
  }

  const categoryCount = await Category.countDocuments({ isDefault: true });
  if (categoryCount === 0) {
    const incomeCategories = DEFAULT_INCOME_CATEGORIES.map((c) => ({ ...c, type: CategoryType.INCOME, isDefault: true }));
    const expenseCategories = DEFAULT_EXPENSE_CATEGORIES.map((c) => ({ ...c, type: CategoryType.EXPENSE, isDefault: true }));
    await Category.insertMany([...incomeCategories, ...expenseCategories]);
    logger.info(`Seeded ${incomeCategories.length + expenseCategories.length} default categories`);
  }
};
