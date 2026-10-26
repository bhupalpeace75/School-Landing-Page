import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import nodemailer from "nodemailer";

export async function createSmtpTransport(
  port = Number(process.env.SMTP_PORT),
) {
  const hostname = process.env.SMTP_HOST!.trim();
  // Use the OS resolver. Some Windows networks block the separate DNS queries
  // Nodemailer normally uses, even when normal HTTPS and system DNS work.
  const address = isIP(hostname)
    ? hostname
    : (await lookup(hostname, { family: 4 })).address;
  return nodemailer.createTransport({
    host: address,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    tls: {
      servername: process.env.SMTP_TLS_SERVERNAME || hostname,
      minVersion: "TLSv1.2",
    },
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 12000,
    greetingTimeout: 12000,
    socketTimeout: 15000,
  });
}
