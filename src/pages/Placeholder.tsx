import ui from '../components/ui.module.css';

export function Placeholder({ screen }: { screen: string }) {
  return (
    <main className={ui.page}>
      <h1 className={ui.title}>{screen}</h1>
      <p className={ui.muted}>Placeholder. This screen is built in a later milestone.</p>
    </main>
  );
}
