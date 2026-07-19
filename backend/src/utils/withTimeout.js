// Races a promise against a timer. If the timer wins, we reject with a
// tagged TIMEOUT error instead of letting the caller hang forever. Any
// service that calls an external API we don't want to wait on
// indefinitely (Gemini generation, Gemini-based location detection,
// Unsplash image search) uses this same helper.
export function withTimeout(promise, ms, timeoutMessage) {
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      const error = new Error(timeoutMessage);
      error.code = "TIMEOUT";
      reject(error);
    }, ms);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
}
