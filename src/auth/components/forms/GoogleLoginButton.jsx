import { useEffect, useRef, useState } from "react";

const GOOGLE_SCRIPT = "https://accounts.google.com/gsi/client";

function GoogleLoginButton({ onCredential, disabled = false }) {
  const buttonRef = useRef(null);
  const [error, setError] = useState("");
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || !buttonRef.current) return undefined;
    const render = () => {
      window.google?.accounts.id.initialize({ client_id: clientId, callback: ({ credential }) => onCredential?.(credential), auto_select: false });
      window.google?.accounts.id.renderButton(buttonRef.current, { theme: "outline", size: "medium", width: 320, text: "continue_with", shape: "rectangular" });
    };
    const existing = document.querySelector(`script[src="${GOOGLE_SCRIPT}"]`);
    if (window.google) { render(); return undefined; }
    const script = existing || Object.assign(document.createElement("script"), { src: GOOGLE_SCRIPT, async: true, defer: true });
    script.onload = render; script.onerror = () => setError("Google Sign-In could not load");
    if (!existing) document.head.appendChild(script);
    return () => { if (script.onload === render) script.onload = null; };
  }, [clientId, onCredential]);

  if (!clientId) return <p className="text-center text-[10px] text-slate-400">
    Google Sign-In is not configured.
  </p>;
  return <div className={disabled ? "pointer-events-none opacity-60" : ""}>
    <div ref={buttonRef} className="flex justify-center" />
    {error && <p className="mt-1 text-center text-[10px] text-red-500">{error}</p>}
  </div>;
}

export default GoogleLoginButton;

