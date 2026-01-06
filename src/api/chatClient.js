import SockJS from "sockjs-client";
import Stomp from "stompjs";

const WS_BASE_URL = import.meta.env.VITE_WS_URL;

export const connectChat = (roomId, onMessage, onConnected) => {
  const socket = new SockJS(`${WS_BASE_URL}/ws`);
  const stompClient = Stomp.over(socket);

  stompClient.connect({}, () => {
    stompClient.subscribe(`/topic/room/${roomId}`, (msg) => {
      onMessage(JSON.parse(msg.body));
    });
    onConnected(stompClient);
  });
};
