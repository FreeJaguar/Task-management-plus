export default function LoginPage() {
  return (
    <main className="container" style={{ maxWidth: 480, marginTop: '10vh' }}>
      <div className="card">
        <h2>Sign in</h2>
        <p style={{ color: '#4b5563' }}>Use your work account credentials.</p>
        <form action="/api/auth/login" method="post" className="grid">
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Password
            <input name="password" type="password" minLength={8} required />
          </label>
          <button type="submit">Login</button>
        </form>
      </div>
    </main>
  );
}
