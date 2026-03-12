import express from 'express'
import mongoose from 'mongoose'


const app = express()
const db_URL = 'mongodb+srv://isa1408:isa1408@server.r9qbgyu.mongodb.net/'
const PORT = 3000

app.use(express.json())

const Shema= new mongoose.Schema({
    title: {type: String, required: true },
    description:{type:String },
    status:{type:String, enum: [ "todo", "in-progress", "done"]},
    createdAt:{type:Date},
})

const Task = mongoose.model('Task', Shema);

app.post('/user', async (req, res) => {
    try {
        const task = await Task.create(req.body);
        res.status(201).json(task);
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// app.get('/user', async (req, res) => {
//     try {
//         const tasks = await Task.find();
//         res.status(200).json(tasks);
//     } catch (e) {
//         res.status(500).json({ error: "Ошибка при получении списка задач" });
//     }
// });
app.get('/user/stats', async (req, res) => {
    try {
        
        const [todoCount, inProgressCount, doneCount] = await Promise.all([
            Task.countDocuments({ status: 'todo' }),
            Task.countDocuments({ status: 'in-progress' }),
            Task.countDocuments({ status: 'done' })
        ]);
        res.json({
            todo: todoCount,
            inProgress: inProgressCount,
            done: doneCount
        });
    } catch (e) {
        res.status(500).json({ error: "Ошибка при расчете статистики" });
    }
});

app.get('/user/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: "id не найдена" });
        }
        res.status(200).json(task);
    } catch (e) {
        res.status(400).json({ error: "Неверный формат ID" });
    }
});

app.delete('/user/:id', async (req, res) => {
    try {
        const result = await Task.findByIdAndDelete(req.params.id);
        if (!result) {
            return res.status(404).json({ message: error });
        }
        res.status(200).json({ message: "Задача успешно удалена", deletedTask: result });
    } catch (e) {
        res.status(400).json({ error: "Ошибка при удалении" });
    }
});
app.patch('/user/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const updatedTask = await Task.findByIdAndUpdate(id, updates, { 
            new: true, 
            runValidators: true 
        });
        if (!updatedTask) {
            return res.status(404).json({ message: "Задача не найдена" });
        }
        res.json(updatedTask);
    } catch (e) {
        res.status(400).json({ message: error });
    }
});

app.get('/user', async (req, res) => {
    const { status } = req.query; 
    const filter = {};
    if (status) {
        filter.status = status;
    }
    const tasks = await Task.find(filter); 
    res.json(tasks);
});

async function startProject(){
    try{
        await mongoose.connect(db_URL)
        app.listen(PORT, () => {
            console.log(`server work on http://localhost:${PORT}`);
        })
    }catch(e){
        throw new Error(e)
    }
}
startProject()