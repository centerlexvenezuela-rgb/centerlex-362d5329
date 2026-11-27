# Project architecture rules

- Word exports for case writings use a pre-wrapped fixed-line grid with explicit page breaks and first-line offset for odd pages, because Venezuelan judicial formatting requires 30 lines with a 5 cm top margin on odd pages and 34 lines with a 2.5 cm top margin on even pages without extra section-break lines.
- Keep trial duration and support contact formatting in pure modules under the edge functions' shared directory so production logic can be tested without the server runtime.
- Support requests use a public validated edge function and the existing admin-only Telegram notification settings; this lets visitors contact support without exposing bot credentials to them.