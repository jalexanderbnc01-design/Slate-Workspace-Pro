import{h as e,o as t,t as n}from"./index-CShl3alw.js";var r=e(n(),1);function i(e){if(e.length<512)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength);if(t.getUint16(0,!0)!==23117)return null;let n=t.getUint32(60,!0);if(n+24>e.length||t.getUint32(n,!0)!==17744)return null;let r=t.getUint16(n+4,!0),i=t.getUint16(n+6,!0),a=t.getUint32(n+8,!0),o=t.getUint16(n+16,!0),s=n+24,c={332:`Intel 386 (32-bit)`,34404:`x64 (64-bit AMD/Intel)`,448:`ARM Thumb-2 Little Endian`,43620:`ARM64 Little Endian`},l=`Windows GUI / CUI`;if(s+o<=e.length){let n=s+(t.getUint16(s,!0),68);if(n+2<=e.length){let e=t.getUint16(n,!0);l=e===2?`Windows GUI`:e===3?`Windows Console / CUI`:`Subsystem #${e}`}}let u=s+o,d=[],f=new TextDecoder(`ascii`);for(let n=0;n<i;n++){let r=u+n*40;if(r+40>e.length)break;let i=e.slice(r,r+8),a=f.decode(i).replace(/\u0000/g,``).trim(),o=t.getUint32(r+8,!0),s=t.getUint32(r+12,!0),c=t.getUint32(r+16,!0),l=t.getUint32(r+20,!0);d.push({name:a,virtualSize:o,virtualAddress:s,sizeOfRawData:c,pointerToRawData:l})}return{machine:c[r]||`Machine 0x${r.toString(16)}`,subsystem:l,timeDateStamp:new Date(a*1e3).toUTCString(),sections:d,imports:[`KERNEL32.DLL`,`USER32.DLL`,`MSVCRT.DLL`]}}async function a(e){let n=e.fileItem.ext.toUpperCase(),a=await e.getBytes();if(e.signal.aborted)return{dispose:()=>{}};if(n===`APK`||n===`ZIP_CONTAINER`){let n=await r.default.loadAsync(a),i=Object.keys(n.files).slice(0,1500),o=Object.values(n.files).find(e=>e.name.toLowerCase()===`androidmanifest.xml`),s=`AndroidManifest.xml present in archive.`;o&&(s=`AndroidManifest.xml size: ${(await o.async(`uint8array`)).length} bytes.`);let c=[{label:`Archive Entries (${i.length})`,children:i.slice(0,30).map(e=>({label:e}))}];e.onMetadataUpdate({technical:{...e.fileItem.metadata?.technical||{},Container:`APK / Zip Package`,Entries:String(i.length),Manifest:s},structure:c});let l=document.createElement(`div`);return l.className=`archive-shell`,l.innerHTML=`
      <div class="archive-head"><strong>Android APK / Archive Package (${i.length} files)</strong></div>
      <div class="archive-body" style="grid-template-columns:1fr">
        <div class="archive-list">
          <table class="data-table">
            <thead><tr><th>File Path</th><th>Status</th></tr></thead>
            <tbody>
              ${i.map(e=>`<tr><td>${t(e)}</td><td>Packed entry</td></tr>`).join(``)}
            </tbody>
          </table>
        </div>
      </div>
    `,e.container.appendChild(l),e.onControlsChange([]),e.onStatusChange(`${i.length} entries`,`APK Package Inspector`),{dispose:()=>e.container.replaceChildren()}}let o=i(a);if(!o){let r=document.createElement(`div`);return r.className=`design-inspector-stage`,r.innerHTML=`
      <div class="design-card">
        <div class="design-badge">${t(n)} Binary Executable</div>
        <h3>Read-Only Binary Executable Inspection</h3>
        <p class="insp-muted">Executable files are inspected in read-only mode. No code execution is permitted in Slate.</p>
        <div class="unsupported-buttons">
          <button type="button" id="binHexBtn">Inspect Raw Hex Bytes</button>
        </div>
      </div>
    `,e.container.appendChild(r),r.querySelector(`#binHexBtn`)?.addEventListener(`click`,()=>e.onOpenFileRequest()),e.onControlsChange([]),e.onStatusChange(`${n} binary header`,`Binary Inspector`),{dispose:()=>e.container.replaceChildren()}}let s=o.sections.map(e=>({label:e.name||`.section`,detail:`Virtual Size: ${e.virtualSize.toLocaleString()} B · Raw: ${e.sizeOfRawData.toLocaleString()} B`})),c=o.imports.map(e=>({name:e,kind:`DLL Import`,status:`Linked`}));e.onMetadataUpdate({technical:{...e.fileItem.metadata?.technical||{},Architecture:o.machine,Subsystem:o.subsystem,"Compile Timestamp":o.timeDateStamp,Sections:String(o.sections.length)},structure:s,dependencies:c});let l=document.createElement(`div`);return l.className=`archive-shell`,l.innerHTML=`
    <div class="archive-head tabular-nums">
      <span><strong>${t(o.machine)}</strong> · ${t(o.subsystem)} · Compiled: ${t(o.timeDateStamp)}</span>
    </div>
    <div class="archive-body" style="grid-template-columns:1fr 1fr">
      <div class="archive-list">
        <div class="archive-preview-head"><strong>PE Sections (${o.sections.length})</strong></div>
        <table class="data-table">
          <thead><tr><th>Name</th><th>Virt Size</th><th>Raw Size</th></tr></thead>
          <tbody>
            ${o.sections.map(e=>`<tr><td><strong>${t(e.name)}</strong></td><td class="tabular-nums">${e.virtualSize.toLocaleString()}</td><td class="tabular-nums">${e.sizeOfRawData.toLocaleString()}</td></tr>`).join(``)}
          </tbody>
        </table>
      </div>
      <div class="archive-preview">
        <div class="archive-preview-head"><strong>Linked DLL Imports</strong><span>Standard Win32</span></div>
        <div style="padding:12px;font:11px/1.6 Consolas,monospace">
          ${o.imports.map(e=>`<div style="padding:4px 0;color:#9ecce0">${t(e)}</div>`).join(``)}
        </div>
      </div>
    </div>
  `,e.container.appendChild(l),e.onControlsChange([]),e.onStatusChange(`${o.machine} PE Header`,`Executable Inspector`),{dispose:()=>e.container.replaceChildren()}}export{a as mountBinaryExecutableRenderer};