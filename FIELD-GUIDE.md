# AEGIS · First investigation

Use the **Practice** switch for built-in examples. **My activity** accepts your own inputs. The two activity views stay separate. The examples contain no malware and require no real account credentials.

## 1. Password health

Choose Practice → Example 1 → Check strength. Compare Example 2. These are public examples and should never be reused. Under My activity, try a made-up candidate. The masked field clears after a successful estimate. No personal password event is saved. Do not test any password already used for a real account.

The local zxcvbn estimator produces an ordinal score from 0 to 4. It accounts for common words, dates, repeated characters, sequences and keyboard patterns. A 4 is not proof of safety. The separate 15-character reference is for password-only sign-in. It is not the scoring formula. A password can meet that reference and still be predictable. English-focused dictionaries can overestimate less familiar words. Account reuse and MFA are separate considerations.

## 2. File analysis

Try My activity → File analysis → Choose File → samples/advisory-2.json → Run review. Its SHA-256 identifies these exact bytes. The JSON parser recognizes a fictional advisory with two fields and no score. An unrecognized prefix in the older release meant its four signatures did not cover JSON.

Compare samples/file-2.txt. The contents start with a PDF prefix but the name ends in .txt. This harmless exercise shows how a mismatch can warrant review without proving malware.

- Read Finding, Why it matters and What to do first. The byte metrics are supporting information.
- If an unexpected attachment could run code, leave it closed. Check with the sender using contact information you already trust. For a work device follow your organization's reporting process.
- For Windows local scanning, right-click a file → Show more options → Scan with Microsoft Defender, when available. Follow the security product's guidance.
- Optional VirusTotal report opens an external page with the full file hash only after confirmation. A hash can identify confidential material. Do not share private hashes. A missing report, no detections, or matching extension cannot certify safety.
- JSON syntax is checked up to 1 MiB. The entire file limit is 10 MiB. ZIP contents, macros and executable behaviour are not analysed.

## 3. IPv4 review

Enter 192.168.1.1 and select Run review. Expect Private. Compare 192.0.2.14, which is reserved for documentation. For your own example, copy the IPv4 Address from the active adapter shown by ipconfig in Windows. The tool classifies selected ranges locally. It cannot tell who used the address or whether someone abused it. For an investigation compare the exact time with authorized DHCP, VPN or firewall records.

## 4. Domain records

Paste one record from your own DNS provider's zone export, or paste the contents of samples/dns-1.txt. The format is owner, optional TTL in seconds, optional IN, type and value.

    example.org. 300 IN MX 10 mail.example.org.

This is a mail routing record with preference 10 and a five-minute TTL. Compare it with the intended configuration. A bare domain is insufficient for this offline reader. It does not contact the domain or verify current records.

## 5. Email headers

Paste samples/headers-1.txt into Email headers or use Practice → Example 1. Choose Analyze header. Select L2 to highlight Reply-To. Reported SPF, DKIM and DMARC passes do not establish where a reply will go. Compare Example 3 for repeated From fields.

For your own mail, open a message you control and use your mail client's Show original or View message source option. Copy the header block before the first empty line. Remove private addresses, names, message IDs and routing details where possible. Keep distinct placeholder domains when comparing addresses. Paste the text only. Preserve continuation indentation. Authentication results are reported claims, not an independent signature verification.

## 6. CVE advisory

For local mode paste the contents of samples/advisory-2.json rather than its filename. Expect Unknown for the absent score. For a real published advisory use the Next.js server. Choose My activity → CVE advisory → Live NVD lookup. Enter CVE-2021-44228 and run the review. The ID is shared with NVD through the server. Compare the record with the vendor bulletin and your software inventory. Severity alone cannot establish that an installation is affected. No live service runs in the standalone HTML version.

## 7. URL review

Compare the two practice links. The tool reads the scheme, hostname, presence of embedded login information and number of query fields. Never submit an actual password-reset link. The app does not visit the destination or verify reputation. HTTPS alone cannot prove a site is legitimate.

## References

- [zxcvbn](https://github.com/dropbox/zxcvbn)
- [NIST authentication guidance](https://pages.nist.gov/800-63-4-Implementation-Resources/faqs/)
- [Microsoft Defender file scan](https://support.microsoft.com/en-gb/windows/experience/scan-an-item-with-windows-security)
- [NVD](https://nvd.nist.gov/developers/vulnerabilities)
- [VirusTotal file reports](https://docs.virustotal.com/reference/file-info)
