const WorkHour = require('../models/workHourModel')
const User = require('../models/userModel')
const Zone = require('../models/zoneModel') // Assuming you have a Zone model

// Create a work hour entry
const createWorkHour = async (req, res) => {
  try {
    const { user, zone, start, end } = req.body
    const userId = user || req.user.id // Use the provided user ID or default to the authenticated user

    if (!zone || !start || !end) {
      return res.status(400).json({ message: 'zone, start, and end are required' })
    }

    const startDate = new Date(start)
    const endDate = new Date(end)

    if (isNaN(startDate) || isNaN(endDate)) {
      return res.status(400).json({ message: 'Invalid dates' })
    }

    if (endDate <= startDate) {
      return res.status(400).json({ message: 'End time must be later than start time' })
    }

    const overlapping = await WorkHour.findOne({
      user: userId,
      zone,
      $or: [
        { start: { $lt: endDate }, end: { $gt: startDate } },
        { start: { $gte: startDate, $lt: endDate } },
        { end: { $gt: startDate, $lte: endDate } }
      ]
    })

    if (overlapping) {
      return res.status(400).json({ message: 'Overlapping work hour record exists' })
    }

    const zoneExists = await Zone.findOne({ name: zone })
    if (!zoneExists) {
      return res.status(400).json({ message: 'Invalid zone' })
    }

    const userExists = await User.findById(userId)
    if (!userExists) {
      return res.status(400).json({ message: 'Invalid user' })
    }

    const wh = new WorkHour({ user: userId, zone, start: startDate, end: endDate })
    await wh.save()

    res.status(201).json(wh)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Error creating work hour', error: err.message })
  }
}

// List work hours with optional filters: user, zone, from, to
const listWorkHours = async (req, res) => {
  try {
    const { user: qUser, zone, from, to, paid } = req.query
    const q = {}
    const role = req.user && req.user.role
    // If requester is a plain user, force user filter to their own id
    if (role === 'user') {
      q.user = req.user.id
    } else {
      // admin/manager may filter by user if provided
      if (qUser) q.user = qUser
    }
    if (zone) q.zone = zone
    if (paid === 'true') q.paid = true
    if (paid === 'false') q.paid = false
    if (from || to) q.start = {}
    if (from) q.start.$gte = new Date(from)
    if (to) q.start.$lte = new Date(to)

    const items = await WorkHour.find(q).populate('user', 'firstName lastName').sort({ start: -1 })
    res.json(items)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Error listing work hours', error: err.message })
  }
}

// Mark a work hour as paid/unpaid
const setPaid = async (req, res) => {
  try {
    const { id } = req.params
    const { paid } = req.body
    const item = await WorkHour.findById(id)
    if (!item) return res.status(404).json({ message: 'Not found' })
    item.paid = !!paid
    await item.save()
    res.json(item)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Error updating paid status', error: err.message })
  }
}

// Totals: hours by user or hours by zone (aggregations)
const totals = async (req, res) => {
  try {
    const { by } = req.query // 'user' or 'zone'
    if (by === 'zone') {
      const agg = await WorkHour.aggregate([
        {
          $group: {
            _id: '$zone',
            totalHours: { $sum: '$durationHours' },
            count: { $sum: 1 },
            pendingHours: { $sum: { $cond: [{ $eq: ['$paid', false] }, '$durationHours', 0] } }
          }
        },
        { $sort: { totalHours: -1 } }
      ])
      return res.json(agg)
    }
    // default by user
    const agg = await WorkHour.aggregate([
      {
        $group: {
          _id: '$user',
          totalHours: { $sum: '$durationHours' },
          count: { $sum: 1 },
          pendingHours: { $sum: { $cond: [{ $eq: ['$paid', false] }, '$durationHours', 0] } }
        }
      },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      { $project: { _id: 1, totalHours: 1, count: 1, pendingHours: 1, firstName: '$user.firstName', lastName: '$user.lastName' } },
      { $sort: { totalHours: -1 } }
    ])
    res.json(agg)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Error computing totals', error: err.message })
  }
}

// Delete a work hour: owners can delete their own, manager/admin can delete any
const deleteWorkHour = async (req, res) => {
  try {
    const { id } = req.params
    console.log('deleteWorkHour called, id=', id, 'by user=', req.user)
    const item = await WorkHour.findById(id)
    if (!item) return res.status(404).json({ message: 'Not found' })
    console.log('Found item:', { id: item._id, user: item.user, paid: item.paid })
    // Only allow deletion if requester is admin or manager, or the owner of the record
    const role = req.user && req.user.role
    if (role !== 'admin' && role !== 'manager' && String(item.user) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Forbidden' })
    }
      // use findByIdAndDelete for reliability
      await WorkHour.findByIdAndDelete(id)
      res.json({ message: 'Deleted', id })
  } catch (err) {
    console.error(err)
      // provide the error for debugging
      res.status(500).json({ message: 'Error deleting work hour', error: err.message, stack: err.stack })
  }
}

// Update start and end times of a work hour
const updateWorkHour = async (req, res) => {
  try {
    const { id } = req.params;
    const { start, end } = req.body;

    if (!start || !end) {
      return res.status(400).json({ message: 'Start and end times are required' });
    }

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (isNaN(startDate) || isNaN(endDate)) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    const workHour = await WorkHour.findById(id);

    if (!workHour) {
      return res.status(404).json({ message: 'Work hour record not found' });
    }

    workHour.start = startDate;
    workHour.end = endDate;
    await workHour.save();

    res.json({ message: 'Work hour updated successfully', workHour });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating work hour', error: err.message });
  }
};

module.exports = { createWorkHour, listWorkHours, setPaid, totals, deleteWorkHour, updateWorkHour };
