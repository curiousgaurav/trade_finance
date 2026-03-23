import React from "react";

function DocumentPreviewModal({fileUrl,onClose}){

return(

<div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">

<div className="bg-white p-6 rounded-lg w-2/3">

<button
className="mb-4 text-red-500"
onClick={onClose}
>

Close

</button>

<iframe
src={fileUrl}
className="w-full h-[500px]"
title="preview"
/>

</div>

</div>

)

}

export default DocumentPreviewModal