import React from "react";

function Timeline({entries}){

return(

<div className="border-l-2 border-blue-500 pl-4">

{entries.map((entry,index)=>(
  <div key={entry.id} className="mb-6 relative">
    <div className="absolute -left-6 w-4 h-4 bg-blue-500 rounded-full"></div>
    <div className="bg-white p-4 rounded shadow">
      <p className="font-bold text-blue-600">
        {entry.action}
      </p>
      <p className="text-sm text-gray-600">
        {new Date(entry.created_at).toLocaleString()}
      </p>
      {entry.entry_metadata && (
        <div className="mt-2 text-sm">
          {Object.entries(entry.entry_metadata).map(([key, value]) => (
            <p key={key}><strong>{key}:</strong> {value}</p>
          ))}
        </div>
      )}
    </div>
  </div>
))}

</div>

)

}

export default Timeline