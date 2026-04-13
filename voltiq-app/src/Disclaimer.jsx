import "./Disclaimer.css";

export default function Disclaimer() {
  return (
    <div className="voltiq-disclaimer-page">
      <main id="main-content" className="voltiq-disclaimer-page__main">
        <h1 className="voltiq-disclaimer-page__title">Disclaimer &amp; limitations</h1>
        <p className="voltiq-disclaimer-page__lede">
          Voltiq is built to help you reason about electricity costs—not to replace your utility, an on-site audit, or
          professional engineering advice.
        </p>

        <section className="voltiq-disclaimer-page__section" aria-labelledby="d-estimates">
          <h2 id="d-estimates">Estimates &amp; modeling</h2>
          <p>
            Breakdowns combine your answers with a language model. Unless you anchor the monthly total to a real bill
            amount, numbers are <strong>educated estimates</strong> and may differ from your actual usage and charges.
          </p>
        </section>

        <section className="voltiq-disclaimer-page__section" aria-labelledby="d-phantom">
          <h2 id="d-phantom">Phantom (standby) load</h2>
          <p>
            Every device draws some power when idle, but standby use varies by model, age, firmware updates, and how
            outlets are wired. Without measuring at the plug or breaker with a meter, no software can know your exact
            phantom load—Voltiq uses typical ranges only.
          </p>
        </section>

        <section className="voltiq-disclaimer-page__section" aria-labelledby="d-utility">
          <h2 id="d-utility">Utility base charges, taxes &amp; riders</h2>
          <p>
            Many utilities add <strong>fixed monthly charges</strong>, storm or fuel riders, franchise fees, and taxes
            that are not simple “kWh × rate.” For example, <strong>TECO (Tampa Electric)</strong> and other providers may
            list storm-cost recovery, fuel adjustments, and separate line items that won’t match a single $/kWh figure on
            your bill summary.
          </p>
          <p>
            Voltiq cannot predict those line items without your <strong>actual bill PDF or photo</strong>. When you only
            enter an average rate, totals may diverge from what the utility prints—even when the model’s usage split is
            directionally useful.
          </p>
        </section>

        <section className="voltiq-disclaimer-page__section" aria-labelledby="d-ocr">
          <h2 id="d-ocr">Bill photo &amp; OCR</h2>
          <p>
            Optional bill upload uses AI vision to read totals, kWh, and rate hints from a photo. Glare, folds, low light,
            or multi-page bills can cause mistakes. <strong>Always verify</strong> extracted numbers against your
            statement before relying on them.
          </p>
        </section>

        <section className="voltiq-disclaimer-page__section" aria-labelledby="d-colors">
          <h2 id="d-colors">Color bands on your breakdown</h2>
          <p>
            Green / amber / red tiers on categories are <strong>rules of thumb</strong> based on monthly cost bands
            ($20 / $50). They are not safety ratings and not utility-official classifications.
          </p>
        </section>

        <section className="voltiq-disclaimer-page__section" aria-labelledby="d-api">
          <h2 id="d-api">AI &amp; your data</h2>
          <p>
            Bill photo reading and the breakdown use Anthropic&apos;s API. Your <strong>API key stays on the server</strong>{" "}
            (or in your local dev config)—it is not embedded in the public web app. Do not paste API keys into the browser
            or share them in screenshots.
          </p>
        </section>

        <section className="voltiq-disclaimer-page__section" aria-labelledby="d-affiliate">
          <h2 id="d-affiliate">Amazon Associates</h2>
          <p>
            Product links under savings tips are <strong>Amazon Associates</strong> search links. Voltiq may earn a
            commission on qualifying purchases—at no extra cost to you. Amazon and the Amazon logo are trademarks of
            Amazon.com, Inc. or its affiliates.
          </p>
        </section>

        <section className="voltiq-disclaimer-page__section" aria-labelledby="d-solar">
          <h2 id="d-solar">Solar &amp; contractor links</h2>
          <p>
            Links to solar installers or programs are <strong>informational</strong> unless Voltiq is enrolled in a
            partner lead program. Earning lead fees (where companies pay per qualified inquiry) requires separate contracts
            and approved tracking—those are not automatic from adding a button.
          </p>
        </section>

        <p className="voltiq-disclaimer-page__foot">
          <Link to="/app">Run the breakdown</Link>
          {" · "}
          <Link to="/">Landing</Link>
        </p>
      </main>
    </div>
  );
}
