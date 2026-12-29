import RoadStage from "@/components/road/RoadStage";
import "./auth.css";

/* Log in and sign up share this: the form first, the road beside it on wide
   screens. On phones the stage is hidden, so no 3D code is downloaded. */
export default function AuthLayout({ type, title, text, children }) {
  return (
    <main className="auth">
      <div className="auth-form">
        <div className="w-full max-w-md">
          <h1 className="badge-type text-4xl sm:text-5xl">{title}</h1>
          <p className="mt-3 text-lg text-soft">{text}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <div className="auth-stage">
        <RoadStage type={type} />
      </div>
    </main>
  );
}
