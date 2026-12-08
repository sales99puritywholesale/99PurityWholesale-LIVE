/** "Continue with Google", under the password form of the sign-in and sign-up pages. */
export function GoogleButton({ action, label, next, from, disabled }: { action: (data: FormData) => Promise<void>; label: string; next: string; from: 'login' | 'signup'; disabled?: boolean }) {
  return (
    <>
      <p className="my-5 flex items-center gap-4 text-sm text-slate-500 before:h-px before:flex-1 before:bg-slate-200 after:h-px after:flex-1 after:bg-slate-200">or</p>
      <form action={action}>
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="from" value={from} />
        <button type="submit" disabled={disabled} className="flex h-[52px] w-full items-center justify-center gap-3 rounded-full border border-slate-200 bg-white text-[15px] font-semibold text-slate-900 transition-all hover:-translate-y-0.5 hover:shadow-md disabled:pointer-events-none disabled:opacity-50">
          <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
            <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2 5-4.4 6.6v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.1z" />
            <path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.4l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.3-9H4.4v5.7C8 41.1 15.4 46 24 46z" />
            <path fill="#FBBC05" d="M11.7 28.2c-.4-1.3-.7-2.7-.7-4.2s.3-2.9.7-4.2v-5.7H4.4C2.9 17.1 2 20.4 2 24s.9 6.9 2.4 9.9l7.3-5.7z" />
            <path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.4 2 8 6.9 4.4 14.1l7.3 5.7c1.8-5.2 6.6-9 12.3-9z" />
          </svg>
          {label}
        </button>
      </form>
    </>
  );
}
