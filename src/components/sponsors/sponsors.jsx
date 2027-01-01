import sponsors from '@/config/sponsors';
import styles from './sponsors.module.css';

export default function Sponsors()
{
  if (!sponsors.length) return null;
  return (
    <section className={styles.sponsors} aria-label="Quảng cáo">
      <p className={styles.label}>Quảng cáo</p>
      <div className={styles.row}>
        {sponsors.map((item) => (
          <a
            key={item.link}
            href={item.link}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className={styles.card}
            title={item.alt}
          >
            <img src={item.image} alt={item.alt} loading="lazy" />
          </a>
        ))}
      </div>
    </section>
  );
}
