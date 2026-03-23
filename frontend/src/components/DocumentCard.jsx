import React from "react";
import { Link } from "react-router-dom";

function DocumentCard({doc}){

return(

<Link to={`/documents/${doc.id}`} className="block">
<div className="border p-4 rounded-lg shadow hover:shadow-lg transition-shadow">

<h3 className="font-bold">{doc.doc_type}</h3>

<p>Doc Number: {doc.doc_number}</p>

<p>Issued At: {new Date(doc.issued_at).toLocaleDateString()}</p>

<p className="text-sm text-gray-500">
Hash: {doc.hash?.slice(0,12)}...
</p>

</div>
</Link>

)

}

export default DocumentCard