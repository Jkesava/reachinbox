export async function withBackoff<T>(fn: () => Promise<T>, tries = 5): Promise<T> {
  let delay = 500;
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (e) {
      attempt++;
      if (attempt >= tries) throw e;
      await new Promise(r => setTimeout(r, delay));
      delay *= 2;
    }
  }
}
