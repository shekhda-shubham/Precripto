const Reminder = require("../models/Reminder")

exports.create = async (req, res) => {
    try {
        const created = new Reminder(req.body)
        await created.save()
        res.status(201).json(created)
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error adding reminder, please try again later' })
    }
}

exports.getByUserId = async (req, res) => {
    try {
        const { id } = req.params
        const result = await Reminder.find({ user: id })
        res.status(200).json(result)
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error fetching reminders, please try again later' })
    }
}

exports.updateById = async (req, res) => {
    try {
        const { id } = req.params
        const updated = await Reminder.findByIdAndUpdate(id, req.body, { new: true })
        res.status(200).json(updated)
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error updating reminder, please try again later' })
    }
}

exports.deleteById = async (req, res) => {
    try {
        const { id } = req.params
        const deleted = await Reminder.findByIdAndDelete(id)
        res.status(200).json(deleted)
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error deleting reminder, please try again later' })
    }
}
