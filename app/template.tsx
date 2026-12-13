/** Re-mounts on every navigation, so each page arrives through the glass. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
