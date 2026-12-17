import { ImageResponse } from 'next/og';
import { CONTENT, pickLocale } from './content';

/**
 * Open Graph card for /services/label-design, rendered as a real 1200x630 PNG
 * in whichever locale the page is served in.
 *
 * It is an original annotated diagram of a generic vial label layout showing the
 * bleed, the trim and the safe area, in the site's visual language. No client
 * work, no real brand names and no stock photography, per the asset rule in the
 * approved content file.
 *
 * Next wires this into og:image and twitter:image automatically, so the page's
 * generateMetadata does not set an image URL of its own.
 *
 * Satori accepts only "solid" and "dashed" border styles, so the safe margin is
 * distinguished from the bleed by color and weight rather than by a dotted line.
 */
export const runtime = 'edge';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export function generateImageMetadata({ params }: { params: { locale: string } }) {
  const c = CONTENT[pickLocale(params?.locale)];
  return [{ id: 'card', size, contentType, alt: c.meta.ogImageAlt }];
}

const INK = '#0B0F14';
const TEAL = '#0B6F7B';

function Legend({
  swatch,
  label,
  note,
}: {
  swatch: React.CSSProperties;
  label: string;
  note: string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
      <div style={{ ...swatch, width: 34, height: 34, marginTop: 4, display: 'flex' }} />
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 26, color: INK, fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 19, color: INK, opacity: 0.55, marginTop: 2 }}>{note}</div>
      </div>
    </div>
  );
}

export default function Image({ params }: { params: { locale: string } }) {
  const c = CONTENT[pickLocale(params?.locale)];
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#FFFFFF',
          padding: 64,
          alignItems: 'center',
          gap: 56,
        }}
      >
        {/* Bleed, trim and safe area as three nested boundaries */}
        <div
          style={{
            display: 'flex',
            width: 420,
            height: 300,
            border: `3px dashed ${TEAL}`,
            background: 'rgba(11,111,123,0.10)',
            padding: 22,
          }}
        >
          <div
            style={{
              display: 'flex',
              flex: 1,
              border: `3px solid ${INK}`,
              background: 'rgba(11,111,123,0.16)',
              padding: 30,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                border: '2px dashed rgba(11,15,20,0.55)',
                padding: 20,
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', width: 150, height: 14, background: 'rgba(11,15,20,0.75)' }} />
              <div style={{ display: 'flex', width: 96, height: 9, background: 'rgba(11,15,20,0.4)' }} />
              <div style={{ display: 'flex', width: 180, height: 8, background: 'rgba(11,15,20,0.25)', marginTop: 10 }} />
              <div style={{ display: 'flex', width: 140, height: 8, background: 'rgba(11,15,20,0.25)' }} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 26 }}>
          <div style={{ display: 'flex', fontSize: 44, lineHeight: 1.12, color: INK, letterSpacing: -1.4 }}>
            {c.meta.ogTitle}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <Legend
              swatch={{ border: `3px dashed ${TEAL}`, background: 'rgba(11,111,123,0.10)' }}
              label={c.og.bleed[0]}
              note={c.og.bleed[1]}
            />
            <Legend
              swatch={{ border: `3px solid ${INK}`, background: 'rgba(11,111,123,0.16)' }}
              label={c.og.trim[0]}
              note={c.og.trim[1]}
            />
            <Legend
              swatch={{ border: '2px dashed rgba(11,15,20,0.55)', background: '#FFFFFF' }}
              label={c.og.safe[0]}
              note={c.og.safe[1]}
            />
          </div>
          <div style={{ display: 'flex', fontSize: 21, color: INK, opacity: 0.5, marginTop: 4 }}>
            99 Purity Wholesale
          </div>
        </div>
      </div>
    ),
    size
  );
}
