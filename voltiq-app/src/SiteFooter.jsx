import { Link } from "react-router-dom";
import "./SiteFooter.css";

export default function SiteFooter() {
  return (
    <footer id="site-footer" className="voltiq-site-footer">
      <div className="voltiq-site-footer__inner">
        <div className="voltiq-site-footer__row voltiq-site-footer__row--meta">
          <p className="voltiq-site-footer__copy">© {new Date().getFullYear()} Voltiq. All rights reserved.</p>
          <p className="voltiq-site-footer__links">
            <Link to="/privacy">Privacy Policy</Link>
            <span aria-hidden="true"> · </span>
            <Link to="/disclaimer">Disclosures &amp; limitations</Link>
          </p>
        </div>
        <p className="voltiq-site-footer__disclosure">
          <strong>Independent tool.</strong> Voltiq is not affiliated with, endorsed by, or sponsored by TECO (Tampa
          Electric), Florida Power &amp; Light (FPL), Duke Energy Florida, or any other utility. Utility names appear
          only as examples for regional rates.
        </p>
        <p className="voltiq-site-footer__amazon">
          <strong>Amazon Associates.</strong> Voltiq is a participant in the Amazon Services LLC Associates Program, an
          affiliate advertising program designed to provide a means for sites to earn advertising fees by advertising
          and linking to Amazon.com and other Amazon sites. Product links may earn a commission at no extra cost to you.
        </p>
      </div>
    </footer>
  );
}
