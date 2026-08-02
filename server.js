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
    
    // Retransmitir Inmediatamente a Todos los Clientes Conectados
    io.emit('actualizar_posicion_cliente', data);
  });

  // 2. Escuchar cambios de estado del repartidor y notificar al cliente
  socket.on('cambiar_estado', (data) => {
    /*
      Estructura de 'data':
      { estado: 'ACEPTADO' | 'RECOGIDO' | 'ENTREGADO', motoId: 'MOTO-01' }
    */
    console.log(`📌 Estado cambiado a: ${data.estado}`);
    
    // Retransmitir el cambio de estado a todos los clientes
    io.emit('estado_actualizado', data);
  });

  // 3. El cliente solicita una carrera con origen, destino y tarifa
  socket.on('solicitar_pedido', (pedidoData) => {
    /*
      pedidoData: { 
        clienteId: socket.id, 
        origenText: "Punto A", 
        destinoText: "Punto B", 
        precio: "$12.50", 
        distancia: "3.2 km",
        coordsOrigen: [lat, lng],
        coordsDestino: [lat, lng]
      }
    */
    console.log("📦 Nuevo pedido solicitado:", pedidoData);
    
    // Enviar la alerta a todos los repartidores
    io.emit('nuevo_pedido_disponible', pedidoData);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Dispositivo desconectado: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Servidor de tracking corriendo en el puerto ${PORT}`);
});
