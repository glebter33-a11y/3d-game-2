const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Раздаем статические файлы
app.use(express.static(__dirname));

// Главная страница
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;

// Игровое состояние
const players = {};

io.on('connection', (socket) => {
    console.log('Игрок подключился:', socket.id);
    
    // Создаем игрока
    players[socket.id] = {
        id: socket.id,
        x: Math.random() * 100,
        y: 0,
        z: Math.random() * 100,
        color: Math.floor(Math.random() * 0xffffff),
        health: 100
    };
    
    // Отправляем состояние новому игроку
    socket.emit('init', {
        playerId: socket.id,
        players: players
    });
    
    // Сообщаем другим
    socket.broadcast.emit('playerJoined', players[socket.id]);
    
    // Движение
    socket.on('move', (data) => {
        if (players[socket.id]) {
            players[socket.id].x = data.x;
            players[socket.id].y = data.y;
            players[socket.id].z = data.z;
            socket.broadcast.emit('playerMoved', {
                id: socket.id,
                ...players[socket.id]
            });
        }
    });
    
    // Отключение
    socket.on('disconnect', () => {
        console.log('Игрок отключился:', socket.id);
        delete players[socket.id];
        io.emit('playerLeft', socket.id);
    });
});

server.listen(PORT, () => {
    console.log(`✅ Сервер запущен: http://localhost:${PORT}`);
});