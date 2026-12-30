import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Room } from 'livekit-client';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

export default function App() {
  const [name, setName] = useState('');
  const [roomName, setRoomName] = useState('sala-principal');
  const [status, setStatus] = useState('Pronto para conectar');
  const [connected, setConnected] = useState(false);

  async function joinCall() {
    if (!name.trim()) {
      setStatus('Escreve o teu nome primeiro.');
      return;
    }
    setStatus('A pedir acesso ao servidor...');
    try {
      const { data, error } = await supabase.functions.invoke('livekit-token', {
        body: { roomName, participantName: name.trim() }
      });

      if (error || !data?.token) {
        setStatus('Erro ao gerar token: ' + (error?.message || 'Sem token'));
        return;
      }

      const room = new Room();
      await room.connect(data.url, data.token);
      setConnected(true);
      setStatus('Conectado à sala: ' + roomName);
    } catch (err) {
      setStatus('Erro de ligação: ' + err.message);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 400, background: '#18181b', padding: 24, borderRadius: 16, border: '1px solid #27272a' }}>
        <h1 style={{ margin: '0 0 8px', fontSize: 24, textAlign: 'center', color: '#f59e0b' }}>WORLD CONNECT</h1>
        <p style={{ margin: '0 0 24px', fontSize: 13, textAlign: 'center', color: '#a1a1aa' }}>
          Plataforma de Videochamadas ao Vivo (18+)
        </p>

        <div style={{ marginBottom: 12 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#d4d4d8', marginBottom: 6 }}>O teu nome</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Liliana"
            style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid #3f3f46', background: '#09090b', color: '#fff', boxSizing: 'border-box' }}
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#d4d4d8', marginBottom: 6 }}>Nome da sala</label>
          <input
            type="text"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid #3f3f46', background: '#09090b', color: '#fff', boxSizing: 'border-box' }}
          />
        </div>

        <button
          onClick={joinCall}
          disabled={connected}
          style={{
            width: '100%',
            padding: 14,
            borderRadius: 8,
            border: 'none',
            background: connected ? '#16a34a' : '#f59e0b',
            color: '#000',
            fontWeight: 'bold',
            fontSize: 15,
            cursor: 'pointer'
          }}
        >
          {connected ? 'Conectado!' : 'Entrar na Videochamada'}
        </button>

        <p style={{ marginTop: 16, fontSize: 12, textAlign: 'center', color: '#a1a1aa' }}>
          Estado: {status}
        </p>
      </div>
    </div>
  );
}
