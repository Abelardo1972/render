// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Configuración CORS para permitir conexiones desde Vercel
const io = new Server(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

// Eventos de conexión WebSocket
io.on('connection', (socket) => {
  console.log(`✅ Dispositivo conectado: ${socket.id}`);

  // 1. Escuchar las coordenadas enviadas por el Repartidor
  socket.on('ubicacion_moto', (data) => {
    /* 
      Estructura de 'data':
      { lat: -17.7833, lng: -63.1821, speed: 35, accuracy: 5, motoId: "MOTO-01" }
    */
    
    // 2. Retransmitir Inmediatamente a Todos los Clientes Conectados
    io.emit('actualizar_posicion_cliente', data);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Dispositivo desconectado: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Servidor de tracking corriendo en el puerto ${PORT}`);
});