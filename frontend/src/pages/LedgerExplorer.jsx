import React, { useState, useEffect } from 'react';
import { Search, Calendar, Server, ChevronRight, FileCode, Wallet, Activity, X } from 'lucide-react';
import API from '../services/api';

export default function LedgerExplorer() {
  const [blocks, setBlocks] = useState([]);
  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("Overview"); 
  
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [walletData, setWalletData] = useState(null);

  useEffect(() => {
    const fetchLedger = async () => {
      try {
        const response = await API.get("/api/analytics/ledger");
        setBlocks(response.data);
        if (response.data.length > 0 && !selectedBlockId) {
          setSelectedBlockId(response.data[0].id);
        }
      } catch (err) {
        console.error("Failed to fetch ledger data", err);
      }
    };
    
    fetchLedger();
    const interval = setInterval(fetchLedger, 5000);
    return () => clearInterval(interval);
  }, []);

  const openWallet = async (addr) => {
    if (!addr || addr === "0x00") return;
    setWalletAddress(addr);
    setWalletModalOpen(true);
    setWalletData(null);
    try {
      const res = await API.get(`/api/analytics/wallet/${addr}`);
      setWalletData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredBlocks = blocks.filter(b => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return b.hash.toLowerCase().includes(q) || 
           b.block_number.toString().includes(q) ||
           (b.miner && b.miner.toLowerCase().includes(q)) ||
           (b.doc && b.doc.toLowerCase().includes(q));
  });

  const activeBlock = blocks.find(b => b.id === (selectedBlockId || (blocks.length > 0 ? blocks[0].id : null)));

  return (
    <div style={{ position: 'relative' }}>
      <div className="flex justify-between items-center mb-6">
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)" }}>
          Blockchain Explorer
        </h2>
      </div>

      <div className="card" style={{ padding: '24px 32px' }}>
        <div className="flex justify-between items-center mb-8 pb-6 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <div className="flex gap-4 w-1/2" style={{ width: '50%' }}>
            <div style={{ position: 'relative', width: '100%' }}>
              <div style={{ position: 'absolute', left: '14px', top: '10px', color: '#9ca3af' }}>
                <Search size={18} />
              </div>
              <input 
                type="text" 
                className="input" 
                placeholder="Search by Block #, Tx Hash, or Wallet Address..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '40px', background: 'var(--bg-main)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }} 
              />
            </div>
          </div>
          
          <div className="flex gap-4 items-center">
            <button className="btn-outline" style={{ padding: '10px 14px', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
              <Calendar size={18} /> 
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8" style={{ gridTemplateColumns: 'minmax(320px, 380px) 1fr', minHeight: '600px' }}>
          
          {/* Left Side: Blocks List */}
          <div style={{ background: '#0f172a', borderRadius: '12px', padding: '16px 0', overflowY: 'auto', maxHeight: '700px' }}>
            {filteredBlocks.length === 0 && (
              <div style={{ padding: '24px', color: '#94a3b8', textAlign: 'center' }}>No blocks found</div>
            )}
            {filteredBlocks.map(b => (
              <div 
                key={b.id}
                onClick={() => setSelectedBlockId(b.id)}
                style={{
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  background: (activeBlock && activeBlock.id === b.id) ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                  borderLeft: (activeBlock && activeBlock.id === b.id) ? '4px solid #3b82f6' : '4px solid transparent',
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                  transition: 'background 0.2s'
                }}
              >
                <div className="flex items-center gap-4">
                  <div style={{ width: 42, height: 42, borderRadius: '8px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Server size={20} color={(activeBlock && activeBlock.id === b.id) ? '#3b82f6' : '#94a3b8'} />
                  </div>
                  <div>
                    <div style={{ color: '#f8fafc', fontWeight: 600, fontSize: '1.05rem', marginBottom: 2 }}>Block #{b.block_number}</div>
                    <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{b.event}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                  <div style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: 4 }}>{b.timestamp.split(" ")[1]}</div>
                  {(activeBlock && activeBlock.id === b.id) && <ChevronRight color="#3b82f6" size={18} />}
                </div>
              </div>
            ))}
          </div>

          {/* Right Side: Block Details */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {activeBlock ? (
              <>
                <div className="flex justify-between items-center mb-6">
                  <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>Block #{activeBlock.block_number}</h3>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      onClick={() => setActiveTab('Overview')} 
                      style={{ padding: '8px 16px', borderRadius: '6px', background: activeTab === 'Overview' ? 'var(--color-primary)' : 'transparent', color: activeTab === 'Overview' ? '#fff' : 'var(--text-secondary)', border: 'none', fontWeight: 600, cursor: 'pointer' }}>
                      Overview
                    </button>
                    {(activeBlock.transactions && activeBlock.transactions.length > 0) && (
                      <button 
                        onClick={() => setActiveTab('Transactions')} 
                        style={{ padding: '8px 16px', borderRadius: '6px', background: activeTab === 'Transactions' ? 'var(--color-primary)' : 'transparent', color: activeTab === 'Transactions' ? '#fff' : 'var(--text-secondary)', border: 'none', fontWeight: 600, cursor: 'pointer' }}>
                        Transactions
                      </button>
                    )}
                    <button 
                      onClick={() => setActiveTab('Contract')} 
                      style={{ padding: '8px 16px', borderRadius: '6px', background: activeTab === 'Contract' ? 'var(--color-primary)' : 'transparent', color: activeTab === 'Contract' ? '#fff' : 'var(--text-secondary)', border: 'none', fontWeight: 600, cursor: 'pointer' }}>
                      Smart Contract
                    </button>
                  </div>
                </div>
                
                <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '24px', background: 'var(--bg-main)', flex: 1 }}>
                  
                  {activeTab === 'Overview' && (
                    <div className="flex flex-col gap-6">
                      <div className="grid grid-cols-2" style={{ gridTemplateColumns: '160px 1fr', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}><Server size={16}/> Block Height:</span>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{activeBlock.block_number}</span>
                      </div>
                      <div className="grid grid-cols-2" style={{ gridTemplateColumns: '160px 1fr', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}><Calendar size={16}/> Timestamp:</span>
                        <span style={{ color: 'var(--text-primary)' }}>{activeBlock.timestamp}</span>
                      </div>
                      <div className="grid grid-cols-2" style={{ gridTemplateColumns: '160px 1fr', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}><Activity size={16}/> Size:</span>
                        <span style={{ color: 'var(--text-primary)' }}>{activeBlock.block_size}</span>
                      </div>
                      <div className="grid grid-cols-2" style={{ gridTemplateColumns: '160px 1fr', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}><Wallet size={16}/> Validated By:</span>
                        <span 
                          onClick={() => openWallet(activeBlock.miner)}
                          style={{ color: 'var(--color-primary)', cursor: 'pointer', textDecoration: 'underline', fontFamily: 'monospace' }}
                        >
                          {activeBlock.miner} ({activeBlock.by})
                        </span>
                      </div>
                      <div className="grid flex-col gap-2">
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Block Hash:</span>
                        <div style={{ background: '#0f172a', padding: '16px', borderRadius: '8px', color: '#34d399', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                          {activeBlock.hash}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'Transactions' && activeBlock.transactions && (
                    <div className="flex flex-col gap-4">
                      {activeBlock.transactions.map((tx, idx) => (
                        <div key={idx} style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                          <div className="flex justify-between items-center mb-4 pb-4 border-b" style={{ borderColor: 'var(--border-color)' }}>
                            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Tx #{idx+1}</span>
                            <span className="badge badge-verified">Success</span>
                          </div>
                          <div className="flex flex-col gap-3">
                            <div className="flex justify-between">
                              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>From:</span>
                              <span onClick={() => openWallet(tx.sender)} style={{ color: 'var(--color-primary)', fontFamily: 'monospace', cursor: 'pointer', fontSize: '0.9rem' }}>{tx.sender.substring(0,20)}...</span>
                            </div>
                            <div className="flex justify-between">
                              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>To:</span>
                              <span onClick={() => openWallet(tx.receiver)} style={{ color: 'var(--color-primary)', fontFamily: 'monospace', cursor: 'pointer', fontSize: '0.9rem' }}>{tx.receiver.substring(0,20)}...</span>
                            </div>
                            <div className="flex justify-between mt-2 pt-2" style={{ borderTop: '1px dashed var(--border-color)' }}>
                              <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Value:</span>
                              <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{tx.amount} {tx.currency}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'Contract' && (
                    <div className="flex flex-col h-full">
                      <div className="flex items-center gap-2 mb-4">
                        <FileCode size={20} color="var(--text-secondary)" />
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Execution Details</span>
                      </div>
                      <pre style={{ 
                        background: '#0f172a', 
                        color: '#38bdf8', 
                        padding: '24px', 
                        borderRadius: '8px', 
                        overflowX: 'auto',
                        fontSize: '0.9rem',
                        lineHeight: '1.5'
                      }}>
                        {activeBlock.smart_contract}
                      </pre>
                    </div>
                  )}

                </div>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyItems: 'center', height: '100%', color: 'var(--text-secondary)' }}>
                Select a block to view details.
              </div>
            )}
          </div>
          
        </div>
      </div>

      {/* Wallet Modal */}
      {walletModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
          <div style={{ background: 'var(--bg-card)', width: '600px', maxWidth: '90%', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
            <div style={{ background: '#0f172a', padding: '24px', position: 'relative' }}>
              <button 
                onClick={() => setWalletModalOpen(false)}
                style={{ position: 'absolute', right: '20px', top: '20px', background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                  <Wallet size={24} />
                </div>
                <div>
                  <h3 style={{ color: '#fff', fontSize: '1.25rem', margin: 0 }}>Wallet Overview</h3>
                  <div style={{ color: '#94a3b8', fontFamily: 'monospace', fontSize: '0.85rem', marginTop: '4px' }}>{walletAddress}</div>
                </div>
              </div>
            </div>
            
            <div style={{ padding: '32px 24px' }}>
              {!walletData ? (
                <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Loading wallet data...</div>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px', background: 'var(--bg-main)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                    <div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '8px' }}>Estimated Balance</div>
                      <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                        {walletData.balance.toLocaleString()} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>{walletData.currency}</span>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '8px' }}>Owner</div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{walletData.owner}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{walletData.role}</div>
                    </div>
                  </div>
                  
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>Transaction History</h4>
                  <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                    {walletData.history && walletData.history.length > 0 ? (
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Type</th>
                            <th>Amount</th>
                            <th>Address</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {walletData.history.map((h, i) => (
                            <tr key={i}>
                              <td>
                                <span className={`badge ${h.type === 'Received' ? 'badge-verified' : 'badge-pending'}`} style={{ background: h.type === 'Received' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', color: h.type === 'Received' ? '#10b981' : '#f59e0b' }}>
                                  {h.type}
                                </span>
                              </td>
                              <td style={{ fontWeight: 600 }}>{h.amount} {h.currency}</td>
                              <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                {h.to ? `To: ${h.to.substring(0,10)}...` : `From: ${h.from.substring(0,10)}...`}
                              </td>
                              <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{h.date ? new Date(h.date).toLocaleDateString() : 'N/A'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--bg-main)', borderRadius: '8px' }}>
                        No transaction history available.
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
