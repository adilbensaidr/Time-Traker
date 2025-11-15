const express = require('express');
const verifyToken = require('../middlewares/authMiddleware');
const authorizeRole = require('../middlewares/roleMiddleware');

const router = express.Router();

const User = require('../models/userModel');
const Zone = require('../models/zoneModel');
const WorkHour = require('../models/workHourModel'); // Assuming the model for work hours is named 'workHourModel'

// Manager/Admin can get compact list of users (id + username) - only role 'user'
router.get('/list', verifyToken, authorizeRole('admin', 'manager'), async (req, res) => {
    try {
        const users = await User.find({ role: 'user' }, '_id firstName lastName username').sort({ username: 1 });
        res.json(users)
    } catch (err) {
        res.status(500).json({ message: 'Error fetching users', error: err.message })
    }
});

// Zones CRUD (manager/admin)
router.post('/zones', verifyToken, authorizeRole('admin', 'manager'), async (req, res) => {
    try {
        const { name } = req.body
        if (!name) return res.status(400).json({ message: 'name required' })
        const z = new Zone({ name })
        await z.save()
        res.status(201).json(z)
    } catch (err) {
        res.status(500).json({ message: 'Error creating zone', error: err.message })
    }
})

// allow any authenticated user to read zones (creation remains admin/manager only)
router.get('/zones', verifyToken, authorizeRole('admin', 'manager', 'user'), async (req, res) => {
    try {
        const zones = await Zone.find().sort({ name: 1 })
        res.json(zones)
    } catch (err) {
        res.status(500).json({ message: 'Error fetching zones', error: err.message })
    }
})

// Delete a zone (admin/manager)
router.delete('/zones/:id', verifyToken, authorizeRole('admin', 'manager'), async (req, res) => {
    try {
        const { id } = req.params;

        // Obtener la zona por ID
        const zone = await Zone.findById(id);
        if (!zone) {
            return res.status(404).json({ message: 'Zona no encontrada.' });
        }

        // Verificar si hay registros asociados con el nombre de la zona
        const associatedRecords = await WorkHour.find({ zone: zone.name });

        if (associatedRecords.length > 0) {
            return res.status(400).json({
                message: 'No se puede eliminar la zona porque tiene registros asociados.',
            });
        }

        // Proceder a eliminar la zona si no hay registros asociados
        await Zone.findByIdAndDelete(id);

        res.json({ message: 'Zona eliminada exitosamente.', id });
    } catch (err) {
        res.status(500).json({ message: 'Error eliminando la zona.', error: err.message });
    }
})

// Delete a user and their associated work hours (admin/manager)
router.delete('/:id', verifyToken, authorizeRole('admin', 'manager'), async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Delete all work hours associated with the user
        await WorkHour.deleteMany({ user: id });

        // Delete the user
        await User.findByIdAndDelete(id);

        res.json({ message: 'User and associated work hours deleted', id });
    } catch (err) {
        res.status(500).json({ message: 'Error deleting user', error: err.message });
    }
});

// Change password route
router.post('/change-password', verifyToken, async (req, res) => {
    const { changePassword } = require('../controllers/authController');
    await changePassword(req, res);
});

// Change password for a specific user by admin
router.post('/change-password-admin', verifyToken, authorizeRole('admin'), async (req, res) => {
    const { changePasswordAdmin } = require('../controllers/authController');
    await changePasswordAdmin(req, res);
});

//Only for admin

router.get('/admin', verifyToken, authorizeRole('admin'), (req, res) => {
    res.json({ message: 'Admin data' });
});

//Admin and manager
router.get('/manager', verifyToken, authorizeRole('admin', 'manager'), (req, res) => {
    res.json({ message: 'Manager data' });
});
//All roles
router.get('/user', verifyToken, authorizeRole('admin', 'manager', 'user'), (req, res) => {
    res.json({ message: 'User data' });
});


module.exports = router;