import { useEffect, useRef, useState } from "react";
import { connectChat } from "../api/chatClient";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [roomId, setRoomId] = useState(null);
  const [activeRooms, setActiveRooms] = useState([]);
  const [input, setInput] = useState("");   // 👈 NEW
  const stompRef = useRef(null);
  const userRef = useRef(null);

  // ask name ONCE
  useEffect(() => {
    if (!userRef.current) {
      userRef.current = prompt("Enter your name");
    }
  }, []);

  // load active rooms
  useEffect(() => {
    fetch("http://localhost:8080/api/active")
      .then(res => res.json())
      .then(setActiveRooms);
  }, []);

  const createRoom = async () => {
    const res = await fetch("http://localhost:8080/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expiryMinutes: 30 }),
    });
    const data = await res.json();
    setRoomId(data.roomId);
  };

  // connect websocket when room selected
  useEffect(() => {
    if (!roomId) return;

    connectChat(
      roomId,
      (msg) => setMessages(prev => [...prev, msg]),
      (client) => {
        stompRef.current = client;

        client.send(
          "/app/room.join",
          {},
          JSON.stringify({
            roomId,
            userId: userRef.current
          })
        );
      }
    );
  }, [roomId]);

  const sendMessage = () => {
    if (!input.trim()) return;   // 👈 prevent empty message

    stompRef.current.send(
      `/app/chat.send/${roomId}`,
      {},
      JSON.stringify({
        sender: userRef.current,
        message: input
      })
    );

    setInput(""); // 👈 clear input after send
  };

  return (
    <div className="chat-box">
      <h2>Team Chat</h2>

      {!roomId && (
        <>
          <button onClick={createRoom}>Create Room</button>

          <h4>Active Rooms</h4>
          {activeRooms.map(r => (
            <button key={r.roomId} onClick={() => setRoomId(r.roomId)}>
              Join {r.roomId}
            </button>
          ))}
        </>
      )}

      {roomId && <p><b>Room:</b> {roomId}</p>}

      <div className="messages">
        {messages.map((m, i) => (
          <div key={i}>
            <b>{m.sender || "System"}:</b> {m.message || m}
          </div>
        ))}
      </div>

      {roomId && (
        <>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message"
          />
          <button onClick={sendMessage}>Send</button>
        </>
      )}
    </div>
  );
}
