import { site } from "@/content/site.ts";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main id="main" className={styles.wrap}>
      <h1 className={styles.title}>{site.name}</h1>
      <p className={styles.line}>{site.coreLine}</p>
    </main>
  );
}
