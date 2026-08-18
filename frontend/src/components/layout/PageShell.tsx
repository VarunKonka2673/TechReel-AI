/**
 * PageShell — Main page wrapper with mesh gradient background and main landmark.
 */

interface PageShellProps {
  children: React.ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  return (
    <>
      {/* Static mesh gradient — no animation, just depth */}
      <div className="mesh-bg" aria-hidden="true" />

      <main
        id="main-content"
        className="page-content"
        role="main"
        aria-label="TechReel AI main content"
      >
        {children}
      </main>
    </>
  );
}
