import nodemailer from 'nodemailer';

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendVerificationEmail(to: string, code: string) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn("⚠️ SMTP credentials not found. Email not sent.");
    return false;
  }

  const from = process.env.SMTP_FROM || `"DOTICO" <${process.env.SMTP_USER}>`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 10px;">
      <h2 style="color: #00397c; text-align: center;">Verifica tu cuenta en DOTICO</h2>
      <p style="font-size: 16px; color: #333;">Hola,</p>
      <p style="font-size: 16px; color: #333;">Gracias por registrarte en nuestra tienda. Para completar tu creación de cuenta y asegurar que tienes acceso al correo, ingresa el siguiente código de verificación:</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <span style="display: inline-block; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #00397c; background-color: #f4f4f4; padding: 15px 30px; border-radius: 8px;">
          ${code}
        </span>
      </div>
      
      <p style="font-size: 14px; color: #666;">Si no creaste una cuenta en nuestra tienda, puedes ignorar de forma segura este correo.</p>
      <hr style="border: 0; border-top: 1px solid #eaeaea; margin: 30px 0;">
      <p style="font-size: 12px; color: #999; text-align: center;">© ${new Date().getFullYear()} DOTICO. Todos los derechos reservados.</p>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject: '🛠️ Tu Código de Verificación - DOTICO',
      text: `Tu código de verificación de DOTICO es: ${code}`,
      html,
    });
    console.log('Mensaje enviado: %s', info.messageId);
    return true;
  } catch (error) {
    console.error('Error enviando correo SMTP:', error);
    return false;
  }
}

export async function sendContactEmail(name: string, phone: string, email: string, message: string) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn("⚠️ SMTP credentials not found. Email not sent.");
    return false;
  }

  const to = process.env.SMTP_USER; // Send to admin
  const from = process.env.SMTP_FROM || `"DOTICO Contacto" <${process.env.SMTP_USER}>`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 10px;">
      <h2 style="color: #00397c;">Nuevo mensaje de contacto</h2>
      <p><strong>Nombre:</strong> ${name}</p>
      <p><strong>Teléfono:</strong> ${phone}</p>
      <p><strong>Correo Electrónico:</strong> ${email}</p>
      <p><strong>Mensaje:</strong></p>
      <div style="background-color: #f4f4f4; padding: 15px; border-radius: 8px;">
        ${message.replace(/\n/g, '<br/>')}
      </div>
      <hr style="border: 0; border-top: 1px solid #eaeaea; margin: 30px 0;">
      <p style="font-size: 12px; color: #999; text-align: center;">© ${new Date().getFullYear()} DOTICO.</p>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject: `Nuevo Contacto WEB: ${name}`,
      replyTo: email,
      text: `Mensaje de ${name}\nTeléfono: ${phone}\nCorreo: ${email}\n\nMensaje:\n${message}`,
      html,
    });
    console.log('Mensaje de contacto enviado: %s', info.messageId);
    return true;
  } catch (error) {
    console.error('Error enviando correo de contacto:', error);
    return false;
  }
}
