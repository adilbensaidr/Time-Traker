const express = require('express')
const router = express.Router()
const verifyToken = require('../middlewares/authMiddleware')
const authorizeRole = require('../middlewares/roleMiddleware')
const { createWorkHour, listWorkHours, setPaid, totals, deleteWorkHour, updateWorkHour } = require('../controllers/workHourController')

// Create a work hour (any authenticated user)
router.post('/', verifyToken, authorizeRole('admin', 'manager', 'user'), createWorkHour)

// List work hours. Managers and admins can list all; users only their own unless query.user matches
router.get('/', verifyToken, authorizeRole('admin', 'manager', 'user'), listWorkHours)

// Mark paid/unpaid (manager or admin)
router.patch('/:id/paid', verifyToken, authorizeRole('admin', 'manager'), setPaid)

// Update start and end times of a work hour (manager or admin)
router.patch('/:id', verifyToken, authorizeRole('admin', 'manager'), updateWorkHour)

// Totals aggregation (manager/admin)
router.get('/totals', verifyToken, authorizeRole('admin', 'manager'), totals)

// Delete (owner or manager/admin)
router.delete('/:id', verifyToken, authorizeRole('admin', 'manager', 'user'), deleteWorkHour)

module.exports = router
