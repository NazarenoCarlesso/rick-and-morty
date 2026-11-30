import { Link } from 'react-router'

export default function Error() {
    return (
        <main className="r about-page">
            <section className="glass about-card" style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
                <p className="about-eyebrow">Error 404</p>
                <h1>Dimension not found</h1>
                <p>You weren&apos;t supposed to see this. Return to the home portal and forget everything.</p>
                <Link className="btn g" to="/home">
                    Return Home
                </Link>
            </section>
        </main>
    )
}
