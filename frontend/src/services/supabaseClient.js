import { createClient } from "@supabase/supabase-js";

/*
  supabaseClient.js
  -----------------
  A single Supabase client for the whole app, plus the "anonymous
  session" plumbing every Supabase-backed storage module needs.

  Anonymous auth, not a login form: the brief requires that users
  never have to create an account. Supabase's signInAnonymously()
  gives each browser a REAL auth.users row (with a stable UUID) behind
  the scenes, with no email/password/UI involved — that UUID is what
  every Row Level Security policy in supabase/schema.sql checks against
  (`auth.uid() = user_id`), so each device's saved places / trip
  history / search history stay private without any signup step.
  supabase-js persists that session in LocalStorage itself, so
  signInAnonymously() only actually runs once per browser, ever.

  Optional by design: VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are
  allowed to be unset (e.g. local dev without a Supabase project yet).
  `isSupabaseConfigured` is what every storage module checks BEFORE
  trying to reach Supabase, so a missing config falls straight through
  to LocalStorage instead of attempting (and failing) a network call.
*/

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// Memoized so concurrent callers (e.g. several AttractionCards
// mounting at once) share the same in-flight sign-in instead of each
// triggering their own signInAnonymously() call.
let anonymousUserIdPromise = null;

export function getAnonymousUserId() {
  if (!isSupabaseConfigured) return Promise.resolve(null);

  if (!anonymousUserIdPromise) {
    anonymousUserIdPromise = supabase.auth.getSession().then(async ({ data }) => {
      if (data.session?.user) return data.session.user.id;

      const { data: signInData, error } = await supabase.auth.signInAnonymously();
      if (error) throw error;
      return signInData.user.id;
    });

    // If sign-in fails (network down, project misconfigured, etc.),
    // don't leave a rejected promise memoized forever — the next
    // caller should get a fresh attempt, not an instantly-rejected one.
    anonymousUserIdPromise.catch(() => {
      anonymousUserIdPromise = null;
    });
  }

  return anonymousUserIdPromise;
}
