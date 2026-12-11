import {createHash} from 'node:crypto';
export const DOCUMENT_BUCKET='kamog-marketplace-order-documents';
export const DOCUMENT_LIMIT=2000000;
export const DOCUMENT_KINDS=['quotation','invoice','receipt','artwork-proof'];
export function validateDocument(input){
 const {kind,reference,filename,data}=input;
 if(!DOCUMENT_KINDS.includes(kind)||typeof reference!=='string'||!reference.trim()||reference.length>100||/[\x00-\x1f\x7f]/.test(reference))throw Error('Select a document type and enter its reference.');
 if(typeof filename!=='string'||filename.length>140||!(/^[A-Za-z0-9][A-Za-z0-9._ -]*\.pdf$/i.test(filename)))throw Error('Use a PDF filename containing letters, numbers, spaces, dots, underscores or hyphens.');
 if(typeof data!=='string'||data.length>Math.ceil(DOCUMENT_LIMIT/3)*4||!(/^[A-Za-z0-9+/]+={0,2}$/.test(data)))throw Error('Select a PDF up to 2 MB.');
 const bytes=Buffer.from(data,'base64');if(bytes.length<12||bytes.length>DOCUMENT_LIMIT||bytes.subarray(0,5).toString()!=='%PDF-'||!bytes.subarray(-1024).includes(Buffer.from('%%EOF')))throw Error('The file is not a supported PDF.');
 return {kind,reference:reference.trim(),filename,bytes,sha256:createHash('sha256').update(bytes).digest('hex')};
}
export function validateDecision(decision,message){if(!['approved','revision-requested'].includes(decision))throw Error('Choose approve or request revisions.');if(typeof message!=='string'||message.length>2000||message.includes('\0'))throw Error('Use up to 2,000 characters.');message=message.trim();if(decision==='revision-requested'&&!message)throw Error('Describe the changes required.');return {decision,message};}
export const documentObject=(order,doc)=>`${order}/${doc}.pdf`;
