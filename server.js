const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

// ✅ ADD THIS LINE (frontend connection)
app.use(express.static('public'));

// ✅ MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.log('❌ MongoDB error:', err));

// ✅ Import Model
const Habit = require('./models/Habit');

// ✅ Root route (REMOVE THIS or comment it)
/*
app.get('/', (req, res) => {
  res.send('API is working 🚀');
});
*/

// ✅ Add Habit
app.post('/habit', async (req, res) => {
  try {
    const habit = new Habit({
      name: req.body.name
    });

    await habit.save();
    res.json(habit);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get All Habits
app.get('/habit', async (req, res) => {
  try {
    const habits = await Habit.find();
    res.json(habits);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Complete Habit
app.post('/habit/:id/complete', async (req, res) => {
  try {
    const habit = await Habit.findById(req.params.id);
    if (!habit) return res.status(404).send('Habit not found');

    const today = new Date();

    if (habit.lastCompleted) {
      const diff = Math.floor(
        (today - habit.lastCompleted) / (1000 * 60 * 60 * 24)
      );

      if (diff === 1) {
        habit.streak += 1;
      } else if (diff > 1) {
        habit.streak = 1;
      }
    } else {
      habit.streak = 1;
    }

    habit.lastCompleted = today;
    await habit.save();

    res.json(habit);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Delete Habit
app.delete('/habit/:id', async (req, res) => {
  try {
    await Habit.findByIdAndDelete(req.params.id);
    res.send('Deleted successfully');
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Port
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});