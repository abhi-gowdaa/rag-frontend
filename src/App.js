import React, { useState, useEffect } from 'react';
import { Send, Search, MessageSquare, Link, CheckCircle, Clock, XCircle, Loader, ChevronDown, ChevronUp } from 'lucide-react';
import './App.css';

function App() {
  const [url, setUrl] = useState('');
  const [urlId, setUrlId] = useState('');
  const [query, setQuery] = useState('');
  const [statusResult, setStatusResult] = useState(null);
  const [chatResult, setChatResult] = useState('');
  const [ingestLoading, setIngestLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [urls, setUrls] = useState([]);
  const [showUrls, setShowUrls] = useState(false);

  const API_BASE = 'http://localhost:8000';

  useEffect(() => {
    fetchUrls();
  }, []);

  const fetchUrls = async () => {
    try {
      const res = await fetch(`${API_BASE}/list-urls`);
      const data = await res.json();
      setUrls(data);
    } catch (err) {
      console.error('Failed to fetch URLs');
    }
  };

  const handleIngest = async () => {
    if (!url) return;
    setIngestLoading(true);
    try {
      const res = await fetch(`${API_BASE}/ingest-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const data = await res.json();
      alert(`Job ID: ${data.job_id}\nStatus: ${data.status}`);
      setUrl('');
      fetchUrls();
    } catch (err) {
      alert('Failed to ingest URL');
    }
    setIngestLoading(false);
  };

  const handleCheckStatus = async () => {
    if (!urlId) return;
    setStatusLoading(true);
    try {
      const res = await fetch(`${API_BASE}/status/${urlId}`);
      const data = await res.json();
      setStatusResult(data);
    } catch (err) {
      alert('Failed to fetch status');
    }
    setStatusLoading(false);
  };

  const handleQuery = async () => {
    if (!query) return;
    setChatLoading(true);
    try {
      const res = await fetch(`${API_BASE}/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, k: 5 })
      });
      const data = await res.text();
      setChatResult(data);
    } catch (err) {
      alert('Failed to query');
    }
    setChatLoading(false);
  };

  const getStatusIcon = (status) => {
    if (status === 'completed') return <CheckCircle size={16} color="#16a34a" />;
    if (status === 'processing') return <Loader size={16} color="#4b5563" className="spinner" />;
    if (status === 'failed') return <XCircle size={16} color="#4b5563" />;
    return <Clock size={16} color="#4b5563" />;
  };

  return (
    <div className="container">
      <div className="header">
        <h1>RAG Engine</h1>
        <p>Ingest, Track, Query</p>
      </div>

      <div className="grid">
        <div className="card">
          <div className="card-header">
            <Link size={20} color="#16a34a" />
            <h2>Ingest URL</h2>
          </div>
          <div className="card-body">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              onKeyPress={(e) => e.key === 'Enter' && handleIngest()}
              className="input"
            />
            <button onClick={handleIngest} disabled={ingestLoading} className="btn">
              {ingestLoading ? <Loader size={16} className="spinner" /> : <Send size={16} />}
              <span>{ingestLoading ? 'Processing...' : 'Submit'}</span>
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <Search size={20} color="#16a34a" />
            <h2>Check Status</h2>
          </div>
          <div className="card-body">
            <input
              type="text"
              value={urlId}
              onChange={(e) => setUrlId(e.target.value)}
              placeholder="Enter Job ID"
              onKeyPress={(e) => e.key === 'Enter' && handleCheckStatus()}
              className="input"
            />
            <button onClick={handleCheckStatus} disabled={statusLoading} className="btn">
              {statusLoading ? <Loader size={16} className="spinner" /> : <Search size={16} />}
              <span>{statusLoading ? 'Checking...' : 'Check'}</span>
            </button>
          </div>
          {statusResult && (
            <div className="status-result">
              <div className="status-header">
                {getStatusIcon(statusResult.status)}
                <span>{statusResult.status}</span>
              </div>
              <p className="status-url">{statusResult.url}</p>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <MessageSquare size={20} color="#16a34a" />
            <h2>Query</h2>
          </div>
          <div className="card-body">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask a question..."
              rows={3}
              className="textarea"
            />
            <button onClick={handleQuery} disabled={chatLoading} className="btn">
              {chatLoading ? <Loader size={16} className="spinner" /> : <MessageSquare size={16} />}
              <span>{chatLoading ? 'Thinking...' : 'Ask'}</span>
            </button>
          </div>
        </div>
      </div>

      {chatResult && (
        <div className="answer-box">
          <h3>Answer</h3>
          <p>{chatResult}</p>
        </div>
      )}

      <div className="urls-container">
        <button onClick={() => setShowUrls(!showUrls)} className="urls-toggle">
          <h3>All URLs ({urls.length})</h3>
          {showUrls ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
        {showUrls && (
          <div className="urls-list">
            {urls.map((item) => (
              <div key={item.id} className="url-item">
                <div className="url-content">
                  <p className="url-id">{item.id}</p>
                  <p className="url-text">{item.url}</p>
                </div>
                <div className="url-status">
                  {getStatusIcon(item.status)}
                  <span>{item.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;