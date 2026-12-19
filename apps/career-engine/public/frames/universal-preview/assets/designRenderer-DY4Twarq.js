import{h as e,o as t,t as n}from"./index-CShl3alw.js";var r=e(n(),1);async function i(e){let n=e.fileItem.ext.toUpperCase(),i=await e.getBytes();if(e.signal.aborted)return{dispose:()=>{}};let a=document.createElement(`div`);a.className=`design-inspector-stage`;let o=null,s=``,c=[];if(i.length>=4&&i[0]===80&&i[1]===75)try{let t=await r.default.loadAsync(i),n=Object.keys(t.files);n.slice(0,40).forEach(e=>c.push({label:e}));let a=t.file(`previews/preview.png`)||t.file(`thumbnail.png`)||Object.values(t.files).find(e=>/preview|thumb/i.test(e.name)&&/\.(png|jpe?g)$/i.test(e.name));if(a){let t=await a.async(`blob`);o=e.createObjectUrl(t)}s=`Container archive inspected (${n.length} internal entries).`}catch{s=`Design container header inspected.`}else if(n===`PSD`||n===`PSB`){let t=e.fileItem.metadata?.technical||{};s=`Photoshop header verified: ${t.Dimensions||`Unknown size`} · ${t[`Color Mode`]||`RGB`} · ${t.Channels||`?`} channels.`}else s=`${n} proprietary binary design format. Full canvas editing requires the native design tool.`;return e.onMetadataUpdate({structure:c}),a.innerHTML=`
    <div class="design-card">
      <div class="design-badge">${t(n)} · ${o?`L2 Embedded Preview`:`L1/L2 Metadata Inspection`}</div>
      <h2>${t(e.fileItem.name)}</h2>
      <p>${t(s)}</p>
      ${o?`<div class="design-thumb-box"><img src="${o}" alt="Embedded preview thumbnail" /></div>`:`<div class="design-no-thumb">No embedded raster preview found in this file. Switch to Hex Inspector or open externally to edit layers.</div>`}
      <div class="unsupported-buttons">
        <button type="button" id="designExternalBtn">Open Externally</button>
      </div>
    </div>
  `,e.container.appendChild(a),a.querySelector(`#designExternalBtn`)?.addEventListener(`click`,e.onOpenExternalRequest),e.onControlsChange([]),e.onStatusChange(o?`Embedded preview`:`Metadata only`,`${n} Design Inspector`),{dispose:()=>e.container.replaceChildren()}}export{i as mountDesignRenderer};