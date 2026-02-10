import express from 'express';
import auth from '../middleware/auth.middleware.js';
import { getComplaints, createComplaint, deleteComplaint, updateComplaint, getComplaintsbyId }
    from '../controllers/complaint.controller.js';

const router = express.Router();

router.get('/', getComplaints);
router.get('/:id', auth, getComplaintsbyId);
router.post('/', createComplaint);
router.put('/:id', auth, updateComplaint);
router.delete('/:id', auth, deleteComplaint);

export default router;