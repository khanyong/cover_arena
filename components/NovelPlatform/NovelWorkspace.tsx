import type { ReactNode } from 'react';
import styles from '../../styles/NovelWorkspace.module.css';

export default function NovelWorkspace({ children }: { children: ReactNode }) {
  return <div className={styles.workspace}>{children}</div>;
}
