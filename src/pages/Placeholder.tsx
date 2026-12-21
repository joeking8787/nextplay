import { useParams } from 'react-router';

import styles from './Placeholder.module.css';

export function Placeholder({ screen }: { screen: string }) {
  const params = useParams();
  const detail = Object.entries(params)
    .map(([key, value]) => `${key}: ${value}`)
    .join(' · ');

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{screen}</h1>
      {detail && <p className={styles.detail}>{detail}</p>}
      <p className={styles.note}>Placeholder. This screen is built in a later milestone.</p>
    </main>
  );
}
