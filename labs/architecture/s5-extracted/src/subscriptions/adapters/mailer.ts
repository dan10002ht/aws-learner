export const outbox: { to: string; subject: string }[] = [];

export async function sendMail(to: string, subject: string) {
  outbox.push({ to, subject });
}
