import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { richText } from "./linkify";

const html = (t: string, q = "") => renderToStaticMarkup(<>{richText(t, q)}</>);

describe("richText", () => {
  it("links urls and phones", () => {
    expect(html("смотри https://baitech.kg/x.")).toContain('href="https://baitech.kg/x"');
    expect(html("www.site.kg")).toContain('href="https://www.site.kg"');
    expect(html("звони +996 700 123 456")).toContain('href="tel:+996700123456"');
  });
  it("leaves sums and dates alone", () => {
    expect(html("1 000 м, 12.12.2026")).not.toContain("<a");
  });
  it("highlights search", () => {
    expect(html("Кабель UTP", "кабель")).toContain("<mark");
  });
});
