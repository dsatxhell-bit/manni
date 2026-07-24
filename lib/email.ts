import {Resend} from 'resend';
export async function sendEmail(input:{to:string;subject:string;html:string}){if(!process.env.RESEND_API_KEY)return {skipped:true};const r=new Resend(process.env.RESEND_API_KEY);return r.emails.send({from:process.env.RESEND_FROM_EMAIL!,...input})}
