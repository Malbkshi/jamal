/**
 * Emits schema.org JSON-LD. The payload is serialised from objects we build
 * ourselves, with `<` escaped so a stray character can never close the tag.
 */
export default function JsonLd({ data }: { data: object | object[] }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
