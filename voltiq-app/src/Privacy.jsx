import { Link } from "react-router-dom";
import "./Privacy.css";

export default function Privacy() {
  return (
    <div className="voltiq-privacy-page">
      <main id="main-content" className="voltiq-privacy-page__main">
        <h1 className="voltiq-privacy-page__title">Privacy policy</h1>
        <p className="voltiq-privacy-page__lede">
          Voltiq is a client-side tool for estimating electricity breakdowns. This page describes what we collect and how
          it is used. Last updated April 2026.
        </p>

        <section className="voltiq-privacy-page__section" aria-labelledby="p-info">
          <h2 id="p-info">Information you enter</h2>
          <p>
            Questions you answer in the estimator (zip, utility, home details, appliances, optional bill amounts) are
            processed to produce your breakdown. Unless you use features that call our server or a third-party API, those
            inputs may remain in your browser only for the duration of your session.
          </p>
        </section>

        <section className="voltiq-privacy-page__section" aria-labelledby="p-bill">
          <h2 id="p-bill">Bill photos &amp; model requests</h2>
          <p>
            If you upload a bill image or use AI-assisted features, that content may be sent to configured backend or
            third-party services solely to extract or generate estimates. Do not upload bills if you are uncomfortable
            with that processing. See the{" "}
            <Link to="/disclaimer" className="voltiq-privacy-page__a">
              disclaimer
            </Link>{" "}
            for limitations.
          </p>
        </section>

        <section className="voltiq-privacy-page__section" aria-labelledby="p-storage">
          <h2 id="p-storage">Local storage</h2>
          <p>
            We may store your theme preference (light/dark) in your browser&apos;s <code>localStorage</code> so the site
            remembers your choice. We do not use that data for advertising.
          </p>
        </section>

        <section className="voltiq-privacy-page__section" aria-labelledby="p-contact">
          <h2 id="p-contact">Contact</h2>
          <p>
            For privacy questions, contact the site operator through the channel they provide for this project. This
            policy may be updated as the product evolves.
          </p>
        </section>

        <p className="voltiq-privacy-page__back">
          <Link to="/" className="voltiq-privacy-page__a">
            ← Back to home
          </Link>
        </p>
      </main>
    </div>
  );
}
