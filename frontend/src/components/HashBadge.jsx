import React from "react";

function HashBadge({hash}){

return(

<div style={{ marginTop: '8px', padding: '12px', background: '#f3f4f6', borderRadius: '6px' }}>
  <p style={{ fontSize: '0.875rem', fontWeight: 500, color: '#374151', marginBottom: '4px' }}>SHA-256 Hash:</p>
  <p style={{ fontSize: '0.75rem', fontFamily: 'monospace', wordBreak: 'break-all', color: '#6b7280' }}>{hash}</p>
</div>

)

}

export default HashBadge;