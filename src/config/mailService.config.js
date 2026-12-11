const nodemailer = require("nodemailer");

class MailService {
  static transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });

  static #wrap(title, body) {
    return `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:20px;border:1px solid #eee;border-radius:8px">
        <h2 style="color:#6b21a8">${title}</h2>
        ${body}
        <p style="color:#888;font-size:12px;margin-top:24px">AstroGati</p>
      </div>`;
  }

  static #details(a) {
    return `
      <p><b>Astrologer:</b> ${a.astrologerName}</p>
      <p><b>Date:</b> ${a.date}</p>
      <p><b>Time:</b> ${a.timeSlot}</p>`;
  }

  static async send(to, subject, html) {
    try {
      await this.transporter.sendMail({ from: process.env.MAIL_FROM, to, subject, html });
    } catch (err) {
      console.error("Mail send failed:", err.message);
    }
  }

  static appointmentApplied(user, a) {
    return this.send(
      user.email,
      "Appointment request received",
      this.#wrap("Appointment Requested", `
        <p>Hi ${user.name || ""}, tomar appointment request pathano hoyeche. Admin approve korle abar mail pabe.</p>
        ${this.#details(a)}
        <p><b>Status:</b> Pending</p>`)
    );
  }

  static appointmentApproved(user, a) {
    return this.send(
      user.email,
      "Appointment approved ✅",
      this.#wrap("Appointment Approved", `
        <p>Hi ${user.name || ""}, tomar appointment <b>approve</b> hoyeche.</p>
        ${this.#details(a)}
        ${a.meetingLink ? `<p><b>Meeting link:</b> <a href="${a.meetingLink}">${a.meetingLink}</a></p>` : ""}
        ${a.adminNote ? `<p><b>Note:</b> ${a.adminNote}</p>` : ""}`)
    );
  }

  static appointmentRejected(user, a) {
    return this.send(
      user.email,
      "Appointment rejected",
      this.#wrap("Appointment Rejected", `
        <p>Hi ${user.name || ""}, dukkhito, tomar appointment request ti approve kora jayni.</p>
        ${this.#details(a)}
        ${a.adminNote ? `<p><b>Reason:</b> ${a.adminNote}</p>` : ""}
        <p>Onno date/slot e abar apply korte paro.</p>`)
    );
  }
}

module.exports = MailService;