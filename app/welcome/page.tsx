import Link from "next/link";
import Icon from "../Icon";
import HeroBackground from "../HeroBackground";

const tasks = [
    ["Send the onboarding brief", "Me · Dec 27", "medium", "Medium"],
    ["Share research summary with Sam", "Sam · Dec 31", "high", "High"],
    ["Check API latency metrics", "Owner missing", "warn", "⚠ Check this"],
];

export default function Welcome() {
    return (
        <main className="landing">
            <header className="topbar">
                <div className="brand"><span className="mark"><Icon name="logo" /></span>Noted</div>
                <nav>
                    <a href="#items">Action items</a>
                    <a href="#plan">Plan my day</a>
                    <a href="#start">Get started</a>
                </nav>
                <Link className="btn" href="/login">Open Noted</Link>
            </header>

            <section className="split hero">
                <HeroBackground />
                <div className="stack">
                    <h1>Turn messy notes into a calm day.</h1>
                    <p className="muted">Paste raw notes. Noted extracts action items with owners and due dates,
                        flags missing details and plans your focus hours.</p>
                    <div className="row">
                        <Link className="btn" href="/login"><Icon name="spark" />Try with your notes</Link>
                    </div>
                </div>
                <div className="card">
                    <p className="source muted">“I’ll send the onboarding brief tomorrow. Sam needs the research
                        summary by Thursday, and someone should check API latency.”</p>
                    {tasks.map(([title, meta, tone, label]) => (
                        <div key={title} className="sample row between">
                            <div>{title}<p className="muted">{meta}</p></div>
                            <span className={`pill ${tone}`}>{label}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section id="items" className="split">
                <div className="card">
                    <h3>Confirm extracted action items</h3>
                    <div className="sample row between">
                        Check API latency metrics<span className="pill warn">⚠ Check this</span>
                    </div>
                </div>
                <div className="stack">
                    <h2>Spot missing owners before they slip.</h2>
                    <p className="muted">When a note leaves an owner or date vague, Noted highlights it so you
                        can fill it in before saving.</p>
                </div>
            </section>

            <section id="plan" className="split">
                <div className="stack">
                    <h2>Plan around the hours you actually have.</h2>
                    <p className="muted">Enter your hours and get a numbered plan with a short reason for each task.</p>
                </div>
                <div className="card">
                    <h3>Plan my day</h3>
                    <ol className="plan">
                        <li><div>Send the onboarding brief<p className="muted">Due tomorrow.</p></div></li>
                        <li><div>Review roadmap milestones<p className="muted">High priority and overdue.</p></div></li>
                    </ol>
                </div>
            </section>

            <section id="start" className="card center">
                <h2>Less sorting, clearer days.</h2>
                <Link className="btn" style={{ justifySelf: "center" }} href="/login">Open Noted</Link>
            </section>
            <footer className="row between muted">
                <span>Noted · Personal AI organiser</span>
                <a href="#">Back to top</a>
            </footer>
        </main>
    );
}