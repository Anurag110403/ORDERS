import React, { useEffect, useState } from 'react';

const AdminPanel = () => {
  const [transactions, setTransactions] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');

  // 1. Establish real-time listener on component load
  useEffect(() => {
    const eventSource = new EventSource('/api/admin/live-stream');

    eventSource.onopen = () => {
      setConnectionStatus('Live Connection Active');
    };

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);

        if (payload.type === 'INIT') {
          // Set initial session transactions on connect
          setTransactions(payload.data);
        } else if (payload.type === 'NEW_TRANSACTION') {
          // Instantly prepend newly captured transaction to the UI
          setTransactions((prev) => [payload.data, ...prev]);
        }
      } catch (err) {
        console.error('Error parsing live stream payload:', err);
      }
    };

    eventSource.onerror = () => {
      setConnectionStatus('Connection Lost (Reconnecting...)');
    };

    return () => {
      eventSource.close();
    };
  }, []);

  // 2. Manual fallback refresh handler
  const fetchTransactionsManually = async () => {
    try {
      const response = await fetch('/api/admin/transactions');
      if (response.ok) {
        const data = await response.json();
        setTransactions(data);
      }
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>Admin Dashboard (Real-Time Transactions)</h2>
        <div style={styles.statusContainer}>
          <span
            style={{
              ...styles.statusBadge,
              backgroundColor: connectionStatus.includes('Active') ? '#28a745' : '#dc3545',
            }}
          >
            {connectionStatus}
          </span>
          <button onClick={fetchTransactionsManually} style={styles.refreshBtn}>
            Refresh Data
          </button>
        </div>
      </div>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Index</th>
              <th style={styles.th}>Timestamp</th>
              <th style={styles.th}>Amount</th>
              <th style={styles.th}>Pincode (6 digits)</th>
              <th style={styles.th}>Aadhar (12 digits)</th>
              <th style={styles.th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan="6" style={styles.noDataCell}>
                  No live transactions recorded for this session.
                </td>
              </tr>
            ) : (
              transactions.map((tx, index) => (
                <tr key={tx._id || index} style={index % 2 === 0 ? styles.evenRow : styles.oddRow}>
                  <td style={styles.td}>{transactions.length - index}</td>
                  <td style={styles.td}>
                    {tx.timestamp ? new Date(tx.timestamp).toLocaleString() : 'Just Now'}
                  </td>
                  <td style={styles.td}>₹{tx.amount}</td>
                  <td style={styles.td}>
                    <code>{tx.pincode}</code>
                  </td>
                  <td style={styles.td}>
                    <code>{tx.aadhar}</code>
                  </td>
                  <td style={{ ...styles.td, color: '#28a745', fontWeight: 'bold' }}>
                    Verified
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Styling Object
const styles = {
  container: {
    maxWidth: '1000px',
    margin: '30px auto',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
    backgroundColor: '#ffffff',
    borderRadius: '6px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    borderBottom: '2px solid #eee',
    paddingBottom: '10px',
  },
  statusContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  statusBadge: {
    padding: '6px 12px',
    borderRadius: '20px',
    color: '#fff',
    fontSize: '12px',
    fontWeight: 'bold',
  },
  refreshBtn: {
    padding: '6px 12px',
    backgroundColor: '#007bff',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  th: {
    backgroundColor: '#343a40',
    color: '#ffffff',
    padding: '12px',
    fontSize: '14px',
  },
  td: {
    padding: '10px 12px',
    borderBottom: '1px solid #ddd',
    fontSize: '14px',
  },
  evenRow: {
    backgroundColor: '#f9f9f9',
  },
  oddRow: {
    backgroundColor: '#ffffff',
  },
  noDataCell: {
    textAlign: 'center',
    padding: '30px',
    color: '#6c757d',
    fontSize: '15px',
  },
};

export default AdminPanel;