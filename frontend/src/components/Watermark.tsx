import CodeIcon from '@mui/icons-material/Code'
import styles from './Watermark.module.css'

const DEVELOPER_NAME = 'Nazareno Carlesso'

export default function Watermark() {
    if (import.meta.env.VITE_APP_ENV !== 'dev') {
        return null
    }

    return (
        <aside className={styles.watermark} aria-label="Application version watermark">
            <span className={styles.dot} aria-hidden="true" />
            <span className={styles.version}>v{__APP_VERSION__}</span>
            <span className={styles.sep} aria-hidden="true">
                ·
            </span>
            <span className={styles.author}>
                <CodeIcon className={styles.codeIcon} aria-hidden="true" />
                <span>{DEVELOPER_NAME}</span>
            </span>
        </aside>
    )
}
