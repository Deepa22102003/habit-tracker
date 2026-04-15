const express = require('express')
const mongoose = require('mongoose')

const app = express()
app.use(express.json())

mongoose.connect('mongodb://127.0.0.1:27017/habitDB')
  .then(() => console.log('DB connected'))
  .catch(err => console.log(err))

const Habit = require('./models/Habit')

// add habit
app.post('/habit', async (req, res) => {
  try {
    const habit = new Habit({
      name: req.body.name
    })

    await habit.save()
    res.json(habit)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// get habits
app.get('/habit', async (req, res) => {
  try {
    const habits = await Habit.find()
    res.json(habits)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// complete habit
app.post('/habit/:id/complete', async (req, res) => {
  try {
    const habit = await Habit.findById(req.params.id)
    if (!habit) return res.status(404).send('Not found')

    const today = new Date()

    if (habit.lastCompleted) {
      const diff = Math.floor(
        (today - habit.lastCompleted) / (1000 * 60 * 60 * 24)
      )

      if (diff === 1) {
        habit.streak += 1
      } else if (diff > 1) {
        habit.streak = 1
      }
    } else {
      habit.streak = 1
    }

    habit.lastCompleted = today
    await habit.save()

    res.json(habit)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// delete habit
app.delete('/habit/:id', async (req, res) => {
  try {
    await Habit.findByIdAndDelete(req.params.id)
    res.send('Deleted')
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.listen(3000, () => {
  console.log('Server running on port 3000')
})