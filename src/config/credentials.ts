import './environment';

export function getCredentials(): { email: string; password: string } {
  const email = process.env.KYSANA_EMAIL;
  const password = process.env.KYSANA_PASSWORD;
  if (!email || !password) throw new Error('Set KYSANA_EMAIL and KYSANA_PASSWORD to run authenticated tests');
  return { email, password };
}
