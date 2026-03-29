import Trash from '../models/Trash.js';
import mongoose from 'mongoose';
import { successResponse, errorResponse, notFoundResponse } from '../utils/response.js';

/**
 * Get all trashed items
 */
export const getTrashItems = async (req, res) => {
  try {
    const trashItems = await Trash.find()
      .populate('deletedBy', 'name email')
      .sort({ deletedAt: -1 });

    successResponse(res, 200, 'Trash items fetched successfully', {
      trash: trashItems
    });
  } catch (error) {
    console.error('Fetch trash error:', error);
    errorResponse(res, 500, 'Failed to fetch trash items', error.message);
  }
};

/**
 * Restore an item from the trash
 */
export const restoreTrashItem = async (req, res) => {
  try {
    const trashItem = await Trash.findById(req.params.id);

    if (!trashItem) {
      return notFoundResponse(res, 'Item not found in trash');
    }

    // Determine the original model to restore to
    const Model = mongoose.model(trashItem.originalCollection);
    
    // Attempt to re-insert
    await Model.create(trashItem.data);

    // If successful, remove from Trash
    await Trash.findByIdAndDelete(req.params.id);

    successResponse(res, 200, `${trashItem.originalCollection} restored successfully`);
  } catch (error) {
    console.error('Restore trash item error:', error);
    errorResponse(res, 500, 'Failed to restore item', error.message);
  }
};

/**
 * Permanently delete an item from the trash
 */
export const permanentlyDeleteTrashItem = async (req, res) => {
  try {
    const trashItem = await Trash.findById(req.params.id);

    if (!trashItem) {
      return notFoundResponse(res, 'Item not found in trash');
    }

    await Trash.findByIdAndDelete(req.params.id);

    successResponse(res, 200, 'Item permanently deleted');
  } catch (error) {
    console.error('Delete trash item error:', error);
    errorResponse(res, 500, 'Failed to delete item', error.message);
  }
};
