const cache = new Map<string, { expires: number; data: unknown }>();
let nextAllowed = 0;
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id")?.toUpperCase() || "";
  if (!/^CVE-\d{4}-\d{4,12}$/.test(id))
    return Response.json({ error: "Invalid CVE identifier." }, { status: 400 });
  const hit = cache.get(id);
  if (hit && hit.expires > Date.now()) return Response.json(hit.data);
  if (Date.now() < nextAllowed)
    return Response.json(
      { error: "Wait a few seconds before another public lookup." },
      { status: 429 },
    );
  nextAllowed = Date.now() + 6500;
  try {
    const res = await fetch(
      "https://services.nvd.nist.gov/rest/json/cves/2.0?cveIds=" + id,
      {
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(18000),
      },
    );
    if (!res.ok) throw Error("Upstream error");
    const data = (await res.json()).vulnerabilities?.[0]?.cve;
    if (!data || data.id !== id)
      return Response.json(
        { error: "No matching NVD entry." },
        { status: 404 },
      );
    const metric = [
      "cvssMetricV40",
      "cvssMetricV31",
      "cvssMetricV30",
      "cvssMetricV2",
    ]
      .map((k) => data.metrics?.[k]?.[0])
      .find((m) => m?.cvssData);
    const score = metric?.cvssData?.baseScore;
    const result = {
      review: typeof score === "number" && score >= 7,
      items: [
        ["Identifier", id],
        ["Status", data.vulnStatus || "Unknown"],
        ["Published", data.published || "Unknown"],
        ["Modified", data.lastModified || "Unknown"],
        [
          "CVSS",
          score == null
            ? "Not supplied"
            : score +
              " / 10 · v" +
              metric.cvssData.version +
              " · " +
              metric.source,
        ],
        [
          "Description",
          data.descriptions?.find((d: { lang: string }) => d.lang === "en")
            ?.value || "No English summary",
        ],
        ["Source", "https://nvd.nist.gov/vuln/detail/" + id],
        ["Retrieved", new Date().toISOString()],
        [
          "Scope",
          "Published metadata only. Score ≥7 prompts review. This does not establish whether a system is affected.",
        ],
      ],
    };
    if (cache.size >= 100) cache.clear();
    cache.set(id, { expires: Date.now() + 3600000, data: result });
    return Response.json(result);
  } catch {
    return Response.json(
      {
        error:
          "NVD did not respond successfully. Try later or use a local JSON summary.",
      },
      { status: 503 },
    );
  }
}
