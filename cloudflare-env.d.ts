declare namespace Cloudflare {
 interface Env {
  DB?:D1Database;
  TIVORO_DATABASE_URL?:string;DATABASE_URL?:string;POSTGRES_URL?:string;
  ADMIN_EMAILS?:string;ENQUIRY_TOKEN_SECRET?:string;PUBLIC_SITE_ORIGIN?:string;
  ENQUIRY_EMAIL_TO?:string;ENQUIRY_EMAIL_FROM?:string;RESEND_API_KEY?:string;
 }
}
