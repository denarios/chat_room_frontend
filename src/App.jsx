
import React, { useEffect, useState } from 'react'
import SockJS from 'sockjs-client'
import Stomp from 'stompjs'

export default function App() {
 const [msgs, setMsgs] = useState([])
 const [text, setText] = useState('')
 const [stomp, setStomp] = useState(null)

 useEffect(() => {
   const sock = new SockJS('http://localhost:8080/ws')
   const s = Stomp.over(sock)
   s.connect({}, () => {
     s.subscribe('/topic/team', m => {
       setMsgs(prev => [...prev, JSON.parse(m.body)])
     })
   })
   setStomp(s)
 }, [])

 const send = () => {
   stomp.send('/app/chat.send', {}, JSON.stringify({ sender: 'User', message: text }))
   setText('')
 }

 return (
   <div style={{ position:'fixed', right:20, bottom:20, width:300, background:'rgba(0,0,0,0.6)', color:'#fff', padding:10 }}>
     {msgs.map((m,i)=><div key={i}>{m.sender}: {m.message}</div>)}
     <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} />
     <button onClick={send}>Send</button>
   </div>
 )
}
