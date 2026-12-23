import type { CSSProperties, ReactNode } from "react";
import styles from "./faq-drawer.module.css";
import { translator } from "../../lib/i18n";

/**
 * FAQ Drawer — a card-index drawer of questions, adapted from the Tactile UI
 * "FAQ Index" block to Hauszy's palette and type.
 *
 * Each question is typed along an index card's top edge with its topic on a
 * staggered tab. Opening one lifts it out of the drawer and shows the answer
 * on the card's ruled face. Cards further back sit a shade darker and a hair
 * narrower.
 *
 * Mechanism: native <details>/<summary>, so it needs no client JavaScript and
 * works as a server component. Every answer is in the server-rendered HTML,
 * closed or not, so crawlers read it all; browsers also open a closed card
 * for find-in-page and #anchor / text-fragment links. Cards share a `name`, so opening one closes the
 * others (set `single={false}` to allow several open). The face opens through
 * the platform's details-content transition where supported, and opens
 * instantly elsewhere or under reduced motion.
 */

export type FaqItem = {
  question: string;
  answer: string;
  /** Short subject shown on the card's tab, e.g. "Pricing". */
  topic?: string | null;
  /** Anchor for linking to this question (#id); match it in any FAQPage schema. */
  id?: string;
  /** Language of this card's text when it differs from the page (e.g. an English admin FAQ on a Korean page). */
  lang?: string;
};

export type FaqDrawerProps = {
  items: FaqItem[];
  /** Replaces the default label/title/lead column with your own markup. */
  heading?: ReactNode;
  label?: string;
  title?: ReactNode;
  lead?: ReactNode;
  /** Text on the drawer front's label holder. */
  drawer?: string;
  /** Index of the card that starts open, or "none". */
  open?: number | "none";
  /** Opening one card closes the others. */
  single?: boolean;
  /** Shared <details> name; give each drawer on a page its own. */
  name?: string;
  askNote?: ReactNode;
  askLabel?: string;
  /** http(s), mailto, tel, a path or a #fragment. Anything else hides the key. */
  askHref?: string;
  id?: string;
  className?: string;
  style?: CSSProperties;
  /** Page language for the drawer's own text (a key of LOCALES); questions and answers are shown as given. */
  locale?: string;
};

/** Tabs sit at three stations along the top edge, as a filing clerk staggers them. */
const TAB_STATIONS = [0.04, 0.37, 0.7];

/** How far into the drawer a card stands: 0 at the front, 1 at the back. */
const depthOf = (i: number, n: number) => (n <= 1 ? 0 : (n - 1 - i) / (n - 1));

const cardNumber = (i: number) => `Q.${String(i + 1).padStart(2, "0")}`;

/** A link the Ask key may carry: a page, a path, mail or a phone — never a script. */
const safeHref = (href?: string) => {
  const value = String(href ?? "").trim();
  return /^(https?:\/\/|mailto:|tel:|\/|#|\.\/|\.\.\/)/i.test(value) ? value : null;
};

export function FaqDrawer({
  items,
  heading,
  label,
  title,
  lead,
  drawer,
  open = 0,
  single = true,
  name = "faq-drawer",
  askNote,
  askLabel,
  askHref,
  id,
  className,
  style,
  locale = "en",
}: FaqDrawerProps) {
  const t = translator(locale);
  label ??= t("Questions");
  title ??= t("Asked before you sign.");
  lead ??= t("The questions buyers ask most, filed where you can find them. Pull a card to read it.");
  drawer ??= t("FAQ");
  askLabel ??= t("Ask us");
  const cards = items.filter((item) => item.question?.trim() && item.answer?.trim());
  if (!cards.length) return null;
  const n = cards.length;
  const href = safeHref(askHref);

  return (
    <div id={id} className={[styles.root, className].filter(Boolean).join(" ")} style={style}>
      <div className={styles.wrap}>
        {/* A div, not <header>: host sites often style the bare header element. */}
        <div className={styles.head}>
          {heading ?? (
            <>
              <p className={styles.label}>
                <span aria-hidden="true" />
                {label}
              </p>
              <h2 className={styles.title}>{title}</h2>
              {lead && <p className={styles.lead}>{lead}</p>}
            </>
          )}
        </div>

        <div className={styles.cabinet}>
          <div className={styles.drawer}>
            <div className={styles.tray}>
              {cards.map((card, i) => {
                const topic = card.topic?.trim() || t("General");
                return (
                  <details
                    key={card.id ?? i}
                    id={card.id}
                    lang={card.lang}
                    className={styles.card}
                    name={single ? name : undefined}
                    open={open === i}
                    style={
                      {
                        "--depth": depthOf(i, n).toFixed(3),
                        "--tab-at": TAB_STATIONS[i % TAB_STATIONS.length],
                      } as CSSProperties
                    }
                  >
                    {/* data-sound: SiteSounds plays a paper page-flip for index cards. */}
                    <summary className={styles.edge} data-sound="page">
                      <span className={styles.tab} aria-hidden="true">
                        {topic}
                      </span>
                      <span className={styles.no} aria-hidden="true">
                        {cardNumber(i)}
                      </span>
                      {/* A real heading: crawlers and answer engines read it as the question. */}
                      <h3 className={styles.q}>{card.question}</h3>
                      <span className={styles.mark} aria-hidden="true" />
                    </summary>
                    <div className={styles.face}>
                      <p className={styles.a}>{card.answer}</p>
                      <p className={styles.filed} aria-hidden="true">
                        {locale === "en" ? (
                          <>Filed under {topic} · {cardNumber(i)}</>
                        ) : (
                          t("Filed under {topic} · {number}", { topic, number: cardNumber(i) })
                        )}
                      </p>
                    </div>
                  </details>
                );
              })}
            </div>
            <div className={styles.front} aria-hidden="true">
              <span className={styles.holder}>
                <span className={styles.holderCard}>{drawer}</span>
              </span>
              <span className={styles.pull} />
            </div>
          </div>

          {(askNote || href) && (
            <div className={styles.ask}>
              {askNote && <p className={styles.note}>{askNote}</p>}
              {href && (
                <a className={styles.key} href={href}>
                  {askLabel}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FaqDrawer;
