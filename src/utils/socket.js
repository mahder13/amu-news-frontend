// src/utils/socket.js
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000'); // Update if your backend uses a different host/port

export default socket;
